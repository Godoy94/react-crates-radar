import type { CrateDetail, CrateSummary, CrateVersion, SearchResponse, SortOption } from "../types/crates";

export const CRATES_API_URL = "https://crates.io/api/v1/crates";

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "relevance", label: "Relevância" },
  { value: "downloads", label: "Mais baixados" },
  { value: "recent-downloads", label: "Downloads recentes" },
  { value: "recent-updates", label: "Atualizados recentemente" },
];

export function buildSearchUrl(query: string, sort: SortOption, perPage = 20, page = 1): string {
  const params = new URLSearchParams();
  const q = query.trim();
  if (q) params.set("q", q);
  params.set("sort", sort);
  params.set("per_page", String(Math.min(100, Math.max(1, Math.floor(perPage)))));
  params.set("page", String(Math.max(1, Math.floor(page))));
  return `${CRATES_API_URL}?${params.toString()}`;
}

export function buildDetailUrl(name: string): string {
  return `${CRATES_API_URL}/${encodeURIComponent(name.trim())}`;
}

interface RawCrate {
  id?: string;
  name?: string;
  description?: string | null;
  downloads?: number;
  recent_downloads?: number | null;
  default_version?: string;
  max_version?: string;
  newest_version?: string;
  max_stable_version?: string | null;
  updated_at?: string;
  created_at?: string;
  documentation?: string | null;
  repository?: string | null;
  homepage?: string | null;
}

interface RawVersion {
  num?: string;
  downloads?: number;
  license?: string | null;
  created_at?: string;
  yanked?: boolean;
  rust_version?: string | null;
  crate_size?: number | null;
}

function num(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

export function normalizeCrate(raw: RawCrate): CrateSummary | null {
  const name = raw?.name ?? raw?.id;
  if (!name) return null;
  return {
    id: raw.id ?? name,
    name,
    description: raw.description?.trim() || "Sem descrição.",
    downloads: num(raw.downloads),
    recentDownloads: typeof raw.recent_downloads === "number" ? raw.recent_downloads : null,
    version: raw.max_stable_version ?? raw.newest_version ?? raw.default_version ?? raw.max_version ?? "—",
    updatedAt: raw.updated_at ?? "",
    createdAt: raw.created_at ?? "",
    documentation: raw.documentation || (name ? `https://docs.rs/${name}` : null),
    repository: raw.repository ?? null,
    homepage: raw.homepage ?? null,
  };
}

export function normalizeSearchResponse(raw: unknown): SearchResponse {
  const data = raw as { crates?: RawCrate[]; meta?: { total?: number } } | null;
  const crates = Array.isArray(data?.crates)
    ? data.crates.map(normalizeCrate).filter((c): c is CrateSummary => c !== null)
    : [];
  return { crates, total: typeof data?.meta?.total === "number" ? data.meta.total : crates.length };
}

export function normalizeVersion(raw: RawVersion): CrateVersion | null {
  if (!raw?.num) return null;
  return {
    num: raw.num,
    downloads: num(raw.downloads),
    license: raw.license ?? null,
    createdAt: raw.created_at ?? "",
    yanked: Boolean(raw.yanked),
    rustVersion: raw.rust_version ?? null,
    crateSize: typeof raw.crate_size === "number" ? raw.crate_size : null,
  };
}

export function normalizeDetailResponse(raw: unknown): CrateDetail {
  const data = raw as { crate?: RawCrate; versions?: RawVersion[]; keywords?: { id?: string }[]; categories?: { category?: string }[] } | null;
  const summary = data?.crate ? normalizeCrate(data.crate) : null;
  if (!summary || !data?.crate) {
    throw new Error("Resposta inválida do Crates.io.");
  }
  return {
    ...summary,
    maxStableVersion: data.crate.max_stable_version ?? null,
    versions: Array.isArray(data.versions)
      ? data.versions.map(normalizeVersion).filter((v): v is CrateVersion => v !== null)
      : [],
    keywords: Array.isArray(data.keywords) ? data.keywords.map((k) => k.id ?? "").filter(Boolean) : [],
    categories: Array.isArray(data.categories) ? data.categories.map((c) => c.category ?? "").filter(Boolean) : [],
  };
}

async function request(url: string, signal?: AbortSignal): Promise<unknown> {
  const response = await fetch(url, { headers: { Accept: "application/json" }, signal });
  if (response.status === 404) {
    throw new Error("Crate não encontrado no Crates.io.");
  }
  if (response.status === 429) {
    throw new Error("Muitas requisições ao Crates.io. Aguarde um instante e tente novamente.");
  }
  if (!response.ok) {
    throw new Error(`Falha ao consultar o Crates.io (HTTP ${response.status}).`);
  }
  return response.json();
}

export async function searchCrates(query: string, sort: SortOption, signal?: AbortSignal, page = 1): Promise<SearchResponse> {
  const json = await request(buildSearchUrl(query, sort, 20, page), signal);
  return normalizeSearchResponse(json);
}

export async function fetchCrateDetail(name: string, signal?: AbortSignal): Promise<CrateDetail> {
  const json = await request(buildDetailUrl(name), signal);
  return normalizeDetailResponse(json);
}

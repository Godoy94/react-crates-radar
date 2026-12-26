import { describe, expect, it, vi } from "vitest";
import { RAW_DETAIL, RAW_SEARCH } from "../test/fixtures";
import {
  buildDetailUrl,
  buildSearchUrl,
  fetchCrateDetail,
  normalizeCrate,
  normalizeDetailResponse,
  normalizeSearchResponse,
  searchCrates,
} from "./cratesApi";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

describe("URLs", () => {
  it("monta a URL de busca com termo, ordenação e paginação", () => {
    const url = new URL(buildSearchUrl("http client", "recent-updates"));
    expect(url.origin + url.pathname).toBe("https://crates.io/api/v1/crates");
    expect(url.searchParams.get("q")).toBe("http client");
    expect(url.searchParams.get("sort")).toBe("recent-updates");
    expect(url.searchParams.get("per_page")).toBe("20");
  });

  it("omite q quando a busca está vazia e limita per_page", () => {
    const url = new URL(buildSearchUrl("  ", "downloads", 500, 0));
    expect(url.searchParams.has("q")).toBe(false);
    expect(url.searchParams.get("per_page")).toBe("100");
    expect(url.searchParams.get("page")).toBe("1");
  });

  it("codifica o nome do crate na URL de detalhes", () => {
    expect(buildDetailUrl("serde json")).toBe("https://crates.io/api/v1/crates/serde%20json");
  });
});

describe("normalização", () => {
  it("normaliza crates da busca", () => {
    const res = normalizeSearchResponse(RAW_SEARCH);
    expect(res.crates).toHaveLength(3);
    expect(res.total).toBe(1234);
    expect(res.crates[0].version).toBe("1.0.228");
  });

  it("usa descrição padrão, versão alternativa e docs.rs quando faltam dados", () => {
    const clap = normalizeSearchResponse(RAW_SEARCH).crates[2];
    expect(clap.description).toBe("Sem descrição.");
    expect(clap.version).toBe("4.5.53");
    expect(clap.documentation).toBe("https://docs.rs/clap");
    expect(clap.recentDownloads).toBeNull();
  });

  it("descarta crates sem nome e respostas inválidas", () => {
    expect(normalizeCrate({})).toBeNull();
    expect(normalizeSearchResponse(null)).toEqual({ crates: [], total: 0 });
  });

  it("normaliza detalhes com versões, palavras-chave e categorias", () => {
    const detail = normalizeDetailResponse(RAW_DETAIL);
    expect(detail.versions).toHaveLength(2);
    expect(detail.versions[1].yanked).toBe(true);
    expect(detail.keywords).toEqual(["serde", "serialization"]);
    expect(detail.categories).toEqual(["Encoding"]);
  });

  it("lança erro para detalhes inválidos", () => {
    expect(() => normalizeDetailResponse({})).toThrow("Resposta inválida");
  });
});

describe("requisições", () => {
  it("busca crates com sucesso", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(RAW_SEARCH));
    vi.stubGlobal("fetch", fetchMock);
    const res = await searchCrates("serde", "downloads");
    expect(res.crates[0].name).toBe("serde");
    expect(String(fetchMock.mock.calls[0][0])).toContain("sort=downloads");
  });

  it("busca detalhes de um crate", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(RAW_DETAIL)));
    const detail = await fetchCrateDetail("serde");
    expect(detail.name).toBe("serde");
  });

  it("trata 404 como crate não encontrado", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({}, 404)));
    await expect(fetchCrateDetail("nao-existe")).rejects.toThrow("Crate não encontrado");
  });

  it("trata 429 e outros erros HTTP", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({}, 429)));
    await expect(searchCrates("", "downloads")).rejects.toThrow("Muitas requisições");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({}, 500)));
    await expect(searchCrates("", "downloads")).rejects.toThrow("HTTP 500");
  });
});

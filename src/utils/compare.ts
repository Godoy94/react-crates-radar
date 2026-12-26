import type { CrateSummary } from "../types/crates";

export const MAX_COMPARE = 3;

export function toggleCompare(list: CrateSummary[], crate: CrateSummary): CrateSummary[] {
  if (list.some((c) => c.id === crate.id)) return list.filter((c) => c.id !== crate.id);
  if (list.length >= MAX_COMPARE) return list;
  return [...list, crate];
}

export type CompareMetric = "downloads" | "recentDownloads" | "updatedAt";

export function bestBy(list: CrateSummary[], metric: CompareMetric): string | null {
  if (list.length === 0) return null;
  let best: CrateSummary | null = null;
  let bestValue = -Infinity;
  for (const c of list) {
    const value = metric === "updatedAt" ? new Date(c.updatedAt).getTime() : (c[metric] ?? 0);
    if (Number.isFinite(value) && value > bestValue) {
      bestValue = value;
      best = c;
    }
  }
  return best?.id ?? null;
}

import { describe, expect, it } from "vitest";
import type { CrateSummary } from "../types/crates";
import { bestBy, toggleCompare } from "./compare";
import { cargoAddCommand, formatBytes, formatCompact, formatDate, formatInteger } from "./format";

function crate(id: string, partial: Partial<CrateSummary> = {}): CrateSummary {
  return {
    id,
    name: id,
    description: "",
    downloads: 10,
    recentDownloads: 5,
    version: "1.0.0",
    updatedAt: "2026-01-01T00:00:00Z",
    createdAt: "2020-01-01T00:00:00Z",
    documentation: null,
    repository: null,
    homepage: null,
    ...partial,
  };
}

describe("format", () => {
  it("formata números compactos em pt-BR", () => {
    expect(formatCompact(900_000_000)).toMatch(/900/);
    expect(formatCompact(null)).toBe("—");
    expect(formatInteger(1234567)).toBe("1.234.567");
  });

  it("formata datas e bytes", () => {
    expect(formatDate("")).toBe("—");
    expect(formatDate("inválida")).toBe("—");
    expect(formatDate("2026-06-15T12:00:00Z")).toMatch(/2026/);
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(2048)).toBe("2 KB");
    expect(formatBytes(3 * 1024 * 1024)).toBe("3 MB");
    expect(formatBytes(null)).toBe("—");
  });

  it("gera o comando cargo add", () => {
    expect(cargoAddCommand(["serde", "tokio"])).toBe("cargo add serde tokio");
    expect(cargoAddCommand([])).toBe("");
  });
});

describe("compare", () => {
  it("adiciona e remove crates da comparação", () => {
    const a = crate("a");
    expect(toggleCompare([], a)).toEqual([a]);
    expect(toggleCompare([a], a)).toEqual([]);
  });

  it("limita a comparação a 3 crates", () => {
    const list = [crate("a"), crate("b"), crate("c")];
    expect(toggleCompare(list, crate("d"))).toHaveLength(3);
  });

  it("encontra o melhor crate por métrica", () => {
    const list = [
      crate("a", { downloads: 100, recentDownloads: 1, updatedAt: "2026-01-01T00:00:00Z" }),
      crate("b", { downloads: 50, recentDownloads: 9, updatedAt: "2026-05-01T00:00:00Z" }),
    ];
    expect(bestBy(list, "downloads")).toBe("a");
    expect(bestBy(list, "recentDownloads")).toBe("b");
    expect(bestBy(list, "updatedAt")).toBe("b");
    expect(bestBy([], "downloads")).toBeNull();
  });
});

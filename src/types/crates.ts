export type SortOption = "relevance" | "downloads" | "recent-downloads" | "recent-updates";

export interface CrateSummary {
  id: string;
  name: string;
  description: string;
  downloads: number;
  recentDownloads: number | null;
  version: string;
  updatedAt: string;
  createdAt: string;
  documentation: string | null;
  repository: string | null;
  homepage: string | null;
}

export interface SearchResponse {
  crates: CrateSummary[];
  total: number;
}

export interface CrateVersion {
  num: string;
  downloads: number;
  license: string | null;
  createdAt: string;
  yanked: boolean;
  rustVersion: string | null;
  crateSize: number | null;
}

export interface CrateDetail extends CrateSummary {
  maxStableVersion: string | null;
  versions: CrateVersion[];
  keywords: string[];
  categories: string[];
}

export const RAW_SEARCH = {
  crates: [
    {
      id: "serde",
      name: "serde",
      description: "A generic serialization/deserialization framework",
      downloads: 900_000_000,
      recent_downloads: 250_000_000,
      max_stable_version: "1.0.228",
      updated_at: "2026-12-01T10:00:00Z",
      created_at: "2014-12-05T20:20:39Z",
      documentation: "https://docs.rs/serde",
      repository: "https://github.com/serde-rs/serde",
      homepage: null,
    },
    {
      id: "tokio",
      name: "tokio",
      description: "An event-driven, non-blocking I/O platform for writing asynchronous I/O backed applications.",
      downloads: 600_000_000,
      recent_downloads: 180_000_000,
      max_stable_version: "1.48.0",
      updated_at: "2026-12-10T10:00:00Z",
      created_at: "2016-07-01T00:00:00Z",
      documentation: null,
      repository: "https://github.com/tokio-rs/tokio",
      homepage: "https://tokio.rs",
    },
    {
      id: "clap",
      name: "clap",
      description: null,
      downloads: 400_000_000,
      recent_downloads: null,
      newest_version: "4.5.53",
      updated_at: "2026-11-20T10:00:00Z",
      created_at: "2015-05-01T00:00:00Z",
    },
  ],
  meta: { total: 1234 },
};

export const RAW_DETAIL = {
  crate: RAW_SEARCH.crates[0],
  versions: [
    { num: "1.0.228", downloads: 120_000_000, license: "MIT OR Apache-2.0", created_at: "2026-09-27T00:00:00Z", yanked: false, rust_version: "1.56", crate_size: 80_000 },
    { num: "1.0.227", downloads: 90_000_000, license: "MIT OR Apache-2.0", created_at: "2026-08-01T00:00:00Z", yanked: true, rust_version: null, crate_size: 2_500_000 },
  ],
  keywords: [{ id: "serde" }, { id: "serialization" }],
  categories: [{ category: "Encoding" }],
};

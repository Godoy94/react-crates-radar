import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { ComparePanel } from "./components/ComparePanel";
import { CrateCard } from "./components/CrateCard";
import { CrateDetailModal } from "./components/CrateDetailModal";
import { FavoritesPanel } from "./components/FavoritesPanel";
import { EmptyState, ErrorState, LoadingGrid } from "./components/StatusViews";
import { useCrateSearch } from "./hooks/useCrateSearch";
import { useDebouncedValue } from "./hooks/useDebouncedValue";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { SORT_OPTIONS } from "./services/cratesApi";
import type { CrateSummary, SortOption } from "./types/crates";
import { MAX_COMPARE, toggleCompare } from "./utils/compare";
import { formatInteger } from "./utils/format";

export const FAVORITES_KEY = "crates-radar:favorites";
const SUGGESTIONS = ["serde", "tokio", "axum", "clap", "wasm", "async"];

function isCrateArray(value: unknown): value is CrateSummary[] {
  return Array.isArray(value) && value.every((c) => c && typeof c === "object" && typeof (c as CrateSummary).id === "string");
}

export function App() {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortOption>("downloads");
  const debouncedQuery = useDebouncedValue(query, 400);
  const { status, crates, total, error, retry } = useCrateSearch(debouncedQuery, sort);
  const [favorites, setFavorites] = useLocalStorage<CrateSummary[]>(FAVORITES_KEY, [], isCrateArray);
  const [compare, setCompare] = useState<CrateSummary[]>([]);
  const [selected, setSelected] = useState<CrateSummary | null>(null);

  const favoriteIds = useMemo(() => new Set(favorites.map((f) => f.id)), [favorites]);
  const compareIds = useMemo(() => new Set(compare.map((c) => c.id)), [compare]);

  const toggleFavorite = (crate: CrateSummary) =>
    setFavorites((prev) => (prev.some((f) => f.id === crate.id) ? prev.filter((f) => f.id !== crate.id) : [crate, ...prev]));

  const resetSearch = () => {
    setQuery("");
    setSort("downloads");
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            🦀
          </span>
          <div>
            <h1>Crates Radar</h1>
            <p>Explore, compare e favorite crates do ecossistema Rust</p>
          </div>
        </div>
        <a className="source-link" href="https://crates.io" target="_blank" rel="noreferrer">
          Dados: Crates.io
        </a>
      </header>

      <form className="toolbar" role="search" aria-label="Busca de crates" onSubmit={(e) => e.preventDefault()}>
        <label className="search-field">
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">Buscar crates</span>
          <input type="search" placeholder="Buscar crates (ex.: serde, http client, cli)" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <label className="select-field">
          <span>Ordenar por</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortOption)}>
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </form>

      <div className="suggestions" aria-label="Sugestões de busca">
        <span>Populares:</span>
        {SUGGESTIONS.map((s) => (
          <button key={s} type="button" className="suggestion" onClick={() => setQuery(s)}>
            {s}
          </button>
        ))}
      </div>

      <div className="layout">
        <main className="results">
          <div className="results-header">
            <h2>{debouncedQuery ? `Resultados para “${debouncedQuery}”` : "Crates em destaque"}</h2>
            {status === "success" && crates.length > 0 && (
              <span aria-live="polite">
                {crates.length} de {formatInteger(total)} crates
              </span>
            )}
          </div>

          <ComparePanel crates={compare} onRemove={(c) => setCompare((prev) => prev.filter((x) => x.id !== c.id))} onClear={() => setCompare([])} />

          {status === "loading" && <LoadingGrid />}
          {status === "error" && <ErrorState message={error} onRetry={retry} />}
          {status === "success" && crates.length === 0 && <EmptyState query={debouncedQuery} onReset={resetSearch} />}
          {status === "success" && crates.length > 0 && (
            <div className="crate-grid">
              {crates.map((crate) => (
                <CrateCard
                  key={crate.id}
                  crate={crate}
                  favorite={favoriteIds.has(crate.id)}
                  comparing={compareIds.has(crate.id)}
                  compareDisabled={compare.length >= MAX_COMPARE}
                  onToggleFavorite={toggleFavorite}
                  onToggleCompare={(c) => setCompare((prev) => toggleCompare(prev, c))}
                  onOpen={setSelected}
                />
              ))}
            </div>
          )}
        </main>

        <FavoritesPanel favorites={favorites} onOpen={setSelected} onRemove={toggleFavorite} />
      </div>

      <footer className="footer">
        Dados fornecidos pela{" "}
        <a href="https://crates.io/data-access" target="_blank" rel="noreferrer">
          API pública do Crates.io
        </a>
        . Rust e Cargo são marcas da Rust Foundation. Projeto de portfólio.
      </footer>

      {selected && (
        <CrateDetailModal
          key={selected.id}
          crate={selected}
          favorite={favoriteIds.has(selected.id)}
          onToggleFavorite={toggleFavorite}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}

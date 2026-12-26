import { AlertTriangle, PackageSearch, RefreshCw } from "lucide-react";

export function LoadingGrid() {
  return (
    <div className="crate-grid" role="status" aria-live="polite" aria-label="Carregando crates">
      <span className="sr-only">Carregando crates…</span>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="crate-card skeleton" aria-hidden="true">
          <div className="skeleton-line" />
          <div className="skeleton-line" />
          <div className="skeleton-line short" />
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="state-box state-error" role="alert">
      <AlertTriangle size={36} aria-hidden="true" />
      <h2>Não foi possível carregar os crates</h2>
      <p>{message}</p>
      <button type="button" className="btn btn-primary" onClick={onRetry}>
        <RefreshCw size={16} aria-hidden="true" /> Tentar novamente
      </button>
    </div>
  );
}

export function EmptyState({ query, onReset }: { query: string; onReset: () => void }) {
  return (
    <div className="state-box" role="status">
      <PackageSearch size={36} aria-hidden="true" />
      <h2>Nenhum crate encontrado</h2>
      <p>{query ? `Não encontramos crates para “${query}”.` : "Nenhum crate retornado pelo Crates.io."}</p>
      <button type="button" className="btn btn-ghost" onClick={onReset}>
        Ver crates populares
      </button>
    </div>
  );
}

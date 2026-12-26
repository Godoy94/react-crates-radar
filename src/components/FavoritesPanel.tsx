import { Star, X } from "lucide-react";
import type { CrateSummary } from "../types/crates";
import { formatCompact } from "../utils/format";

interface Props {
  favorites: CrateSummary[];
  onOpen: (crate: CrateSummary) => void;
  onRemove: (crate: CrateSummary) => void;
}

export function FavoritesPanel({ favorites, onOpen, onRemove }: Props) {
  return (
    <aside className="favorites-panel" aria-labelledby="favorites-title">
      <h2 id="favorites-title">
        <Star size={17} aria-hidden="true" /> Favoritos <span className="count">{favorites.length}</span>
      </h2>
      {favorites.length === 0 ? (
        <p className="hint">Marque a estrela de um crate para guardá-lo aqui. A lista fica salva neste navegador.</p>
      ) : (
        <ul>
          {favorites.map((c) => (
            <li key={c.id}>
              <button type="button" className="fav-link" onClick={() => onOpen(c)}>
                <strong>{c.name}</strong>
                <small>
                  v{c.version} · {formatCompact(c.downloads)} downloads
                </small>
              </button>
              <button type="button" className="icon-btn icon-btn-xs" onClick={() => onRemove(c)} aria-label={`Remover ${c.name} dos favoritos`}>
                <X size={13} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}

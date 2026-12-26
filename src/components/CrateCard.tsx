import { Download, Star, GitCompareArrows, Clock } from "lucide-react";
import type { CrateSummary } from "../types/crates";
import { formatCompact, formatDate } from "../utils/format";

interface Props {
  crate: CrateSummary;
  favorite: boolean;
  comparing: boolean;
  compareDisabled: boolean;
  onToggleFavorite: (crate: CrateSummary) => void;
  onToggleCompare: (crate: CrateSummary) => void;
  onOpen: (crate: CrateSummary) => void;
}

export function CrateCard({ crate, favorite, comparing, compareDisabled, onToggleFavorite, onToggleCompare, onOpen }: Props) {
  return (
    <article className={`crate-card ${comparing ? "is-comparing" : ""}`}>
      <div className="crate-head">
        <button type="button" className="crate-name" onClick={() => onOpen(crate)}>
          <span className="crate-icon" aria-hidden="true">
            {crate.name.charAt(0).toUpperCase()}
          </span>
          <span>
            <strong>{crate.name}</strong>
            <small>v{crate.version}</small>
          </span>
        </button>
        <button
          type="button"
          className={`icon-btn ${favorite ? "is-fav" : ""}`}
          aria-pressed={favorite}
          aria-label={favorite ? `Remover ${crate.name} dos favoritos` : `Favoritar ${crate.name}`}
          onClick={() => onToggleFavorite(crate)}
        >
          <Star size={17} aria-hidden="true" fill={favorite ? "currentColor" : "none"} />
        </button>
      </div>
      <p className="crate-desc">{crate.description}</p>
      <dl className="crate-stats">
        <div>
          <dt>
            <Download size={13} aria-hidden="true" /> Downloads
          </dt>
          <dd title={crate.downloads.toLocaleString("pt-BR")}>{formatCompact(crate.downloads)}</dd>
        </div>
        <div>
          <dt>Recentes</dt>
          <dd>{formatCompact(crate.recentDownloads)}</dd>
        </div>
        <div>
          <dt>
            <Clock size={13} aria-hidden="true" /> Atualizado
          </dt>
          <dd>{formatDate(crate.updatedAt)}</dd>
        </div>
      </dl>
      <div className="crate-actions">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => onOpen(crate)} aria-label={`Ver detalhes de ${crate.name}`}>
          Detalhes
        </button>
        <button
          type="button"
          className={`btn btn-sm ${comparing ? "btn-accent" : "btn-ghost"}`}
          aria-pressed={comparing}
          disabled={!comparing && compareDisabled}
          onClick={() => onToggleCompare(crate)}
          aria-label={comparing ? `Remover ${crate.name} da comparação` : `Comparar ${crate.name}`}
        >
          <GitCompareArrows size={14} aria-hidden="true" /> {comparing ? "Comparando" : "Comparar"}
        </button>
      </div>
    </article>
  );
}

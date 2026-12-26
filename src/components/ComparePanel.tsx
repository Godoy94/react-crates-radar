import { X, Copy, Check } from "lucide-react";
import { useState } from "react";
import type { CrateSummary } from "../types/crates";
import { bestBy } from "../utils/compare";
import { cargoAddCommand, formatDate, formatInteger } from "../utils/format";

interface Props {
  crates: CrateSummary[];
  onRemove: (crate: CrateSummary) => void;
  onClear: () => void;
}

export function ComparePanel({ crates, onRemove, onClear }: Props) {
  const [copied, setCopied] = useState(false);
  if (crates.length === 0) return null;
  const bestDownloads = bestBy(crates, "downloads");
  const bestRecent = bestBy(crates, "recentDownloads");
  const bestUpdated = bestBy(crates, "updatedAt");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cargoAddCommand(crates.map((c) => c.name)));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="compare-panel" aria-labelledby="compare-title">
      <header>
        <h2 id="compare-title">Comparação ({crates.length}/3)</h2>
        <div className="compare-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={copy}>
            {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
            {copied ? "Copiado!" : "Copiar cargo add"}
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClear}>
            Limpar comparação
          </button>
        </div>
      </header>
      {crates.length < 2 && <p className="hint">Selecione pelo menos mais um crate para comparar.</p>}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Métrica</th>
              {crates.map((c) => (
                <th key={c.id} scope="col">
                  <span className="compare-col-head">
                    {c.name}
                    <button type="button" className="icon-btn icon-btn-xs" onClick={() => onRemove(c)} aria-label={`Remover ${c.name} da comparação`}>
                      <X size={13} aria-hidden="true" />
                    </button>
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Versão</th>
              {crates.map((c) => (
                <td key={c.id}>{c.version}</td>
              ))}
            </tr>
            <tr>
              <th scope="row">Downloads totais</th>
              {crates.map((c) => (
                <td key={c.id} className={c.id === bestDownloads && crates.length > 1 ? "is-best" : undefined}>
                  {formatInteger(c.downloads)}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">Downloads recentes</th>
              {crates.map((c) => (
                <td key={c.id} className={c.id === bestRecent && crates.length > 1 ? "is-best" : undefined}>
                  {formatInteger(c.recentDownloads)}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">Última atualização</th>
              {crates.map((c) => (
                <td key={c.id} className={c.id === bestUpdated && crates.length > 1 ? "is-best" : undefined}>
                  {formatDate(c.updatedAt)}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">Criado em</th>
              {crates.map((c) => (
                <td key={c.id}>{formatDate(c.createdAt)}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

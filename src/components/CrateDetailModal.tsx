import { useEffect, useRef, useState } from "react";
import { X, Star, BookOpen, GitBranch, Globe, Copy, Check } from "lucide-react";
import { fetchCrateDetail } from "../services/cratesApi";
import type { CrateDetail, CrateSummary } from "../types/crates";
import { cargoAddCommand, formatBytes, formatDate, formatInteger } from "../utils/format";

interface Props {
  crate: CrateSummary;
  favorite: boolean;
  onToggleFavorite: (crate: CrateSummary) => void;
  onClose: () => void;
}

type DetailState =
  | { status: "loading" }
  | { status: "success"; detail: CrateDetail }
  | { status: "error"; message: string };

export function CrateDetailModal({ crate, favorite, onToggleFavorite, onClose }: Props) {
  const [state, setState] = useState<DetailState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [copied, setCopied] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    const controller = new AbortController();
    fetchCrateDetail(crate.name, controller.signal)
      .then((detail) => {
        if (!controller.signal.aborted) setState({ status: "success", detail });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setState({ status: "error", message: err instanceof Error ? err.message : "Erro ao carregar detalhes." });
      });
    return () => controller.abort();
  }, [crate.name, attempt]);

  const retry = () => {
    setState({ status: "loading" });
    setAttempt((a) => a + 1);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cargoAddCommand([crate.name]));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const detail = state.status === "success" ? state.detail : null;
  const docs = detail?.documentation ?? crate.documentation ?? `https://docs.rs/${crate.name}`;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="crate-detail-title" onClick={(e) => e.stopPropagation()}>
        <button ref={closeRef} type="button" className="modal-close" onClick={onClose} aria-label="Fechar detalhes">
          <X size={20} aria-hidden="true" />
        </button>
        <div className="modal-title-row">
          <h2 id="crate-detail-title">{crate.name}</h2>
          <code className="version-pill">v{detail?.version ?? crate.version}</code>
        </div>
        <p className="modal-desc">{detail?.description ?? crate.description}</p>

        <div className="link-row">
          <a className="btn btn-ghost btn-sm" href={docs} target="_blank" rel="noreferrer">
            <BookOpen size={14} aria-hidden="true" /> Documentação
          </a>
          {(detail?.repository ?? crate.repository) && (
            <a className="btn btn-ghost btn-sm" href={(detail?.repository ?? crate.repository) as string} target="_blank" rel="noreferrer">
              <GitBranch size={14} aria-hidden="true" /> Repositório
            </a>
          )}
          {(detail?.homepage ?? crate.homepage) && (
            <a className="btn btn-ghost btn-sm" href={(detail?.homepage ?? crate.homepage) as string} target="_blank" rel="noreferrer">
              <Globe size={14} aria-hidden="true" /> Site
            </a>
          )}
          <button type="button" className="btn btn-ghost btn-sm" onClick={copy}>
            {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
            {copied ? "Copiado!" : cargoAddCommand([crate.name])}
          </button>
          <button type="button" className={`btn btn-sm ${favorite ? "btn-accent" : "btn-ghost"}`} aria-pressed={favorite} onClick={() => onToggleFavorite(crate)}>
            <Star size={14} aria-hidden="true" fill={favorite ? "currentColor" : "none"} />
            {favorite ? "Nos favoritos" : "Favoritar"}
          </button>
        </div>

        {state.status === "loading" && (
          <p className="hint" role="status">
            Carregando versões e detalhes…
          </p>
        )}
        {state.status === "error" && (
          <div className="inline-error" role="alert">
            <span>{state.message}</span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={retry}>
              Tentar novamente
            </button>
          </div>
        )}

        {detail && (
          <>
            <dl className="detail-stats">
              <div>
                <dt>Downloads totais</dt>
                <dd>{formatInteger(detail.downloads)}</dd>
              </div>
              <div>
                <dt>Downloads recentes</dt>
                <dd>{formatInteger(detail.recentDownloads)}</dd>
              </div>
              <div>
                <dt>Versões publicadas</dt>
                <dd>{detail.versions.length}</dd>
              </div>
              <div>
                <dt>Licença atual</dt>
                <dd>{detail.versions[0]?.license ?? "—"}</dd>
              </div>
            </dl>

            {(detail.keywords.length > 0 || detail.categories.length > 0) && (
              <div className="tag-row" aria-label="Palavras-chave e categorias">
                {detail.categories.map((c) => (
                  <span key={`cat-${c}`} className="tag tag-cat">
                    {c}
                  </span>
                ))}
                {detail.keywords.map((k) => (
                  <span key={`kw-${k}`} className="tag">
                    #{k}
                  </span>
                ))}
              </div>
            )}

            <h3 className="section-title">Histórico de versões</h3>
            <div className="table-wrap versions-wrap">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Versão</th>
                    <th scope="col">Publicada em</th>
                    <th scope="col">Downloads</th>
                    <th scope="col">Licença</th>
                    <th scope="col">Rust mínimo</th>
                    <th scope="col">Tamanho</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.versions.slice(0, 12).map((v) => (
                    <tr key={v.num} className={v.yanked ? "is-yanked" : undefined}>
                      <th scope="row">
                        <a href={`https://docs.rs/${detail.name}/${v.num}`} target="_blank" rel="noreferrer">
                          {v.num}
                        </a>
                        {v.yanked && <span className="yanked-tag">yanked</span>}
                      </th>
                      <td>{formatDate(v.createdAt)}</td>
                      <td>{formatInteger(v.downloads)}</td>
                      <td>{v.license ?? "—"}</td>
                      <td>{v.rustVersion ?? "—"}</td>
                      <td>{formatBytes(v.crateSize)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

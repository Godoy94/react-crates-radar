import { useCallback, useEffect, useState } from "react";
import { searchCrates } from "../services/cratesApi";
import type { CrateSummary, SortOption } from "../types/crates";

type Status = "loading" | "success" | "error";

interface State {
  key: string;
  status: Status;
  crates: CrateSummary[];
  total: number;
  error: string;
}

export function useCrateSearch(query: string, sort: SortOption) {
  const [attempt, setAttempt] = useState(0);
  const key = JSON.stringify([query, sort, attempt]);
  const [state, setState] = useState<State>({ key: "", status: "loading", crates: [], total: 0, error: "" });

  useEffect(() => {
    const controller = new AbortController();
    const [q, s] = JSON.parse(key) as [string, SortOption, number];
    searchCrates(q, s, controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) setState({ key, status: "success", crates: res.crates, total: res.total, error: "" });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        const error = err instanceof Error ? err.message : "Erro inesperado ao consultar o Crates.io.";
        setState({ key, status: "error", crates: [], total: 0, error });
      });
    return () => controller.abort();
  }, [key]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);
  const isStale = state.key !== key;
  return {
    status: isStale ? ("loading" as Status) : state.status,
    crates: isStale ? [] : state.crates,
    total: isStale ? 0 : state.total,
    error: isStale ? "" : state.error,
    retry,
  };
}

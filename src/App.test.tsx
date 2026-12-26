import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App, FAVORITES_KEY } from "./App";
import { RAW_DETAIL, RAW_SEARCH } from "./test/fixtures";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

function mockApi() {
  return vi.fn().mockImplementation((input: string) => {
    const url = String(input);
    if (/\/crates\/[^?]+$/.test(url)) return Promise.resolve(jsonResponse(RAW_DETAIL));
    return Promise.resolve(jsonResponse(RAW_SEARCH));
  });
}

async function renderLoaded() {
  render(<App />);
  await screen.findByRole("button", { name: "Ver detalhes de serde" });
}

describe("App Crates Radar", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", mockApi());
  });

  it("mostra carregamento e depois os crates em destaque", async () => {
    render(<App />);
    expect(screen.getByRole("status", { name: "Carregando crates" })).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: "Ver detalhes de serde" })).toBeInTheDocument();
    expect(screen.getByText(/3 de 1.234 crates/)).toBeInTheDocument();
  });

  it("busca crates ao digitar", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.type(screen.getByRole("searchbox"), "serde");
    await waitFor(() => {
      const urls = vi.mocked(fetch).mock.calls.map((c) => String(c[0]));
      expect(urls.some((u) => u.includes("q=serde"))).toBe(true);
    });
    expect(await screen.findByRole("heading", { name: "Resultados para “serde”" })).toBeInTheDocument();
  });

  it("altera a ordenação", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.selectOptions(screen.getByLabelText("Ordenar por"), "recent-updates");
    await waitFor(() => {
      const urls = vi.mocked(fetch).mock.calls.map((c) => String(c[0]));
      expect(urls.some((u) => u.includes("sort=recent-updates"))).toBe(true);
    });
  });

  it("usa sugestões populares", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.click(screen.getByRole("button", { name: "tokio" }));
    expect(screen.getByRole("searchbox")).toHaveValue("tokio");
  });

  it("favorita crates e persiste no localStorage", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.click(screen.getByRole("button", { name: "Favoritar tokio" }));
    const panel = screen.getByRole("complementary", { name: /Favoritos/ });
    expect(within(panel).getByText("tokio")).toBeInTheDocument();
    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? "[]") as { id: string }[];
      expect(saved.map((s) => s.id)).toEqual(["tokio"]);
    });
    await user.click(within(panel).getByRole("button", { name: "Remover tokio dos favoritos" }));
    expect(within(panel).getByText(/Marque a estrela/)).toBeInTheDocument();
  });

  it("compara até três crates", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.click(screen.getByRole("button", { name: "Comparar serde" }));
    expect(screen.getByRole("heading", { name: "Comparação (1/3)" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Comparar tokio" }));
    const panel = screen.getByRole("heading", { name: "Comparação (2/3)" }).closest("section")!;
    expect(within(panel).getByRole("rowheader", { name: "Downloads totais" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Limpar comparação" }));
    expect(screen.queryByRole("heading", { name: /Comparação/ })).not.toBeInTheDocument();
  });

  it("abre detalhes com histórico de versões e documentação", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.click(screen.getByRole("button", { name: "Ver detalhes de serde" }));
    const dialog = screen.getByRole("dialog", { name: "serde" });
    expect(await within(dialog).findByRole("heading", { name: "Histórico de versões" })).toBeInTheDocument();
    expect(within(dialog).getByText("1.0.227")).toBeInTheDocument();
    expect(within(dialog).getByText("yanked")).toBeInTheDocument();
    expect(within(dialog).getByRole("link", { name: /Documentação/ })).toHaveAttribute("href", "https://docs.rs/serde");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("mostra erro nos detalhes e permite tentar novamente", async () => {
    let detailCalls = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((input: string) => {
        const url = String(input);
        if (/\/crates\/[^?]+$/.test(url)) {
          detailCalls += 1;
          return Promise.resolve(detailCalls === 1 ? jsonResponse({}, 500) : jsonResponse(RAW_DETAIL));
        }
        return Promise.resolve(jsonResponse(RAW_SEARCH));
      }),
    );
    const user = userEvent.setup();
    await renderLoaded();
    await user.click(screen.getByRole("button", { name: "Ver detalhes de serde" }));
    const dialog = screen.getByRole("dialog");
    expect(await within(dialog).findByRole("alert")).toHaveTextContent("HTTP 500");
    await user.click(within(dialog).getByRole("button", { name: "Tentar novamente" }));
    expect(await within(dialog).findByRole("heading", { name: "Histórico de versões" })).toBeInTheDocument();
  });

  it("mostra estado vazio quando a busca não retorna crates", async () => {
    vi.stubGlobal("fetch", vi.fn().mockImplementation(() => Promise.resolve(jsonResponse({ crates: [], meta: { total: 0 } }))));
    render(<App />);
    expect(await screen.findByRole("heading", { name: "Nenhum crate encontrado" })).toBeInTheDocument();
  });

  it("mostra erro e permite tentar novamente", async () => {
    const fetchMock = vi
      .fn()
      .mockImplementationOnce(() => Promise.resolve(jsonResponse({}, 503)))
      .mockImplementation(() => Promise.resolve(jsonResponse(RAW_SEARCH)));
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<App />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível carregar os crates");
    await user.click(screen.getByRole("button", { name: /Tentar novamente/ }));
    expect(await screen.findByRole("button", { name: "Ver detalhes de serde" })).toBeInTheDocument();
  });
});

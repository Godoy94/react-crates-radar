# Crates Radar

Explorador do **ecossistema Rust (Crates.io)** desenvolvido em **React 19.3.1** e **TypeScript**, consumindo em tempo real a **API pública do Crates.io** — sem necessidade de chave de API ou credenciais.

![Captura de tela do Crates Radar](docs/screenshot.png)

## Funcionalidades

- **Crates em destaque** ao abrir (mais baixados) e **busca com debounce** por nome ou descrição.
- **Ordenação** por relevância, mais baixados, downloads recentes e atualizados recentemente.
- **Cards de crates** com versão, descrição, downloads totais e recentes e data de atualização.
- **Modal de detalhes**: downloads, licença, palavras-chave, categorias, links para documentação (docs.rs), repositório e site, cópia do comando `cargo add` e **histórico de versões** (data, downloads, licença, versão mínima do Rust, tamanho e versões yanked).
- **Comparação de até 3 crates** lado a lado, destacando o melhor valor em downloads, downloads recentes e atualização, com cópia do `cargo add` combinado.
- **Favoritos** salvos no `localStorage`.
- **Estados completos**: carregamento com skeletons, erro com botão de nova tentativa e estado vazio.

## API Pública Consumida

- **Crates.io API (sem chave)**:
  - Busca: `https://crates.io/api/v1/crates?q={termo}&sort={ordenação}&per_page=20`
  - Detalhes: `https://crates.io/api/v1/crates/{nome}`

## Stack

- **React 19.3.1** + **TypeScript (strict)**
- **Vite 8** + **Lucide React**
- **ESLint 10** + **typescript-eslint**
- **Vitest 5** + **Testing Library** + **jsdom** (28 testes unitários e de componente com `fetch` mockado)
- **GitHub Actions CI** em Node.js 22

## Estrutura de Pastas

```text
src/
├── components/      # CrateCard, CrateDetailModal, ComparePanel, FavoritesPanel e estados
├── hooks/           # useCrateSearch, useDebouncedValue e useLocalStorage
├── services/        # Cliente HTTP da API do Crates.io
├── types/           # Tipagens de crates, versões e ordenação
├── utils/           # Comparação e formatação pt-BR
├── test/            # Setup do Vitest e fixtures
├── App.tsx          # Interface principal
└── main.tsx         # Ponto de entrada
```

## Como Executar

```bash
npm install
npm run dev      # ambiente de desenvolvimento
npm run lint     # análise estática com ESLint
npm test         # testes unitários e de componente (Vitest)
npm run build    # build de produção
npm run preview  # serve o build de produção
```

## Licença

Projeto de portfólio. Dados fornecidos pela [API do Crates.io](https://crates.io/data-access).

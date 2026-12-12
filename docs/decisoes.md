# Registro de decisões – Saigo

## 2026-12-12 – Escopo do projeto
- **Decisão:** loja online simples de roupas, tênis e acessórios alternativos/archive, chamada "Saigo".
- **Por quê:** projeto de portfólio que exercita front e back de verdade (catálogo, carrinho, login, pedidos e gestão de estoque).

## 2026-12-12 – Front primeiro, com pseudo banco
- **Decisão:** construir o front antes do back. As telas buscam dados só pela camada `src/services`, que começa com dados falsos locais e depois passa a chamar a API.
- **Por quê:** permite terminar o front sem esperar o back. As telas dependem só do contrato (nomes das funções e tipos), então a troca não exige mudar as telas.
- **Regra:** as funções do pseudo banco já são `async` (retornam `Promise`), igual à API real.

## 2026-12-12 – Stack
- **Front:** React + TypeScript + Vite, React Router, CSS Modules com tema por variáveis CSS (tokens de função, como no app de hábitos).
- **Back:** Node + Express + TypeScript, PostgreSQL + Prisma.
- **Autenticação:** senha com hash (bcrypt) + JWT em cookie httpOnly.
- **Qualidade:** ESLint, Prettier e Vitest.
- **Repositório:** um só, com as pastas `frontend/` e `backend/`.
- **Por quê:** reaproveita React e TypeScript, que já conheço. Postgres e Express são muito pedidos em vagas e bem documentados.

## 2026-12-12 – Pagamento simulado
- **Decisão:** "finalizar pedido" salva o pedido sem cobrança real.
- **Por quê:** pagamento real traz risco e burocracia sem acrescentar aprendizado ao portfólio.

## 2026-12-12 – Marca e imagens
- **Decisão:** marca própria inventada ("Saigo"), com fotos de bancos gratuitos (Unsplash, Pexels).
- **Por quê:** evita usar imagens e marcas de terceiros sem permissão.

## 2026-12-12 – Ordem dos papéis
- **Decisão:** construir as telas nesta ordem: cliente → estoquista → dashboard.
- **Por quê:** a dashboard resume dados que só existem depois que as outras telas funcionam, e ajuda a definir a estética final.

## 2026-12-12 – Papéis de usuário
- **Decisão:** dois papéis: `cliente` e `lojista`. O lojista é vendedor e administrador ao mesmo tempo.
- **Telas do lojista:** (1) modo edição nas mesmas telas da loja, com ações extras (adicionar/editar produto, ajustar estoque); (2) dashboard separada, administrativa, com gráficos de vendas.
- **Por quê:** a loja é pequena, então um papel só basta. O modo edição reaproveita os componentes do cliente.
- **Segurança:** o front só esconde as ações. Quem bloqueia de verdade é o back, que confere o papel em toda rota que altera dados.

## 2026-12-12 – Preços em centavos
- **Decisão:** todo preço é guardado como inteiro em centavos (ex.: 12990 = R$ 129,90) e só é convertido para reais na exibição, com `formatarPreco`.
- **Por quê:** números decimais no computador têm erros de arredondamento (0.1 + 0.2 ≠ 0.3). Com inteiros, somas de carrinho e descontos são exatas.

## 2026-12-12 – React Router no modo declarativo
- **Decisão:** usar `<BrowserRouter>`, `<Routes>` e `<Route>`, sem loaders do modo data.
- **Por quê:** quem busca dados é a camada `services`. Ter dois lugares fazendo isso confundiria.

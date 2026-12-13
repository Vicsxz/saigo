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

## 2026-12-12 – Identidade visual
- **Decisão:** estilo minimalista e editorial, com sensação de exclusividade. Fundo off-white quente, texto quase preto, vinho (#5e1224) como única cor de destaque, usado com moderação. Títulos em Cormorant Garamond (serifa), interface em Inter (sans, maiúscula e espaçada).
- **Formas:** tudo quadrado, sem bordas arredondadas.
- **Por quê:** referências de lojas de moda de luxo. O vinho em poucos pontos reforça a exclusividade.
- **Tema:** só claro por enquanto (identidade editorial clara); tema escuro fica como extra.
- **Fontes:** instaladas via Fontsource (npm), sem depender do Google Fonts.

## 2026-12-12 – Navbar fixa transparente
- **Decisão:** navbar `position: fixed`, transparente, com `mix-blend-mode: difference` e texto branco.
- **Por quê:** o texto inverte a cor do que está atrás, então contrasta sozinho sobre fotos escuras e fundo claro, sem JavaScript.

## 2026-12-12 – Home separada da loja
- **Decisão:** `/` é a vitrine (foto grande, categorias, novidades) e `/loja` é a grade completa com filtro de categoria na URL (`?categoria=...`), validado por `ehCategoria`.
- **Por quê:** segue as referências e permite compartilhar o link filtrado.

## 2026-12-12 – Sacola no navegador
- **Decisão:** a sacola fica num Context (`CarrinhoProvider`) e é salva no `localStorage`. Cada linha é produto + tamanho e guarda só o id, a quantidade e o tamanho.
- **Por quê:** visitante pode montar a sacola sem login, e ela sobrevive a recarregar a página. Os dados lidos do `localStorage` são validados (`ehItemCarrinho`) porque podem estar corrompidos.
- **Estoque:** o front limita a quantidade ao estoque do tamanho só por conforto; o back confere de novo ao finalizar o pedido.

## 2026-12-12 – Sacola em gaveta lateral
- **Decisão:** a sacola abre numa gaveta lateral (`<dialog>` nativo com `showModal()`) em vez de uma página. "Adicionar à sacola" abre a gaveta; "Finalizar compra" leva à página de checkout.
- **Por quê:** passa sensação de loja premium e o cliente confere a sacola sem sair da página. O `<dialog>` nativo já entrega fundo escurecido, Esc para fechar e foco preso, sem biblioteca.
- **Dados atualizados:** a gaveta busca os produtos toda vez que abre, então preço e estoque são sempre os atuais.

## 2026-12-13 – Responsividade
- **Decisão:** três faixas de largura: celular (até 600px), navbar mobile (até 768px) e tablet (até 1024px). Toda tela é conferida em 375, 768 e 1280px antes do commit, e toda tela nova já vem com o CSS do celular.
- **Celular:** cabeçalho com menu (gaveta pela esquerda, lista editorial), logo centralizado e sacola. Catálogo em 2 colunas, categorias da home em carrossel, fotos do produto de ponta a ponta. Altura da home em `svh`.
- **Por quê:** a maior parte do tráfego de lojas de moda vem do celular.

## 2026-12-13 – Troca da fonte de títulos
- **Decisão:** Cormorant Garamond → Bodoni Moda.
- **Por quê:** a versão da Cormorant no Fontsource posiciona errado o acento circunflexo ("Tênis"). A Bodoni Moda é uma Didone de alto contraste, o mesmo estilo das referências de luxo.

# Avaliações do Google (Issue #36)

A seção `#depoimentos` exibe os dois links oficiais e, quando autorizado, a nota, o total e os
cards obtidos da Google Business Profile API (somente leitura).

## Arquitetura (`src/features/reviews/`)

| Arquivo                    | Papel                                                                                                                   |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `config.server.ts`         | Lê modo, flag de exibição e credenciais                                                                                 |
| `google-auth.server.ts`    | Renova o Access Token (cache só em memória, uma renovação por vez)                                                      |
| `google-reviews.server.ts` | `reviews.list` com paginação limitada                                                                                   |
| `normalize.ts`             | Valida a resposta e mantém apenas os campos exibíveis                                                                   |
| `provider.server.ts`       | Única saída de avaliações para o site; nunca lança                                                                      |
| `GoogleReviewsSlot.tsx`    | Server Component usado por `/`, `/home-2`, `/destinos/*`, `/en/destinos/*` e `/es/destinos/*`; recebe `locale` opcional |
| `ReviewsContent.tsx`       | Resumo, cards, carrossel, carregamento, vazio e fallback                                                                |
| `ReviewsActions.tsx`       | Os dois links oficiais e a telemetria                                                                                   |

Não há rota de API nem banco de dados. Para trocar de provedor, basta outra implementação que
devolva `ReviewsData`.

A seção usa os 10 itens da primeira página, na ordem da API (mais recentes primeiro), **sem
filtrar por nota**. A média e o total vêm da API e se referem a todas as avaliações do perfil.
Itens sem nota válida são descartados. Respostas do proprietário e mídias não são exibidas.

## Modos

| `GOOGLE_REVIEWS_MODE` | Comportamento                                                                   |
| --------------------- | ------------------------------------------------------------------------------- |
| `disabled` (padrão)   | Nenhuma requisição. Texto neutro e links. Também vale para valor desconhecido   |
| `mock`                | Dados fictícios identificados na tela. Vira `disabled` se `NODE_ENV=production` |
| `live`                | API real. O site só consulta e exibe com a flag abaixo igual a `true`           |

`GOOGLE_REVIEWS_PUBLIC_DISPLAY_ENABLED` só libera com o literal `true`. **Mantenha `false`**: a
autorização para republicar o conteúdo no site público ainda não foi confirmada. Isso vale também
para preview, staging e qualquer servidor acessível pela internet.

O modo é avaliado no build das páginas estáticas: após mudar variáveis em um deploy, gere um novo
build. No `npm run dev`, reinicie o servidor.

Com `live` + `true` + credenciais, `/`, `/home-2`, `/destinos/*` e
`/en|es/destinos/*` passam a ser renderizadas por requisição
(`Cache-Control: no-store`), sem ISR nem cache de CDN. A tabela do `next build`
pode continuar mostrando `●` em `/destinos/[destination]`, mas nenhum HTML
dessas rotas é gerado. Hoje a exibição pública real segue desligada
(`GOOGLE_REVIEWS_PUBLIC_DISPLAY_ENABLED=false`); nesse cenário as 30 variantes
de destino continuam estáticas, com o texto de fallback e os dois links oficiais
no HTML.

## Variáveis

Copie os nomes de `.env.example` para `.env.local` (ignorado pelo Git; use `chmod 600`).

- Privadas: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`.
- Perfil: `GOOGLE_BUSINESS_ACCOUNT_ID`, `GOOGLE_BUSINESS_LOCATION_ID` (apenas números; peça ao
  proprietário e confira que é o perfil oficial).
- Públicas: `NEXT_PUBLIC_GOOGLE_REVIEWS_URL`, `NEXT_PUBLIC_GOOGLE_WRITE_REVIEW_URL` (há padrão
  oficial no código; são fixadas no build).
- Opcional no mock: `GOOGLE_REVIEWS_MOCK_SCENARIO` = `empty`, `error` ou `slow`.

Nunca use `NEXT_PUBLIC_` em credenciais.

## Credenciais (proprietário)

Cliente OAuth do tipo "Aplicativo da Web", escopo
`https://www.googleapis.com/auth/business.manage`. No
[OAuth Playground](https://developers.google.com/oauthplayground): em configurações, marque "Use
your own OAuth credentials" e acesso "Offline"; autorize o escopo com a conta administradora,
troque o código e copie o Refresh Token direto para o `.env.local`.

O escopo permite escrita, mas este código só faz leituras. O Access Token (cerca de 1 hora) é
renovado automaticamente. Com o app em **Testing**, o Refresh Token expira em cerca de 7 dias: o
diagnóstico mostra `invalid_grant`; gere outro e atualize o arquivo.

## Code Review sem credenciais

Nenhuma credencial nem `.env.local` é necessário. O `.env.local`, se existir, é opcional e deve ter
apenas `GOOGLE_REVIEWS_MODE=mock` e `GOOGLE_REVIEWS_PUBLIC_DISPLAY_ENABLED=false`.

```bash
git fetch origin
git switch developer && git pull --ff-only   # a #36 foi integrada pela PR #82
npm ci
npm run dev:mock
```

`npm run dev:mock` (`tools/dev-mock.mjs`, multiplataforma) inicia `next dev` com
`GOOGLE_REVIEWS_MODE=mock` e `GOOGLE_REVIEWS_PUBLIC_DISPLAY_ENABLED=false`, sem alterar arquivos.
Equivalentes manuais:

```bash
GOOGLE_REVIEWS_MODE=mock npm run dev                 # macOS e Linux
GOOGLE_REVIEWS_MODE=mock GOOGLE_REVIEWS_MOCK_SCENARIO=empty npm run dev   # empty | error | slow
```

```powershell
$env:GOOGLE_REVIEWS_MODE="mock"; npm run dev          # Windows PowerShell
```

Roteiro: abrir `/#depoimentos` (também `/home-2`, `/destinos/chile` e `/en/destinos/chile`); confirmar o aviso de dados
fictícios, nota média, cards e carrossel (toque, setas, teclado); alternar PT/EN/ES; testar desktop e
mobile; testar `empty`, `error` e `slow`; conferir os dois links oficiais; rodar
`npm run format:check && npm run lint && npm run typecheck && npm test && npm run build`.

**Não execute `npm run reviews:diagnose` no review**: é o diagnóstico autenticado da integração real,
restrito ao proprietário (ou responsável autorizado) em ambiente controlado, com credenciais
próprias. Também não use `live` com a exibição pública ligada.

Ordenação: a requisição envia `orderBy=updateTime desc` (explícito, não depende do padrão da API).
Sem filtro por nota; a média e o total vêm da API.

## Interface (complementos da #12)

- **Comentários longos:** 6 linhas, com "Ler mais"/"Ler menos" por card. O texto integral está
  sempre no DOM; expandir um card não estica os demais. Nada é cortado nos dados.
- **Avatar:** a inicial fica por baixo; se a foto falhar, a imagem é removida.
- **Carrossel:** setas e parada de foco só existem quando há conteúdo para rolar.
- **Sem JavaScript:** nas rotas dinâmicas, o esqueleto é ocultado e aparece o texto de fallback,
  com os dois links oficiais.

## Idioma das avaliações

Rótulos, datas, números e acessibilidade seguem o idioma global do Header. **Os comentários não
são traduzidos**: `reviews.list` (v4) não tem parâmetro de idioma, e o recurso `Review` não tem
campo de idioma, original ou tradução
([list](https://developers.google.com/my-business/reference/rest/v4/accounts.locations.reviews/list),
[Review](https://developers.google.com/my-business/reference/rest/v4/accounts.locations.reviews)).
O texto aparece como o Google o envia, inclusive quando já traz tradução embutida; esse formato não
é documentado e não é interpretado pelo código.

Nas landings de destino, `GoogleReviewsSlot`/`ReviewsContent` recebem `locale` explícito e
renderizam esses rótulos já no idioma da rota desde o HTML do servidor; na home, sem `locale`
explícito, os componentes mantêm o seletor global e a proteção de hidratação da `LocaleContext`.

Alternativas, todas dependentes de decisão do proprietário (custo, termos e privacidade): Places
API, que expõe `text` e `originalText` com `languageCode`, mas retorna no máximo 5 avaliações;
ou um serviço de tradução, que exigiria avaliar a regra abaixo.

## Resultados observados (execução de preparação do review)

- Quality Gates locais: format, lint, typecheck, test e build aprovados (ver PR para a contagem).
- Navegador (dev, mock): Chromium e WebKit, 15 viewports de 280×653 a 5120×2880 em `/` (PT) e
  `/home-2` e `/destinos/chile` em 390×844 e 1440×900; EN/ES em `/` (390, 768, 1440) e nas demais
  rotas (390, 1440). Sem overflow horizontal do documento, sem erros de console, links com
  `rel="noopener noreferrer"`. Firefox não estava disponível.
- Build de produção em worktree limpo: (A) sem configuração, (B) `mock`, (C) `live` com flag
  desligada e credenciais sintéticas. Em todos: sem fixtures, sem sentinelas, sem consulta ao Google,
  com os dois links oficiais no HTML.
- Não executado: zoom real de 200%/400%, dispositivos físicos, Firefox, live contra a API real
  (somente respostas simuladas em teste unitário).

## Links, idiomas e analytics

- "Ver todas as avaliações" → perfil no Google; evento `google_reviews_clicked`.
- "Avalie sua experiência" → formulário de avaliação; evento `google_write_review_clicked`.
- Ambos são `<a>` comuns (funcionam sem JavaScript e sem a API). Os eventos levam só o `locale`,
  pela fachada `trackEvent` existente.
- Textos em PT/EN/ES em `labels.ts`. Comentários de clientes não são traduzidos nem alterados.
- Não há dados estruturados (`aggregateRating`): avaliações autorreferenciais exigem verificação
  das regras do Google antes.

## Falhas

Timeout de 5 s por requisição. Em HTTP 400/403/404/429/5xx, timeout, rede ou resposta inválida, a
seção mostra o fallback e o log registra apenas código e status. Um 401 renova o token uma única
vez. Falha em uma página seguinte preserva as anteriores.

## Limitações e pendências para produção

1. Confirmar com o Google as regras de republicação, atribuição, fotos e cache
   ([políticas](https://developers.google.com/my-business/content/policies)). A política diz que o
   conteúdo não pode ser armazenado além do permitido nem "manipulado ou agregado": confirmar que o
   limite visual de 6 linhas, com texto integral acessível, é aceitável.
2. Publicar o app OAuth em produção e definir credencial de longa duração.
3. **Rotacionar as credenciais**: há uma exposição anterior de chave conhecida pelo proprietário.
4. Definir cache permitido, limite de consultas e monitoramento. Hoje cada visita com exibição
   ligada consulta a API (quota informada: 300/min); apenas consultas simultâneas no mesmo processo
   compartilham uma chamada, sem armazenar resultado. Limites globais dependem da topologia real da
   hospedagem (várias instâncias não compartilham esse controle). Sem cache persistente nesta PR.
5. Se a exibição for liberada, o avatar é carregado do Google pelo navegador do visitante;
   revisar na política de privacidade.

## Estado da Issue #36

| Item                                                             | Estado                                             |
| ---------------------------------------------------------------- | -------------------------------------------------- |
| Infraestrutura técnica (OAuth, consulta, normalização, fallback) | Concluída, testada com respostas simuladas         |
| Interface validada com mock                                      | Concluída                                          |
| Integração real                                                  | Pendente de homologação (nunca executada nesta PR) |
| Exibição pública de avaliações reais                             | Pendente de autorização do proprietário            |
| Cache e quota definitivos                                        | Pendentes                                          |

A Issue #36 foi fechada no GitHub em 07/12/2026, com a infraestrutura integrada pela PR #82. **Os
itens pendentes acima continuam válidos**: o fechamento não homologa nem autoriza a exibição
pública de avaliações reais.

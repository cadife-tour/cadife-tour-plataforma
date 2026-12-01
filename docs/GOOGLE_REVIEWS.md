# Avaliações do Google (Issue #36)

A seção `#depoimentos` exibe os dois links oficiais e, quando autorizado, a nota, o total e os
cards obtidos da Google Business Profile API (somente leitura).

## Arquitetura (`src/features/reviews/`)

| Arquivo                    | Papel                                                                 |
| -------------------------- | --------------------------------------------------------------------- |
| `config.server.ts`         | Lê modo, flag de exibição e credenciais                               |
| `google-auth.server.ts`    | Renova o Access Token (cache só em memória, uma renovação por vez)    |
| `google-reviews.server.ts` | `reviews.list` com paginação limitada                                 |
| `normalize.ts`             | Valida a resposta e mantém apenas os campos exibíveis                 |
| `provider.server.ts`       | Única saída de avaliações para o site; nunca lança                    |
| `GoogleReviewsSlot.tsx`    | Server Component usado por `/`, `/home-2` e `/destinos/[destination]` |
| `ReviewsContent.tsx`       | Resumo, cards, carrossel, carregamento, vazio e fallback              |
| `ReviewsActions.tsx`       | Os dois links oficiais e a telemetria                                 |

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

Com `live` + `true` + credenciais, `/`, `/home-2` e `/destinos/*` passam a ser renderizadas por
requisição (`Cache-Control: no-store`), sem ISR nem cache de CDN. A tabela do `next build` pode
continuar mostrando `●` em `/destinos/[destination]`, mas nenhum HTML dessas rotas é gerado.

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

## Validação

```bash
npm run reviews:diagnose                       # consulta real, saída sanitizada
GOOGLE_REVIEWS_MODE=mock npm run dev           # interface com dados fictícios
GOOGLE_REVIEWS_MODE=mock GOOGLE_REVIEWS_MOCK_SCENARIO=error npm run dev
GOOGLE_REVIEWS_MODE=disabled npm run dev       # somente links
npm test
```

Variáveis passadas no terminal têm prioridade sobre o `.env.local`. O diagnóstico confere o Place
ID do local configurado, lê até 5 páginas e funciona com a exibição pública desligada.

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
   ([políticas](https://developers.google.com/my-business/content/policies)).
2. Publicar o app OAuth em produção e definir credencial de longa duração.
3. **Rotacionar as credenciais**: há uma exposição anterior de chave conhecida pelo proprietário.
4. Definir cache permitido, limite de consultas e monitoramento. Hoje cada visita com exibição
   ligada consulta a API (quota informada: 300/min).
5. Se a exibição for liberada, o avatar é carregado do Google pelo navegador do visitante;
   revisar na política de privacidade.

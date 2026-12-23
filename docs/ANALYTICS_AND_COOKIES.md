# Analytics, eventos e consentimento de cookies — pesquisa e plano (Issue #44)

> **Papel desta entrega:** Atlas (planejamento e pesquisa) e Nexus (execução da
> Rota A local). **Data da pesquisa:** 19/12/2026. **Base:** branch
> `feature/issue-44-analytics-cookies` (empilhada sobre a branch da PR #92,
> commit `1567248`), com `CONTEXTO.md` não versionado. **Estado:** Rota A +
> registro local implementados; validação jurídica da #47 e website ID/instância
> de produção são pendências operacionais.

## 0. Implementação entregue

- `src/core/consent/index.ts` e `useConsent.ts`: registro local versionado
  (`cadife_consent`), padrão negado, categorias `preferences`, `analytics` e
  `marketing`, aceitar/rejeitar/revogar e assinatura de mudanças. Se o
  navegador recusar a gravação, a escolha (inclusive revogação) continua valendo
  em memória nesta página, o registro antigo é removido quando possível e a
  interface mostra erro em vez de confirmar “salvo”.
- `src/features/marketing/CookiesPreferences/ConsentBanner.tsx`: banner
  acessível com “Aceitar todos” e “Rejeitar não essenciais” equivalentes e link
  para personalizar.
- `src/features/marketing/CookiesPreferences/CookiesPreferencesView.tsx`:
  central de preferências funcional com switches, salvar, aceitar/rejeitar e
  revogar; a Política de Cookies foi atualizada (data, estado atual e inventário
  com `cadife_consent`).
- `src/core/analytics/config.ts` e `AnalyticsScript.tsx`: integração Umami
  opcional por variáveis públicas; o script só é carregado após consentimento
  `analytics`, com `beforeSend` bloqueando envios após revogação.
- `src/core/analytics/index.ts`: adapter único Umami, sem enviar eventos antes do
  consentimento; adicionado `section_navigation` e instrumentação nas âncoras de
  Header/Footer.
- `src/app/_components/SiteChrome.tsx`: banner e carregador de analytics montados
  nos dois root layouts.
- `src/content/cookieConsent.ts` e `src/content/cookiesPolicy.ts`: copy PT/EN/ES
  e política/inventário atualizados.
- `.env.example`: variáveis `NEXT_PUBLIC_ANALYTICS_PROVIDER`,
  `NEXT_PUBLIC_UMAMI_WEBSITE_ID`, `NEXT_PUBLIC_UMAMI_SCRIPT_URL`,
  `NEXT_PUBLIC_UMAMI_HOST_URL` e `NEXT_PUBLIC_UMAMI_DOMAINS`.
- `docs/ANALYTICS_AND_COOKIES.md` (este documento),
  `docs/PRIVACY_POLICY_DRAFT.md` (rascunho para a #47 alinhado ao Umami e ao
  registro local) e `docs/ai/adr/0005-analytics-consent.md` (decisão
  arquitetural).
- Testes: `src/test/issue-44-analytics-consent.test.tsx` cobre estado local,
  versão/inválidos, adapter/gating, carregamento/revogação, banner, central,
  navegação entre seções e os três CTAs principais; testes existentes de
  CTA/idioma/FAQ/Footer foram ajustados para o novo gating.

Validação local em navegador (Chromium desktop, 19/12/2026, servidor de
desenvolvimento em `localhost:3100`, provider `none`):

- homepage PT: banner visível no rodapé da viewport, sem erros de console;
  `/en/destinos/chile`: `lang="en"`, banner em inglês e nenhum script Umami;
- rejeitar no banner gravou `cadife_consent` com todas as categorias `false` e
  o banner não reapareceu após reload;
- `/preferencias-de-cookies`: três switches funcionais, salvar preferência
  gravou o JSON versionado e os estados persistiram após reload; “Aceitar todos”
  gravou as três categorias `true` e o banner não apareceu na home;
- com `NEXT_PUBLIC_ANALYTICS_PROVIDER=none`, nenhum script Umami foi inserido.
- Limites: a validação visual foi em viewport desktop única (~1000×658, sem
  emulação móvel/leitor de tela); o teste com website ID/instância real do Umami
  continua pendente;
- Falha de armazenamento: coberta por testes automatizados (gravação recusada,
  remoção recusada e aviso na interface); quando o navegador bloqueia todo o
  armazenamento, a revogação vale na página atual, mas não há como persistir
  entre recarregamentos — a interface informa essa condição.

Pendências para fechar a issue com evidência de produção:

1. definir instância Umami (self-hosted ou Cloud Hobby/pro) e website ID de
   produção;
2. confirmar a Política de Privacidade (#47) e validação jurídica do texto;
3. validar em navegador que, sem consentimento, o script não aparece na aba
   Network, e que após aceite os eventos aparecem no dashboard Umami;
4. revisar visualmente o banner/central em desktop/mobile, com teclado e leitor
   de tela, e decidir se haverá prova server-side de consentimento no futuro.

## 1. Contexto local e critérios da Issue #44

### 1.1 Estado atual verificado no checkout

- Next.js `^15.1.7`, React `^19.0.0`; site estático/SSG sem backend ou banco de
  dados próprio; PT/EN/ES, com rotas localizadas para as landings de destino.
- `src/core/analytics/index.ts` já centraliza a telemetria em
  `trackEvent<K>(event, payload)`, com contrato fechado `AnalyticsEventMap` e
  zero PII. Eventos existentes: `whatsapp_conversion`, `destination_viewed`,
  `faq_toggle`, `language_change`, `google_reviews_clicked`,
  `google_write_review_clicked` e `webgl_status`.
- Hoje `trackEvent` chama `window.plausible` e `window.gtag` se ambos existirem.
  Não há script, loader, credencial ou configuração de provedor na aplicação.
  `.env.example` prevê `NEXT_PUBLIC_ANALYTICS_PROVIDER` e
  `NEXT_PUBLIC_ANALYTICS_DOMAIN`, mas nenhum código lê essas variáveis.
- `/preferencias-de-cookies` é uma página informativa: mostra política,
  categorias e inventário, mas não possui banner, botões, toggles, persistência
  ou revogação. O próprio conteúdo (`src/content/cookiesPolicy.ts`) afirma que
  os controles interativos completos “serão disponibilizados conforme a
  evolução da plataforma”.
- O texto atual coloca `analytics` e `marketing` como **desativados por padrão**
  e sujeitos a consentimento. As categorias já modeladas são `necessary`,
  `preferences`, `analytics` e `marketing`; o navegador só grava
  `cadife_locale` em `localStorage` (armazenamento essencial de idioma).
- `docs/adr/0004-telemetry-performance-and-production-readiness.md` registra a
  decisão anterior de manter uma fachada única, sem SDK acoplado à UI, sem PII e
  sem quebrar o funcionamento sem JavaScript.
- O Footer já aponta para `/preferencias-de-cookies`; a Política de Privacidade
  ainda é link externo (`https://cadifetour.com/politicas/`) e pertence à #47.

### 1.2 Critérios de aceite da Issue #44

- eventos essenciais chegando corretamente à ferramenta escolhida;
- CTAs por destino com contexto identificável;
- scripts não essenciais respeitando a estratégia de consentimento;
- preferências de cookies revisitáveis pelo usuário;
- lint, typecheck, testes e build passando.

### 1.3 Pontos de atenção locais

1. **Adapter duplo:** enviar o mesmo evento para `plausible` e `gtag` pode gerar
   duplicidade e envio a ferramenta não consentida; a implementação deve ter um
   adapter único do provedor escolhido.
2. **Carregamento:** a fachada atual é passiva; sem um loader e sem gating de
   consentimento, nenhum critério de “eventos aparecem na ferramenta” é
   atendido.
3. **Arquivos compartilhados com a PR #92:** o banner precisa aparecer nos dois
   root layouts/SiteChrome, que a PR #92 altera. A implementação da #44 deve ser
   feita em branch própria e coordenada com o merge da #92 ou rebased depois.
4. **Sem backend:** qualquer opção de CMP que exija backend/registro server-side
   muda a arquitetura do projeto; isso precisa de decisão explícita.

## 2. Método e limites da pesquisa

- Fontes primárias consultadas em 19/12/2026: documentação oficial dos
  fornecedores, páginas de preços, GitHub, npm, MCP Registry, guias do Google e
  textos legais/oficiais (LGPD, ANPD, GDPR/ePrivacy, EDPB, CNIL).
- Foram pesquisadas três frentes em paralelo: ferramentas de analytics e MCPs;
  soluções de consentimento/cookies; MCPs, plugins e exemplos públicos de sites.
- **Não houve** execução de navegador interativo, login em contas, teste de
  bloqueio em runtime nem validação jurídica. Exemplos de sites públicos foram
  observados apenas pelo HTML/scripts iniciais; os preços mudam e devem ser
  reconferidos antes de qualquer contratação.

## 3. Ferramentas de analytics — comparativo

Legenda: “cookieless” é a alegação do fornecedor na documentação oficial; não
é, por si só, parecer jurídico de dispensa de consentimento na LGPD.

| Ferramenta                   | Cookies / dados por padrão                                                                                                                                                                         | Eventos, propriedades e funis                                                                                                                                                                 | Planos, self-host e operação                                                                                                                                                                                                                                                              | Next.js e MCP/plugin oficial                                                                                                                                                                                    | Adequação à CADIFE #44                                                                                                                                                     |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Umami**                    | Sem cookies; sessão anônima por hash de site + IP + UA + salt rotativo (padrão mensal; pode ser diário). IP não é armazenado no registro, mas é processado transitoriamente.                       | Eventos + event properties em **todos os planos**; funis, metas, retenção, jornadas, atribuição e performance também aparecem em todos os planos. API e export CSV.                           | Cloud: Hobby US$ 0 (100 mil eventos/mês, 1 site, 6 meses); Pro US$ 20 (1 mi eventos, 20 sites, 2 anos, API/MCP); Business US$ 200. Self-host MIT, grátis, PostgreSQL + Node 20.19+/Docker. Empresa dos EUA; Cloud permite escolher região EU ou EUA, com ressalvas para CDN/logs/suporte. | Guia oficial para App Router com script/`next/script` e detecção SPA. **MCP oficial** em Cloud Pro+ ou self-host ≥3.4 (`/mcp`, somente leitura, `@umami/mcp`).                                                  | **Melhor encaixe geral:** props/funis já nos planos baixos, cookieless, simples e com opção self-host. Validar região/empresa dos EUA, retenção e MCP só no Pro/self-host. |
| **Plausible**                | Sem cookies e sem armazenamento no dispositivo; hash diário de IP/UA com salt apagado a cada 24 h; entidade e Cloud na UE.                                                                         | Eventos em todos os planos; **custom properties (até 30/evento) e funis só no Business**; Stats API no Business, export CSV no dashboard.                                                     | Cloud regional UE: faixa inicial US$ 9/14/19 mês (Starter/Growth/Business para ~10 mil pageviews/mês; conferir moeda/volume no site). Self-host Community Edition AGPLv3, mas sem funis/journeys/API de sites.                                                                            | Guia e pacote oficial `@plausible-analytics/tracker` para App Router; proxy first-party documentado. **MCP oficial** `https://plausible.io/mcp` em todos os planos, OAuth read-only.                            | Excelente se **dados europeus** forem prioridade. Porém os props atuais exigem **Business**, e recursos avançados não existem no self-host CE.                             |
| **Simple Analytics**         | Sem cookies, storage, fingerprinting ou hash de IP; IP descartado. Empresa neerlandesa, dados na UE por padrão.                                                                                    | Eventos com metadata escalar; goals/funis existem, mas a doc. de ferramentas descreve cada etapa como contagem independente (não funil sequencial por visitante). API/export em planos pagos. | Somente Cloud fechado (scripts abertos, backend não); self-serve a partir de US$ 20/mês; Free bem restrito (1 mês, badge).                                                                                                                                                                | Pacote oficial `@simpleanalytics/next`; **MCP oficial** em todos os planos (`https://mcp.simpleanalytics.com/mcp/v1`).                                                                                          | Boa alternativa de **minimização radical de dados** e MCP; limitações: lock-in, sem self-host e funis fracos.                                                              |
| **PostHog**                  | Usa cookie first-party e distinct ID persistente por padrão; recomenda banner/consentimento. Tem `cookieless_mode` (`always`/`on_reject`) e opt-in/out por API, mas exigem configuração cuidadosa. | Eventos/props completos, autocapture, funis avançados, coortes, replay, flags, experimentos, SQL e exports; muito mais do que os 7 eventos atuais.                                            | Cloud Free 1 mi eventos/mês; pago por evento; Cloud EU (Frankfurt) e US; self-host Docker sem suporte oficial e sem recursos pagos.                                                                                                                                                       | SDK oficial `posthog-js`/`@posthog/react`/`posthog-node` e guia App Router; **MCP oficial** (`https://mcp.posthog.com/mcp`, leitura+escrita; usar `readonly`).                                                  | Overkill para o estágio atual. Se houver roadmap de product analytics/replay, tratar consentimento, Cloud EU, desligar autocapture/replay e PII com rigor.                 |
| **Matomo**                   | Cookies first-party por padrão (`_pk_id` 13 meses, `_pk_ses` etc.); suporta `requireConsent`, `requireCookieConsent` e `disableCookies` com configuração explícita.                                | Eventos e dimensões customizadas; funis incluídos no Cloud, **premium no On-Premise**; Reporting API e exports variados.                                                                      | Cloud em Frankfurt (faixa inicial US$ 26–29/mês por 50 mil hits, conferir); On-Premise GPLv3 grátis + plugins/bundles pagos; self-host exige operar PHP/MySQL.                                                                                                                            | Sem SDK oficial Next.js; guia via Tag Manager/History Change; pacote `@socialgouv/matomo-next` é comunitário. **MCP oficial** via plugin `McpServer`, incluído no Cloud, desabilitado por padrão no On-Premise. | Só se soberania/on-premise for requisito real; maior operação, consentimento mais delicado e sem integração Next oficial.                                                  |
| **Fathom**                   | Sem cookies; hash diário; Data Isolation para UE, mas dados anônimos ficam nos EUA.                                                                                                                | Eventos documentados com **nome + `_value`**; não localizei propriedades arbitrárias nem funis na documentação consultada. API/CSV.                                                           | Somente Cloud fechado; a partir de US$ 15/mês; sem self-host.                                                                                                                                                                                                                             | Guia Next.js oficial usa `fathom-client` comunitário; **sem MCP oficial** (há MCP comunitário pequeno).                                                                                                         | Não preserva o contrato atual de props sem poluir nomes de eventos; não recomendado como ferramenta principal.                                                             |
| **GoatCounter**              | Sem cookies/storage; hash em memória por até 8 h.                                                                                                                                                  | Eventos são basicamente nome/caminho; **sem propriedades customizadas e sem funis**. API/export.                                                                                              | Cloud grátis por doação; self-host grátis; mantenedor único.                                                                                                                                                                                                                              | Sem pacote/MCP oficial de Next.js; integração SPA manual.                                                                                                                                                       | Não atende aos props da #44; não recomendado.                                                                                                                              |
| **Vercel Web Analytics**     | Sem cookies; hash de requisição descartado após 24 h.                                                                                                                                              | Eventos customizados existem, mas só em **Pro/Enterprise**; Hobby não tem. Pro comum aceita 2 props; Pro + Web Analytics Plus (US$ 10/mês) aceita 8. Sem funis nativos; API agregada.         | Só plataforma Vercel; Hobby 50 mil eventos/mês e 1 mês; Pro pago; sem self-host; dados em infraestrutura Vercel (EUA).                                                                                                                                                                    | Pacote oficial `@vercel/analytics`/`next`; **MCP oficial** `https://mcp.vercel.com` em todos os planos.                                                                                                         | Só se o deploy for Vercel Pro/Plus; `whatsapp_conversion` tem 3 props e não cabe no Pro comum. Lock-in e portabilidade fraca.                                              |
| **Cloudflare Web Analytics** | Sem cookies/storage/fingerprinting; IP descartado.                                                                                                                                                 | **Sem eventos customizados nem UTM** segundo a FAQ oficial (“not yet”); coleta pageviews e Core Web Vitals; amostragem após 7 dias.                                                           | Grátis; somente Cloudflare; retenção/agregação definidas pela plataforma; sem self-host.                                                                                                                                                                                                  | Beacon JS manual; MCP oficial da Cloudflare é genérico/GraphQL, sem MCP dedicado a Web Analytics.                                                                                                               | Inviável como ferramenta principal da #44; no máximo complemento de tráfego/Core Web Vitals.                                                                               |
| **GA4/GTM, Sentry e outros** | GA4/GTM envolvem cookies/Consent Mode e maior complexidade; Sentry é monitoramento de erros, não analytics de produto. Segment/HubSpot/CRM ficam fora do escopo.                                   | —                                                                                                                                                                                             | —                                                                                                                                                                                                                                                                                         | —                                                                                                                                                                                                               | Não são candidatos principais para a #44 no estado atual; avaliar apenas com requisito de negócio específico.                                                              |

### 3.1 Recomendação de analytics (proposta para decisão)

1. **Preferência recomendada: Umami.**
   - Atende eventos, propriedades e funis já no plano Hobby; é cookieless, MIT e
     tem self-host simples se a CADIFE quiser soberania depois.
   - Para o site em si, o Hobby (ou Pro, se quiser API/MCP/retenção de 2 anos)
     já cobre os sete eventos atuais. O MCP não é necessário no frontend; só
     ajuda o time a consultar dados.
   - Antes de adotar: confirmar região EU no Cloud (ou self-host), configurar
     rotação de salt mais curta se a política exigir
     (`data-salt-rotation="daily"` / `SALT_ROTATION=day`), avaliar
     `data-exclude-search` e revisar a questão de empresa dos EUA versus
     transferência internacional.
2. **Alternativa se dados exclusivamente europeus forem requisito:** Plausible
   **Business** — infraestrutura UE, MCP oficial em todos os planos e
   simplicidade; o custo é o plano Business para custom properties/funis.
3. **Alternativa se minimização de dados e MCP free pesarem mais:** Simple
   Analytics (cloud fechado, sem self-host e sem funis sequenciais).
4. **Não recomendadas como principal:** Fathom (sem props arbitrários),
   GoatCounter (sem props/funis), Vercel Web Analytics (só Vercel Pro/Plus e
   limite de props) e Cloudflare (sem eventos/UTM). PostHog só com roadmap de
   product analytics; Matomo só com requisito real de on-premise.

### 3.2 Opções realmente gratuitas para uso comercial e risco de cobrança

Verificação de licenças/termos em 19/12/2026:

| Opção                                         | Uso comercial gratuito?                                                                                                                                                        | Risco de cobrança                                                                                                                                                                                                    | Observações para a CADIFE                                                                                                                                                                                                                                                                |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Umami self-hosted**                         | **Sim.** Código sob licença MIT, sem restrição de uso comercial.                                                                                                               | **Nenhum da licença/fornecedor.** O custo é a infraestrutura própria (servidor + PostgreSQL + backup/operação).                                                                                                      | Opção mais segura para “zero cobrança de fornecedor”. Exige decidir onde hospedar o analytics; não é backend da aplicação e não altera o site estático.                                                                                                                                  |
| **Umami Cloud Hobby**                         | **Sim.** Os Termos de Serviço da Umami dizem expressamente que “nothing in these Legal Terms restricts commercial use of the Services”, incluindo sites comerciais e clientes. | Pelo FAQ de preços, ao passar de 100 mil eventos/mês a coleta **pausa** no Hobby; não há cobrança por excedente. **Não iniciar o trial de Pro/Business**, que cobra ao fim de 14 dias. Termos podem mudar no futuro. | Boa opção gratuita gerenciada: 100 mil eventos/mês, 1 site, 6 meses de retenção. Para blindar contra qualquer mudança de termos, migrar depois para self-host.                                                                                                                           |
| **Plausible Community Edition self-hosted**   | **Sim.** Licença AGPLv3.                                                                                                                                                       | **Nenhum de licença/fornecedor**; hospedagem/operação são custos próprios.                                                                                                                                           | AGPLv3: se modificar e disponibilizar a instância como serviço de rede, há deveres de oferecer o código-fonte correspondente; para uso interno habitual não há cobrança. Sem funis/API de sites na CE. Cloud exige plano pago para uso além do trial — evitar como opção “sem cobrança”. |
| **Matomo On-Premise**                         | **Sim.** Licença GPLv3 (plugins premium são opcionais e pagos).                                                                                                                | Nenhum de licença/fornecedor; exige operar PHP/MySQL/backups.                                                                                                                                                        | Cobre mais recursos, porém self-host mais pesado; funis são premium no On-Premise.                                                                                                                                                                                                       |
| **GoatCounter self-hosted**                   | Sim (EUPL 1.2 modificada); sem cobrança.                                                                                                                                       | Nenhum de fornecedor; infraestrutura própria.                                                                                                                                                                        | **Não atende** aos eventos com propriedades/funis da #44; descartar como ferramenta principal.                                                                                                                                                                                           |
| **Umami/Plausible/Simple/Fathom Cloud pagos** | Não é o cenário “grátis sem risco”: Custom props/funis podem exigir plano pago.                                                                                                | Trials podem converter em cobrança; Simple/Fathom têm planos gratuitos limitados ou são pagos para comercial/recursos.                                                                                               | Não usar trial pago como solução de produção se o requisito é risco zero de cobrança.                                                                                                                                                                                                    |

**Conclusão de custo:** para **risco zero de cobrança do fornecedor**, a combinação
mais limpa é **Umami self-hosted (MIT) + consentimento próprio**, aceitando o
custo de hospedar PostgreSQL/analytics. Se não houver infraestrutura para isso,
**Umami Cloud Hobby** é a única opção gerenciada que a documentação atual mostra
sem cobrança por excedente e com uso comercial expressamente permitido — desde
que nenhum trial/upgrade seja ativado. Criar um “analytics próprio” dentro do
site estático não resolve o problema sozinho: exigiria backend, armazenamento,
endpoint de coleta, retenção e segurança, contrariando o escopo atual sem
backend; “criar o nosso” é viável e recomendado para a **camada de
consentimento/preferências**, não para substituir o servidor de analytics.

## 4. Consentimento e preferências de cookies — comparativo

### 4.1 Bibliotecas open-source/self-hostable

| Solução                                            | Custo e operação                                                                                                                                                                            | Next.js 15 / React 19 / estático                                                                                                           | Categorias, persistência e bloqueio                                                                                                                                              | i18n PT/EN/ES e acessibilidade                                                                                                                                                          | Riscos                                                                                                            |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| **vanilla-cookieconsent** (MIT, 3.3.1)             | Grátis, sem backend/registro.                                                                                                                                                               | Guia oficial para Next/React com componente client; funciona em SSG/export estático.                                                       | Categorias/serviços granulares, localStorage/cookie, bloqueio por `data-category`, `showPreferences()`, callbacks, Consent Mode via API; **não é CMP** nem registro server-side. | Sem textos padrão: a equipe fornece PT/EN/ES; site oficial declara boas práticas de teclado/leitor de tela (validar no design CADIFE). ~10,4 KB gzip JS + ~5,3 KB gzip CSS.             | Exige implementar copy, integração, testes e conformidade; mas é madura e leve.                                   |
| **`@cookieyes/nextjs` 0.x** (Apache-2.0)           | Grátis em `mode: "cookie-only"`, sem backend; self-host opcional exige backend/banco.                                                                                                       | Peer Next ≥14/React ≥18; README verificou Next 15.5 + React 18.3 e Next 16.3 + React 19.2 — validar a combinação exata Next 15.1/React 19. | 5 categorias nativas/custom, cookie-only, `GatedScript`, `customScript`, Consent Mode v2, GPC, `networkBlocker` para fetch/XHR/beacon (não bloqueia `<script src>`).             | Inglês nativo; espanhol/francês etc. no pacote de traduções; **português precisa ser fornecido**; contrato de acessibilidade detalhado (modal, foco, Escape, retorno de foco, anúncio). | Versão `0.x`, pacote recente e pouca adoção; risco de churn de API; validar LGPD.                                 |
| **c15t** (`c15t`/`@c15t/nextjs` 3.3.0, Apache-2.0) | Código grátis; **produção exige backend Inth** (Free 500 sessões/mês; Starter US$ 36/mês; Pro US$ 124/mês) ou self-host `@c15t/backend` + banco. `local()` não é recomendado para produção. | Peer Next 15/16 e React 18/19; guia de static export existe, mas `hosted()` precisa de backend acessível/CORS.                             | Muito completo (categorias, integrações, TCF/GPP/GPC, Consent Mode, central, revogação, registro no backend), mas dependente do backend.                                         | 53 idiomas incluindo pt/es/en; a11y documentada.                                                                                                                                        | Acoplamento a backend/SaaS, custo/lock-in, mudanças frequentes de versão; não é plug-and-play sem infraestrutura. |
| **Klaro**                                          | Grátis (edição hospedada paga à parte).                                                                                                                                                     | JS genérico; sem wrapper oficial Next; funciona estático.                                                                                  | Apps/serviços por finalidade, armazenamento e bloqueio via `type="text/plain"`; sem registro server-side.                                                                        | Sem português na lista nativa consultada; validar a11y.                                                                                                                                 | npm parado desde 2024, ~171 issues abertas; bundle bem maior (~67,6 KB gzip JS).                                  |
| **react-cookie-consent**                           | Grátis.                                                                                                                                                                                     | Componente React client.                                                                                                                   | Apenas barra aceitar/recusar + cookie; **sem categorias, central ou bloqueio**.                                                                                                  | Texto próprio; labels ARIA básicas; sem foco preso/modal.                                                                                                                               | Insuficiente sozinho para a #44.                                                                                  |
| **Osano OSS `cookieconsent`**                      | Grátis.                                                                                                                                                                                     | JS genérico.                                                                                                                               | Banner de aviso; produto SaaS é que oferece bloqueio/registro.                                                                                                                   | —                                                                                                                                                                                       | npm estável de 2019; risco alto para projeto novo.                                                                |

### 4.2 CMPs SaaS (faixas iniciais consultadas em 19/12/2026)

Valores sem impostos e sujeitos a mudança de câmbio/região; reconferir antes de
contratar.

| CMP                          | Preço inicial observado                                                                                        | Next.js/estático                                                                                                | Pontos fortes                                                                                                                        | Limitações/riscos                                                                                                                                         |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **CookieYes**                | Basic US$ 10/mês (100 mil pageviews; Free 5 mil); Pro US$ 25; Ultimate US$ 55.                                 | SDK oficial `@cookieyes/nextjs` e guia com script CDN; export estático suportado.                               | 41 idiomas, incluindo pt-BR/pt-PT/es/en; auto-bloqueio, Consent Mode, LGPD, logs; MCP oficial em todos os planos.                    | CMP SaaS; 0.x no SDK OSS, pouca adoção; limite de pageviews/marca nos planos baixos; dados no exterior.                                                   |
| **Cookiebot** (Usercentrics) | Premium Lite ~€ 7/mês (ou US$ 9–10 conforme câmbio/ciclo anual); Free 1 domínio/1 idioma/50 subpáginas.        | Guia oficial App Router com `next/script` `beforeInteractive` + `data-blockingmode="auto"`.                     | Auto-bloqueio, 47+ idiomas no Premium, LGPD, Consent Mode/TCF, registros; MCP oficial grátis para clientes.                          | Script de terceiro no `<head>`; preço por domínio/subpáginas; Free limitado; transferência internacional/DPA a avaliar.                                   |
| **iubenda**                  | Essentials € 4,99/mês (1 idioma); Advanced € 19,99/mês (multilíngue/geotargeting); Ultimate € 79,99.           | Snippet/GTM; sem SDK Next oficial localizado.                                                                   | Also gera políticas/termos; auto-bloqueio, Consent Mode/TCF, registro; MCP oficial em todos os planos.                               | Preço por pageviews/site; vendor europeu; sem wrapper Next; recursos avançados só em planos superiores.                                                   |
| **Termly**                   | Pro+ US$ 15/mês anual/US$ 20 mensal (views ilimitadas, multilíngue, Consent Mode/TCF); Free/Starter limitados. | Guia oficial Next 15/16, mas exige Next 15.5.6/16.1.6; projeto em `^15.1.7` pode não ser suportado sem upgrade. | Preço competitivo, auto-bloqueio e recursos completos no Pro+.                                                                       | Risco de compatibilidade com Next atual; sem MCP oficial localizado; governança menos enterprise.                                                         |
| **Consent Pro**              | Basic US$ 10–12/mês ou US$ 199 vitalício; Premium US$ 15–18/mês ou US$ 249 vitalício.                          | Script único; sem SDK Next específico.                                                                          | Auto-bloqueio, Consent Mode, MCP oficial nos dois planos; opção vitalícia.                                                           | Fornecedor menor; cobertura de idiomas/LGPD/Next precisa validação contratual/técnica.                                                                    |
| **Usercentrics**             | Free 1.000 sessões/sem auto-bloqueio; Essential € 7/mês; Plus € 15; Pro € 30; Business € 50.                   | Script `loader.js`/GTM; sem SDK Next oficial localizado.                                                        | CMP empresarial, TCF/Consent Mode/auto-bloqueio a partir do Essential; MCP oficial **não gerencia a conta CMP** (é scan/compliance). | Mais voltado a enterprise; CSP do loader pode exigir `unsafe-eval`; custo por sessões.                                                                    |
| **Axeptio**                  | Extra Small € 7,50/mês anual; Small € 29; Medium € 69; Enterprise sob consulta.                                | Script antes do `<body>`; a própria Axeptio recomenda GTM em muitos casos.                                      | Multilíngue (inclui PT-BR na página Shopify), Consent Mode/TCF, geolocalização; MCP oficial em **beta fechado**.                     | MCP beta; página de preços com métricas visitantes/pageviews inconsistentes; integração menos direta em Next.                                             |
| **CookieScript**             | Lite € 9/mês; Standard € 19; Plus € 29 (sem limite de pageviews no pago).                                      | Script/GTM; sem pacote Next oficial.                                                                            | Auto-bloqueio, Consent Mode, geotargeting, registros, código self-hosted disponível.                                                 | Não localizei MCP oficial; não está claro quais recursos faltam nos planos Lite/Standard.                                                                 |
| **Osano**                    | Free 1 domínio/5 mil visitantes; Plus US$ 199/mês (3 domínios/30 mil).                                         | Script/`next/script`; guia de Next.                                                                             | CMP completa com Consent Mode/TCF/GPC, DSAR etc.; API.                                                                               | Preço alto para pequeno site; sem MCP oficial encontrado; sem SDK Next específico.                                                                        |
| **OneTrust**                 | Preço sob consulta.                                                                                            | Script/GTM; sem SDK Next oficial localizado.                                                                    | Plataforma enterprise, 250+ idiomas, TCF/GPP.                                                                                        | Desproporcional para o orçamento/equipe; MCP oficial é Developer Portal (docs/API), não necessariamente gestão de banner; MCP Gateway em preview privado. |

### 4.3 MCP de consentimento não é CMP no navegador

MCPs de CMP (Cookiebot, CookieYes, iubenda, Consent Pro, Axeptio beta, etc.)
servem para **consultar/administrar a conta da CMP** por um assistente de IA.
Eles não carregam o banner, não bloqueiam scripts e não substituem o runtime de
consentimento. Nenhum MCP precisa entrar no bundle do site estático.

### 4.4 É viável criar o nosso sem biblioteca externa?

**Sim.** Para o escopo atual, a camada de consentimento pode ser feita em
React/Next.js com o design system e os conteúdos já existentes, sem adicionar
biblioteca de terceiros. A vantagem é não ter licença, script, CSS ou telemetria
de terceiro, além de controle total de i18n, acessibilidade, bundle e testes.
A desvantagem é que toda a cobertura abaixo passa a ser responsabilidade da
equipe.

Arquitetura sugerida, pequena e sem dependência:

- `src/core/consent/`: tipos e categorias (`necessary`, `preferences`,
  `analytics`, `marketing`), estado versionado, leitura/gravação em
  cookie/localStorage essencial de primeira parte, padrão negado, assinatura de
  alterações e helpers de revogação;
- banner client component no layout comum (ou em `SiteChrome`) com “Aceitar
  todos”, “Rejeitar não essenciais” e “Personalizar”, todos com o mesmo
  destaque; “Personalizar” abre a página já existente
  `/preferencias-de-cookies`, que passa a ter toggles reais, salvar e revogar;
- integração na fachada `src/core/analytics/index.ts`: ler o consentimento em
  memória, não enviar nada antes do “sim” e carregar o script/website ID do
  provedor escolhido somente após a autorização da categoria `analytics`;
- conteúdo em `src/content/cookiesPolicy.ts`, com data/versão e descrição do
  que existe de fato; textos do banner/central em PT/EN/ES.

#### Pontos que precisam de cobertura na implementação própria

| #   | Ponto                           | O que precisa estar garantido                                                                                                                                                                                                                       | Observação para o site atual                                                                                                                 |
| --- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Categorias e padrão             | Categorias com IDs estáveis; `necessary` sempre ativo; `preferences`, `analytics` e `marketing` desligados por padrão; sem pré-marcação                                                                                                             | Os IDs já existem em `cookiesPolicy.ts`; alinhar o estado ao texto                                                                           |
| 2   | Persistência versionada         | Cookie/localStorage apenas com escolhas e versão (sem PII); expiração/renovação quando a política mudar; validação de JSON/formato                                                                                                                  | Hoje só existe `cadife_locale`; definir uma chave própria, `SameSite=Lax`, `Secure` em produção e caminho `/`                                |
| 3   | Funcionamento estático/SSG      | HTML do servidor não pode conter decisão do visitante; ler armazenamento apenas no cliente, sem mismatch de hidratação; evitar flash/layout shift                                                                                                   | Site é SSG; o estado inicial deve ser neutro e o banner aparece após hidratar                                                                |
| 4   | Bloqueio antes do consentimento | Nenhum script/evento de analytics antes de aceitar a categoria; `trackEvent` deve checar o estado, não confiar só na UI                                                                                                                             | Também evitar `window.plausible`/`window.gtag` duplicados; remover/desativar o adapter duplo                                                 |
| 5   | Revogação efetiva               | Trocar/revogar categoria para de enviar eventos e desmonta/bloqueia o script; limpar cookies/armazenamento do provedor quando aplicável                                                                                                             | Definir comportamento de “rejeitar” e “revogar” iguais em efeito; testar com reload                                                          |
| 6   | Banner e anti-dark-pattern      | Aceitar e rejeitar com mesmo destaque; nada pré-selecionado; “Personalizar” claro; sem “fechar = aceito”; texto simples e acessível                                                                                                                 | Seguir o guia da ANPD e boas práticas da CNIL                                                                                                |
| 7   | Central de preferências         | `/preferencias-de-cookies` com toggles independentes, estado atual visível, salvar, rejeitar não essenciais, aceitar opcionais e revogar; link persistente no Footer                                                                                | Substituir o texto “controles serão disponibilizados” pelo estado real                                                                       |
| 8   | Idioma                          | Banner/central em PT/EN/ES; respeitar o idioma da rota nas landings e o seletor global na home; textos acessíveis traduzidos                                                                                                                        | Reaproveitar `cookiesPolicyContent` e `LocaleContext`; validar EN/ES em `/en` e `/es`                                                        |
| 9   | Acessibilidade                  | Teclado completo, foco visível, ordem lógica, botões com nome acessível, toggles com `aria-checked`/papel ou `input` semântico, contraste AA, alvos ~44 px, `prefers-reduced-motion`; se houver diálogo modal: foco preso, Escape e retorno de foco | Sem modal para personalizar (usar a página) simplifica a11y; se houver modal, testar com teclado/leitor de tela                              |
| 10  | Segurança/privacidade           | Sem PII no consentimento; sanitizar valores lidos; não aceitar objeto arbitrário; não expor tokens privados no cliente; CSP/documentação de domínios permitidos quando o analytics entrar                                                           | Website ID do Umami é público; não confundir com API key/MCP token, que ficam só para administração                                          |
| 11  | Sem JavaScript                  | Nada opcional carrega por padrão; páginas continuam legíveis; preferências não podem ser alteradas, então a política explica limitação e mantém links úteis                                                                                         | Botões do banner/central dependem de JS; o restante do site continua funcionando                                                             |
| 12  | Inventário de terceiros         | Mapear tudo que pode carregar script/iframe/imagem de terceiro e decidir sob qual categoria entra                                                                                                                                                   | Hoje: Google Reviews é server-side e avatares só aparecem no modo live; não há GTM/Ads/pixels. Futuros embeds precisam de gate manual ou CMP |
| 13  | Testes e regressão              | Testes unitários de leitura/gravação/versão/revogação, gating de `trackEvent`, loader condicional; testes de UI/i18n/teclado/SSR; build/SSG                                                                                                         | Adicionar cenário “rejeitar” sem requisição e “aceitar” com evento disparado; evitar testes que apenas espelham implementação                |
| 14  | Conteúdo/legal                  | Atualizar Política de Cookies (data, versão, categorias, base legal, terceiros, retenção, direitos), alinhar à Política de Privacidade (#47), validar com responsável/DPO                                                                           | A implementação técnica não substitui validação jurídica; a prova server-side não existirá só com armazenamento local                        |

#### O que a solução própria não cobre (e quando importa)

- **Bloqueio automático geral de terceiros:** script próprio consegue bloquear
  os scripts que ele mesmo controla; não intercepta `<script src>` de
  fornecedores desconhecidos, iframes, pixels ou requisições de rede sem código
  adicional. Para o estado atual (sem GTM/Ads/pixels) é suficiente; se entrarem
  embeds/ads, cada um precisa ser gateado ou migrar para CMP com autobloqueio.
- **Registro/prova server-side do consentimento:** cookie/localStorage prova a
  escolha no navegador do usuário, não em auditoria externa. Se o jurídico
  exigir prova robusta do art. 8º §2º da LGPD/GDPR, será necessário backend/CMP
  SaaS ou outra solução de registro.
- **Geolocalização/regras regionais automáticas:** site estático não detecta
  país; a opção própria aplica opt-in global (mais restritivo) ou exige CMP/
  borda para variar por região.
- **IAB TCF/GPP, CMP certificada pelo Google, varredura de cookies e
  autotradução:** só relevantes se houver publicidade/terceiros que exijam;
  para os eventos atuais não são requisito.
- **Manutenção/auditoria de a11y e copy:** a equipe assume os testes e a
  revisão; usar os padrões do projeto e testes automatizados reduz o risco, mas
  não substitui validação funcional em navegador/leitor de tela.

**Veredito:** é perfeitamente viável criar o nosso consentimento sem biblioteca
externa e é a opção mais alinhada a este repositório (zero nova dependência,
zero licença de terceiro, controle visual/i18n). Para a coleta, o par sem
cobrança do fornecedor é **Umami self-hosted (MIT)**; se não houver infra própria
para analytics, **Umami Cloud Hobby** é a alternativa gerenciada gratuita a
validar antes de usar.

## 5. MCPs, plugins e exemplos públicos encontrados

### 5.1 Registries e descoberta

- **MCP Registry oficial** (`https://registry.modelcontextprotocol.io/`) está em
  preview; metadados são publicados pelo namespace (sem verificação de
  segurança) e a cobertura de fornecedores oficiais é irregular. Use-o como
  índice, mas confirme tudo na documentação do fornecedor.
- **Smithery** desligou MCP Proxy, API, CLI/SDK e contas em 31/10/2026; o site
  restou como diretório. Não usar comandos/URLs antigos em documentação do
  projeto.
- Listas `awesome-mcp-servers` têm bastante ruído de wrappers de terceiros; não
  usar como fonte de verdade para credenciais/segurança.

### 5.2 MCPs oficiais relevantes

| Área           | Fornecedor                                                         | Endpoint/oferta oficial                                                                                  | O que faz / uso para a #44                                                                                                                        |
| -------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Analytics      | **Umami**                                                          | Cloud `https://cloud.umami.is/mcp` (Pro+), self-host `/mcp` (≥3.4, `MCP_ENABLED=1`), pacote `@umami/mcp` | Leitura de sites, tráfego, eventos, propriedades, funis, metas, jornadas, atribuição, performance. Útil para verificar eventos após adotar Umami. |
| Analytics      | **Plausible**                                                      | `https://plausible.io/mcp`                                                                               | OAuth read-only; `list_sites`/`query_stats`; incluído em todos os planos; props/funis dependem do Business.                                       |
| Analytics      | **PostHog**                                                        | `https://mcp.posthog.com/mcp`                                                                            | Leitura/escrita ampla; usar `?readonly=true` e filtros se adotado.                                                                                |
| Analytics      | **Vercel**                                                         | `https://mcp.vercel.com`                                                                                 | Consulta Web Analytics e administra projetos/deploys; só se o site estiver na Vercel.                                                             |
| Analytics      | **Matomo**                                                         | plugin `matomo-org/plugin-McpServer` (Cloud incluído; On-Premise desabilitado por padrão)                | Relatórios, sites, metas, segmentos; plugin recente.                                                                                              |
| Analytics      | **Google Analytics 4**                                             | `googleanalytics/google-analytics-mcp` / endpoint gerenciado da Data API                                 | Relatórios e funis GA4; só se escolherem GA4.                                                                                                     |
| Consentimento  | **CookieYes**                                                      | `https://app.cookieyes.com/mcp`                                                                          | Consulta/gerencia banners, cookies e configurações; não expõe logs/PII; só faz sentido com CookieYes SaaS.                                        |
| Consentimento  | **Cookiebot**                                                      | `https://mcp.cookiebot.com/api/graphql/mcp`                                                              | Domínios, banner, estatísticas de consentimento e cookies; só para clientes Cookiebot.                                                            |
| Consentimento  | **iubenda**                                                        | `https://mcp-server.iubenda.com/mcp`                                                                     | 28 ferramentas de políticas/banner/consentimento; inclui ações de escrita/exclusão; só com iubenda.                                               |
| Consentimento  | **Consent Pro**                                                    | `https://mcp.consentpro.com/mcp`                                                                         | Revisão de projetos/banners; alterações em rascunho/publicação; só com Consent Pro.                                                               |
| Consentimento  | **Axeptio**                                                        | MCP oficial em beta fechado (anunciado em 23/11/2026)                                                    | Ações de banner/consentimento; não disponível em GA.                                                                                              |
| Consentimento  | **c15t**                                                           | `https://c15t.com/mcp`                                                                                   | Apenas documentação (`search-docs`, `get-page`); não administra conta.                                                                            |
| Consentimento  | **Usercentrics**                                                   | `https://usercentrics.com/mcp`                                                                           | Scan/compliance/demo; **não acessa a conta CMP**.                                                                                                 |
| Consentimento  | **OneTrust/Osano**                                                 | Developer Portal MCP / gateway em preview; sem MCP oficial de CMP localizado para Osano                  | Não tratar wrappers de terceiros como oficiais.                                                                                                   |
| Fora do escopo | Sentry, HubSpot, Segment/Twilio, Cloudflare, Google Search Console | MCPs oficiais ou de terceiros                                                                            | Sentry é erro; HubSpot/CRM e Segment/CDP são excesso para site institucional; Cloudflare/GSC pertencem a infraestrutura/SEO, não à #44.           |

### 5.3 Plugins e integrações para Next.js

- **Oficiais/diretos:** Plausible `@plausible-analytics/tracker` + guia App
  Router; Umami guia oficial com `next/script` e script próprio; PostHog
  `posthog-js`/`@posthog/react` + guia; Simple Analytics
  `@simpleanalytics/next`; Vercel `@vercel/analytics`; Cookiebot/CookieYes/
  Osano/Termly com guias de script/Next; `next/script` é o mecanismo base do
  Next.js.
- **Evitar/com cautela:** `next-fathom` está arquivado/deprecado; `next-umami`
  é comunitário e pouco adotado (usar script/guia oficial); `next-plausible` e
  `@socialgouv/matomo-next` são comunitários; `react-cookie-consent` sozinho
  não atende à central; `next-cookie-consent` não existe no npm.
- **Consent Mode v2 (Google)** só será necessário se houver tags Google/GA4/Ads.
  Requer `gtag('consent','default', ... denied)` antes de qualquer tag, persistir
  a escolha, atualizar no aceite e revogar/limpar no rechazo. Para um site
  opt-in, o modo _basic_ (tags só depois do sim) é mais simples de evidenciar;
  _advanced_ (tags carregam com defaults negados e podem enviar pings sem
  cookies) exige avaliação jurídica.

### 5.4 Exemplos públicos observados (HTML/scripts iniciais)

Apenas presença observável de mecanismos, sem clique nem validação de bloqueio
em navegador:

- **GOV.UK** — banner “Accept/Reject additional cookies” e página de cookies;
  script de analytics/GTM com `gtm.blocklist`.
- **GOV.BR** — scripts `govbr.policy`, `lgpd.pluginblock_cookies` e
  `lgpd_cookie_handling`, grupos/aceitar/rejeitar e cookies `lgpd-cookie-v2`.
- **Matomo.org** — loader do Usercentrics CMP no HTML inicial.
- **c15t.com / Unkey** — marcação/estilos de c15t; **picsum.photos / wiapy.com**
  — `vanilla-cookieconsent` (picsum com comentário “GA4 with Consent Mode v2”;
  wiapy com `type="text/plain" data-category="analytics"`).
- **Cookiebot em loja (myrqvist.com); Osano no site Osano; CookieYes em Ahrefs;
  iubenda em Libero.it; Termly no próprio site; Axeptio em TUI.fr; Usercentrics
  em Hochland/Müllers-Mühle; OneTrust em Duolingo; Vercel.com** com botão
  “Cookie Preferences” e `id="fides-modal-link"` (associação a Fides inferida,
  não confirmada pela Vercel).

## 6. Requisitos legais e boas práticas (resumo, não parecer jurídico)

### LGPD / ANPD

- **LGPD, art. 5º, XII e art. 8º:** consentimento livre, informado e inequívoco,
  para finalidade determinada; o controlador tem o ônus de provar; autorizações
  genéricas são nulas; revogação gratuita e facilitada a qualquer momento
  (também art. 18, IX). **Art. 9º:** informação clara, adequada e ostensiva
  (finalidade, duração, controlador, contato, compartilhamento, direitos).
- **Guia Orientativo da ANPD sobre Cookies (2022):** diferencia cookies
  necessários (não dependem de consentimento) de não necessários; para estes,
  consentimento é a hipótese mais adequada, especialmente publicidade/
  perfilamento. O Guia admite legítimo interesse em medição de audiência
  limitada a estatísticas agregadas/anonimizadas, sem perfilamento ou
  cruzamento — é interpretação/avaliação jurídica, não regra automática.
- **Banner, boas práticas recomendadas pelo Guia:** botão de rejeitar todos os
  não necessários tão visível quanto o de aceitar (primeiro e segundo níveis);
  categorias e finalidades claras; consentimento específico por finalidade;
  nada não essencial ativo por padrão; link para política e direitos; revogação
  simples e gratuita; não usar banner com um único botão “aceito”; não
  pré-selecionar cookies opcionais; não disponibilizar informação apenas em
  outro idioma.

### GDPR/ePrivacy/EDPB/CNIL (relevante se houver visitantes UE/EEE)

- ePrivacy art. 5(3): consentimento prévio para armazenamento/leitura no
  terminal, salvo estritamente necessário; GDPR art. 4(11) e 7: consentimento
  livre, específico, informado, inequívoco, demonstrável e retirável.
- EDPB Guidelines 05/2020 e Cookie Banner Taskforce: rolagem, inatividade ou
  fechamento não equivalem a consentimento; consentimento granular.
- CNIL: aceitar e recusar com o mesmo destaque; nada pré-marcado; revogação tão
  fácil quanto o fornecimento; escolha lembrada por cerca de 6 meses (boa
  prática); retirada efetiva deve parar cookies/requisições de terceiros;
  medição de audiência isenta só em condições estritas (GA4 padrão normalmente
  não se enquadra).
- CMP certificada/TCF só é exigência específica em cenários de produtos
  publicitários Google no EEE/Reino Unido; para o objetivo atual, o mais
  importante é Consent Mode/opt-in coerente se houver Google tags.

### Estratégia que a CADIFE precisa aprovar (decisão humana)

A Política de Cookies atual afirma que `analytics` fica “desativado até
consentimento”. Há duas rotas possíveis:

- **Rota A — opt-in para analytics (recomendada para manter a política atual):**
  banner e central desde o primeiro carregamento; nenhum script/evento de
  analytics antes de o usuário aceitar a categoria `analytics`; ao revogar,
  interromper envios/carregamentos e limpar cookies do fornecedor. Mesmo
  ferramentas cookieless ficam sujeitas a essa escolha de produto.
- **Rota B — analytics anônimo não sujeito a consentimento:** só com validação
  jurídica/DPO de que o tratamento é anônimo/não pessoal e que a lei aplicável
  permite; atualizar a política para declarar isso, oferecer opt-out claro e
  escolher ferramenta/ajustes compatíveis (ex.: hash/rotação de salt, exclusão
  de search params). Não manter a política dizendo “desativado até
  consentimento” enquanto se coleta sem consentimento.

Independentemente da rota, o consentimento salvo no navegador é uma escolha
mínima de primeira parte (versão, data, categorias), não devendo conter PII. Se
o jurídico exigir prova server-side de consentimento, será necessário CMP SaaS
ou backend/CMP fora do escopo atual.

## 7. Plano proposto para a Issue #44 (Atlas → Nexus)

> **Pré-requisito:** aprovar as decisões da seção 8. Nenhuma alteração de
> aplicação foi feita nesta etapa de pesquisa.

### 7.1 Escopo proposto (depois da aprovação)

1. **Criar módulo de consentimento de primeira parte** (ex.:
   `src/core/consent/`): tipos `ConsentState`/categorias, leitura/gravação
   versionada em cookie/localStorage essencial, padrão “negado” para analytics
   e marketing, assinatura de mudanças e helpers de revogação. Sem PII.
2. **Banner + central de preferências em `/preferencias-de-cookies`**:
   - banner acessível em PT/EN/ES com “Aceitar todos”, “Rejeitar não
     essenciais” e “Personalizar” com o mesmo destaque, sem pré-marcação;
   - a página existente vira central real com toggles por categoria, salvar,
     rejeitar e revogar; funciona com teclado/foco/Escape/`aria-modal`,
     `prefers-reduced-motion`, textos vindos de `src/content/cookiesPolicy.ts`;
   - atualizar a política/versão/data para refletir os controles que existirem;
     manter link no Footer e nas páginas de destino EN/ES.
   - Opção de implementação: módulo próprio sobre o design system (sem nova
     dependência) **ou** `vanilla-cookieconsent` (MIT, ~15 KB gzip total) se a
     equipe preferir biblioteca madura de foco/bloqueio; `c15t` só se Inth/backend
     for aprovado; CMP SaaS (CookieYes/Cookiebot) só se registro/varredura/
     geotargeting forem requisito jurídico.
3. **Integrar um único provedor de analytics** (preferência: Umami; alternativa:
   Plausible Business ou Simple Analytics):
   - substituir o adapter duplo `plausible`+`gtag` em
     `src/core/analytics/index.ts` por um único adapter/config;
   - `trackEvent` deverá consultar o estado de consentimento da categoria
     `analytics` antes de qualquer envio, além de manter allowlist e zero PII;
   - carregar o script oficial somente depois do consentimento (Rota A) e
     mapear os sete eventos existentes; conferir os props de
     `whatsapp_conversion` (incluindo `destination`/`cta_location`) e os demais;
   - atualizar `.env.example` e documentar a variável do website/domínio do
     provedor sem colocar credenciais privadas em `NEXT_PUBLIC_*`.
4. **Testes automatizados**: consentimento default negado, aceitar/rejeitar/
   personalizar/revogar, persistência/versão/reload, idioma PT/EN/ES, foco e
   teclado do banner/central, nada de script/evento antes do consentimento,
   adapter único e eventos corretos depois do consentimento, e build/SSG sem
   decisão de consentimento embutida no HTML.
5. **Documentação e ADR**: atualizar `.env.example`, `docs/ANALYTICS_AND_COOKIES.md`
   e criar ADR própria (ex.: `docs/adr/0005-analytics-consent.md`) registrando
   provedor, estratégia de consentimento, retenção e consequências; atualizar
   `docs/FOOTER.md`/`docs/GOOGLE_REVIEWS.md` apenas se o comportamento de
   links/privacidade mudar. Não alterar a #47 (Política de Privacidade) além do
   necessário para não contradizer cookies.
6. **Verificação de aceite**: além de lint/typecheck/test/build, validar no
   navegador em janela limpa/Network que rejeitar não carrega analytics,
   aceitar carrega o script e os eventos chegam à ferramenta escolhida (exigirá
   website ID/conta de homologação), reload preserva a escolha e revogar para
   envios/limpa o que for aplicável; registrar as limitações e a revisão
   jurídica pendente.

### 7.2 Ordem de execução e arquivos prováveis

- **Fase 0 (decisão):** provedor/plano/região, Rota A/B, biblioteca própria vs
  vanilla-cookieconsent vs CMP SaaS, se haverá registro server-side.
- **Fase 1 (consentimento):** `src/core/consent`, componentes de banner/central,
  `src/features/marketing/CookiesPreferences/CookiesPreferencesView.tsx`,
  `src/content/cookiesPolicy.ts`, integração em `SiteChrome`/root layouts (com
  coordenação de merge com a PR #92), testes.
- **Fase 2 (analytics):** `src/core/analytics/index.ts` e novo loader/adapter;
  `.env.example`; teste de mock local; configuração do website no provedor.
- **Fase 3 (fechamento):** ADR/docs, QA manual de rede, evidência de eventos e
  revisão Sentinel.

## 8. Decisões pendentes (humanas/jurídicas)

1. **Ferramenta e plano:** para **risco zero de cobrança de fornecedor**, aprovar
   **Umami self-hosted (MIT)**; se não houver servidor/PostgreSQL/operação,
   validar **Umami Cloud Hobby** (uso comercial permitido nos termos atuais e
   pausa em vez de cobrança ao exceder 100 mil eventos/mês, sem ativar trial).
   Plausible self-host CE (AGPLv3) é alternativa livre, porém mais pesada e sem
   funis na CE; Plausible Business/Simple Analytics só se houver orçamento e
   prioridade de nuvem europeia.
2. **Estratégia de consentimento:** Rota A (opt-in para todo analytics, alinhada
   ao texto atual) ou Rota B (analytics anônimo sem opt-in, somente com
   validação jurídica); definir renovação/retenção da escolha e eventual prova
   server-side.
3. **Implementação da central:** **solução própria sem biblioteca externa** é
   viável e recomendada para o escopo atual (banner + página de preferências +
   módulo de estado/gating + testes); usar `vanilla-cookieconsent` só se a
   equipe preferir biblioteca pronta, e CMP SaaS (CookieYes/Cookiebot) apenas se
   validação/legal exigir registro server-side, varredura, geotargeting ou
   bloqueio automático de terceiros.
4. **Alinhamento com a #47:** como a Política de Privacidade será publicada e
   quem valida o texto jurídico final.
5. **Revisão de dependências/arquitetura:** confirmar se uma nova dependência de
   produção para consentimento é aceitável ou se a preferência do projeto por
   zero dependências novas prevalece; registrar ADR antes da implementação.

## 9. Fontes primárias principais

Todas acessadas em 19/12/2026; a lista completa de URLs foi compilada na
pesquisa e está resumida aqui pelos conjuntos mais relevantes.

**Analytics:** Plausible (`plausible.io/data-policy`, `/docs`, `/docs/custom-props/introduction`, `/docs/funnel-analysis`, `/docs/mcp`, `/docs/nextjs-integration`, `/pricing`); Umami (`docs.umami.is/docs/faq`, `/metric-definitions`, `/track-events`, `/event-data`, `/funnel`, `/mcp`, `/cloud/mcp`, `umami.is/pricing`, `github.com/umami-software/umami`); PostHog (`docs/posthog.com` em `docs.privacy/data-collection`, `docs/privacy/gdpr-compliance`, `docs/libraries/next-js`, `docs/model-context-protocol`, `pricing`); Matomo (`matomo.org/faq/general/faq_146`, `faq_157`, `guide/reports/event-tracking`, `faq/.../data-limits-for-custom-dimensions`, `pricing`, `blog/2026/05/matomo-mcp-ai-now-available`, `plugins.matomo.org/McpServer`); Simple Analytics (`docs.simpleanalytics.com/privacy`, `what-we-collect`, `events`, `metadata`, `goals`, `tools`, `mcp`, `install-simple-analytics-with-next`, `pricing`); Fathom (`usefathom.com/why-fathom-analytics/cookieless-analytics`, `features/data-isolation`, `legal/compliance`, `docs/events/overview`, `docs/integrations/next`, `pricing`); GoatCounter (`goatcounter.com/help/privacy`, `/gdpr`, `/events`, `/api`, `/faq`); Vercel (`vercel.com/docs/analytics`, `/analytics/privacy-policy`, `/analytics/custom-events`, `/analytics/limits-and-pricing`, `/docs/agent-resources/vercel-mcp`); Cloudflare (`developers.cloudflare.com/web-analytics/about/`, `/analytics/faq/web-analytics`, `/web-analytics/limits/`, `/analytics/graphql-api/`, `github.com/cloudflare/mcp-server-cloudflare`); Google Analytics MCP (`developers.google.com/analytics/devguides/MCP`, `github.com/googleanalytics/google-analytics-mcp`).

**Consentimento/CMP:** vanilla-cookieconsent (`github.com/orestbida/cookieconsent`, `cookieconsent.orestbida.com/essential/...`); c15t (`github.com/c15t/c15t`, `c15t.com/docs/frameworks/next/...`, `c15t.com/docs/concepts/modes`, `c15t.com/docs/self-host/quickstart`, `inth.com/pricing`, `c15t.com/mcp`); CookieYes (`developers.cookieyes.com/docs/nextjs/...`, `cookieyes.com/pricing`, `cookieyes.com/documentation/mcp-server`, `github.com/cookieyes/cookieyes-mcp`); Cookiebot (`cookiebot.com/en/pricing`, `support.cookiebot.com/.../Implementing-Cookiebot-CMP-in-a-Next-js-site-App-Router`, `...Connecting-Cookiebot-to-your-AI-assistant-with-the-Cookiebot-MCP-Server`); iubenda (`iubenda.com/en/pricing`, `iubenda.com/en/help/222393...`, `mcp-server.iubenda.com/mcp`); Termly (`termly.io/pricing`, `support.termly.io/...Next-js-15-16`); Osano (`osano.com/plans/cookie-consent`, `docs.osano.com/.../installing-osano-in-nextjs-applications`); Usercentrics (`usercentrics.com/pricing`, `usercentrics.com/docs/browser-ui`, `usercentrics.com/docs/usercentrics-mcp-server`); Axeptio (`axept.io/pricing`, `axept.io/blog/mcp-consent-claude-chatgpt-mistral`); Consent Pro (`finsweet.com/cookie-consent`, `docs.consentpro.com/mcp`); CookieScript (`cookie-script.com/pricing`); OneTrust (`onetrust.com/products/cookie-consent`, `developer.onetrust.com/onetrust/reference/mcp`); Klaro (`github.com/kiprotect/klaro`, `heyklaro.com/docs`); react-cookie-consent (`github.com/Mastermindzh/react-cookie-consent`).

**MCPs/registries e exemplos públicos:** `registry.modelcontextprotocol.io`, `github.com/modelcontextprotocol/registry`, `github.com/modelcontextprotocol/servers`, `smithery.ai` (aviso de desligamento), `github.com/punkpeye/awesome-mcp-servers`, `plausible.io/mcp`, `docs.umami.is/docs/mcp`, `posthog.com/docs/model-context-protocol`, `matomo.org/guide/apis/mcp-model-context-protocol`, `vercel.com/docs/agent-resources/vercel-mcp`, `simpleanalytics.com/features/mcp`; exemplos públicos: `gov.uk/help/cookies`, `gov.br/pt-br/termos-de-uso`, `matomo.org`, `c15t.com`, `unkey.dev`, `picsum.photos`, `wiapy.com`, `myrqvist.com`, `duolingo.com`, `ahrefs.com`, `libero.it`, `termly.io`, `osano.com`, `tui.fr`, `hochland.de`, `muellers-muehle.de`, `vercel.com`.

**Legislação/privacidade:** Lei 13.709/2018 (LGPD) no Planalto; Guia Orientativo de Cookies da ANPD (`gov.br/anpd/.../guia-orientativo-cookies-e-protecao-de-dados-pessoais.pdf`); Mapa de Temas Prioritários ANPD 2026–2027; GDPR (UE 2016/679), ePrivacy (UE 2002/58/CE), EDPB Guidelines 05/2020 e relatório Cookie Banner Taskforce; regras de cookies da CNIL (`cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies`); Google EU User Consent Policy e documentação do Consent Mode.

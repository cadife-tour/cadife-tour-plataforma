# Arquitetura de Engenharia

## Stack baseline

- Next.js 15 / App Router
- React 19
- TypeScript
- Tailwind CSS
- GSAP + ScrollTrigger
- Three.js / React Three Fiber quando necessário
- Vitest + Testing Library
- ESLint + Prettier

Não trocar ou duplicar essa stack sem motivo técnico documentado.

## Estrutura

- `src/app` — rotas, layouts e composição da aplicação
  - `_components/SiteChrome.tsx` — composição global (Header, Footer, consentimento e canvas decorativo);
  - `(site)/_components/LandingSections.tsx` — composição das seções da homepage.
- `src/content` — conteúdo estruturado, dados oficiais e modelos tipados
  - autocontido: não importa `core`, `shared`, `features` ou `app`.
- `src/core` — capacidades transversais
  - `analytics`
  - `consent`
  - `device` (ex.: detecção de capacidade de GPU/movimento reduzido)
  - `i18n`
  - `routing`
  - `theme`
- `src/features` — funcionalidades coesas
  - `destinations` — landings, template, breadcrumb e links entre destinos;
  - `marketing` — Header, HeroSection, seções institucionais, FAQ, Contato, Footer e cookies;
  - `reviews` — avaliações do Google e fallback;
  - `travel-experience` — engine da Hero em vídeo e seus modos;
  - `visual-journey` — camada visual 3D opcional/decorativa.
- `src/shared` — código genérico reutilizável
  - `ui` — componentes visuais sem regra de domínio;
  - `motion` — primitivas de movimento;
  - `utils` — utilitários, incluindo WhatsApp;
  - `layout/rootMetadata.ts` — metadados compartilhados.
- `src/test` — suporte e testes de integração/regressão.

## Dependências

Grafo principal:

```text
content  (sem dependências de outras camadas)
core     -> content
shared   -> core, content
features -> core, shared, content
app      -> features, core, shared, content
test     -> qualquer camada
```

Regras obrigatórias:

- `shared` não importa `features` nem `app`;
- `core` não importa `features` nem `app`;
- `content` não importa `core`, `shared`, `features` nem `app`;
- `features` não importam `app`;
- dependências entre features seguem somente o grafo abaixo, que deve permanecer acíclico:

```text
destinations       -> marketing, reviews, travel-experience
marketing          -> reviews, travel-experience
reviews            -> (nenhuma feature)
travel-experience  -> (nenhuma feature)
visual-journey     -> (nenhuma feature)
```

Essas regras são verificadas por `src/test/architecture-boundaries.test.ts`. Qualquer nova
dependência entre features exige atualização consciente desse mapa e registro em ADR
(`docs/ai/adr/0007-feature-boundaries-and-app-composition.md`).

Evitar:

- feature A importar internals de feature B fora do grafo permitido;
- shared conhecer regra específica de destino;
- analytics duplicado;
- copy institucional/oficial duplicada em JSX (dados oficiais e conteúdo de destino ficam em `src/content`);
- estado global sem requisito;
- composição de páginas dentro de uma feature quando ela pertence a `src/app`.

## Server / Client

Server Components por padrão.

Adicionar `"use client"` apenas quando necessário por:

- browser APIs;
- state/eventos;
- GSAP/ScrollTrigger;
- WebGL;
- DOM imperativo.

Manter a menor client boundary possível. Um Client Component carrega para o bundle do
navegador tudo que ele importa; por isso seções e páginas devem permanecer no servidor
sempre que não precisarem de interação.

## Three.js e mídia pesada

Three.js/React Three Fiber não são requisito de cada animação.

- A Hero principal (`travel-experience`) usa vídeo + GSAP/ScrollTrigger; a camada 3D
  decorativa fica isolada em `visual-journey` e o protótipo em `cursor-reveal-poc`.
- Usar 3D apenas quando entregar ganho visual claro que CSS, vídeo ou GSAP não resolvam
  com menor custo.
- `VisualJourney` segue montado em `SiteChrome` como camada decorativa global protegida
  por detecção de capacidade; sua permanência, remoção ou restrição a rotas deve ser
  decidida com evidência de performance (#31), não por antecipação.
- Lazy loading deve ser aplicado a módulos pesados ou pouco acionados; não atrasar
  conteúdo essencial visível no primeiro carregamento.

## Banco / backend e Etapa 2

A Etapa 1 não exige banco próprio hoje.

Não introduzir PostgreSQL, MongoDB, Supabase, Firebase, backend customizado, booking,
CRM ou autenticação por antecipação.

Se a Etapa 2 (“Cadife Smart Travel”) exigir reservas, CRM ou personalização, integrar por
adapters/fachadas próprias (idealmente server-only quando houver segredo ou API externa),
mantendo a UI e os contratos de conversão atuais. A decisão de sair do site estático ou
adicionar runtime de servidor deve ser tomada em issue/ADR própria.

## Configuração por dados

Destinos, cenas, CTAs e metadata devem preferir manifests/config tipados.

- Conteúdo oficial, destinos e dados institucionais ficam em `src/content`.
- Features não devem duplicar dados oficiais nem criar condicionais de destino espalhadas.
- Rótulos de interface podem permanecer locais à feature quando não representam dado oficial.

## Decisões arquiteturais

Se uma mudança:

- cria dependência de produção;
- muda pastas ou fronteiras entre features;
- introduz serviço externo;
- muda renderização;
- adiciona persistência;
- muda contrato de conteúdo;
- muda a arquitetura da Hero;

registrar decisão antes de transformá-la em padrão.

## Referências de apoio

- [Next.js — Project Structure](https://nextjs.org/docs/app/getting-started/project-structure)
- [Next.js — Server and Client Boundary](https://nextjs.org/docs/app/guides/server-and-client-boundary)
- [Next.js — Lazy Loading](https://nextjs.org/docs/app/guides/lazy-loading)
- [Feature-Sliced Design — Layers](https://feature-sliced.design/docs/reference/layers)
- [Feature-Sliced Design — Public API](https://feature-sliced.design/docs/reference/public-api)
- [MACH Alliance — easyJet holidays](https://machalliance.org/case-studies/easyjet-holidays)
- [web.dev — Web Vitals](https://web.dev/articles/vitals)

# ADR 0007 — Fronteiras de features e composição no App Router (Issue #29)

- **Status:** Accepted
- **Data:** 2026-12-23
- **Issue:** #29 (Consolidar arquitetura frontend e organização por features)

## Contexto

O projeto já estava separado em `app`, `content`, `core`, `features`, `shared` e `test`,
mas havia desvios de fronteira:

- `SiteChrome` ficava em `shared/layout` importando `features`;
- `marketing` e `destinations` importavam-se mutuamente na composição das páginas;
- `travel-experience` importava um hook de `visual-journey`;
- componentes e entradas de manifesto da POC 3D permaneciam sem uso.

A documentação de arquitetura também não refletia toda a estrutura atual.

## Decisão

Adotar uma organização pragmática por features sobre o App Router, sem migrar para uma
metodologia completa como Feature-Sliced Design nem adicionar dependências de lint
arquitetural:

1. `src/app` é a camada de rotas e composição da aplicação. `SiteChrome` e
   `LandingSections` vivem em pastas privadas `_components` dentro de `app`.
2. `src/content` é autocontido; `src/core` contém capacidades transversais (incluindo
   detecção de capacidade em `core/device`); `src/shared` é agnóstico e não importa
   `features` nem `app`.
3. Features só podem importar outras features conforme o grafo acíclico documentado em
   `docs/ai/ENGINEERING_ARCHITECTURE.md`:
   `destinations → marketing, reviews, travel-experience` e
   `marketing → reviews, travel-experience`.
4. `useGpuCapability` passa a ser um contrato transversal em `src/core/device`, evitando
   acoplamento entre a engine da Hero e a camada visual decorativa.
5. Código e entradas de manifesto sem uso produtivo são removidos; o histórico do Git
   preserva a POC.
6. As regras são verificadas por teste automatizado em
   `src/test/architecture-boundaries.test.ts`.

## Consequências

- Positivas: fronteiras explícitas, composição de página no lugar correto, remoção de
  ciclo entre features, menos superfície de Three.js/código morto e documentação
  alinhada ao código.
- Negativas/custos: mover arquivos exige atualização de imports e mocks de teste; qualquer
  nova dependência entre features exige alterar o mapa permitido e o teste de fronteiras.
- Fora de escopo: booking, CRM, banco, CMS, FSD completo, microfrontends e mudança de
  comportamento visual do `VisualJourney` global.

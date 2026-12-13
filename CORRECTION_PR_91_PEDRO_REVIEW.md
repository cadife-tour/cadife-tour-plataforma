# Correções pós-review da PR #91 (Pedro)

Estado inicial: branch `fix/issue-12-social-proof-trust` em `eeadb76`, PR #91 aberta, base `developer`.
Node v24.18.0, npm. Nada foi publicado (sem push).

## Matriz dos apontamentos

| ID    | Problema                                                | Causa raiz                                                      | Correção                                                                                                                | Arquivos                                                           |
| ----- | ------------------------------------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| CR-01 | ES: "Destinos **e** Itinerarios"                        | Conjunção portuguesa na string ES                               | "Destinos **y** Itinerarios Personalizados"                                                                             | `DestinationsSection.tsx`                                          |
| CR-02 | Skip link atrás do Header                               | Ambos `fixed z-50`; o Header vem depois no DOM e pinta por cima | `focus:z-[60]`                                                                                                          | `SkipToContent.tsx`                                                |
| CR-03 | Cadastur aceita datas inexistentes e ignora `validFrom` | `Date.parse` normaliza 30/02; só `validUntil` era usado         | `isCadasturValid(validFrom, validUntil, now)`: valida calendário real, intervalo e hoje em Brasília, limites inclusivos | `cadastur.ts`, `AboutAndTrustSection.tsx`, `docs/ABOUT_SECTION.md` |
| CR-04 | Link de destino sem texto                               | `destinationLabels[locale][scene]` sem fallback                 | `destinationLabel()`: idioma → PT → nome canônico; vazio/espaços contam como ausente; Rio mantém o nome da cidade       | `destinationPages.ts`, `DestinationLinks.tsx`                      |

## Testes

- Novo `src/test/pr91-review-fixes.test.tsx` (CR-01 e CR-04: ausente, vazio, só espaços, sem PT, Rio, slugs/ordem).
- `issue-12-cadastur-validity.test.tsx` reescrito para a matriz completa (início/fim inclusivos, 30/02, 31/04, 29/02 bissexto e não, mês 00/13, dia 00, ausentes, invertido, `now` inválido, mesmo dia, 30/01/2027 23:59:59 e 31/01/2027 00:00 em Brasília, borda UTC vs Brasília, card some antes do início).
- Os testes novos foram escritos antes das correções e falharam (23 falhas); passam depois.

## Quality Gates (após correções)

| Comando                | Resultado                                                                   |
| ---------------------- | --------------------------------------------------------------------------- |
| `npm run format:check` | exit 0                                                                      |
| `npm run lint`         | exit 0                                                                      |
| `npm run typecheck`    | exit 0 (um erro de `noUncheckedIndexedAccess` corrigido durante o trabalho) |
| `npm test`             | 40 arquivos, 447 testes passando (baseline: 39 / 431)                       |
| `npm run build`        | exit 0, 21 páginas estáticas                                                |

## Evidência do skip link (navegador real)

Chromium (Chrome for Testing 1255, Playwright core), `Tab` + `elementFromPoint` no centro do link focado:

| Viewport | z-50 (antes) | z-[60] (depois) | Enter           |
| -------- | ------------ | --------------- | --------------- |
| 390 px   | coberto      | no topo         | `#main-content` |
| 1440 px  | coberto      | no topo         | `#main-content` |

## Não validado (não declarar como testado)

- WebKit e Firefox: os binários em cache não correspondem à versão do Playwright; **não testados**.
- Viewports 320/768/1024/1920, reduced motion, contraste e capturas visuais de ES/Cadastur/links: **não executados**; a cobertura é por testes jsdom.
- Teste manual do menu mobile e do seletor de idiomas com o skip link: não feito. Os testes existentes (i18n, header) continuam passando.
- Prints do skip link ficaram fora do repositório (scratchpad da sessão).

## Limitações preservadas (fora do escopo)

- **CR-05**: o HTML estático ainda contém card e selo após o vencimento sem novo deploy ou JS (RF-019).
- **CR-06**: pequena latência de idioma nas avaliações dinâmicas (RF-002, RF-014).

## Riscos

- A assinatura de `isCadasturValid` mudou (único consumidor: `AboutAndTrustSection`).
- `z-[60]` fica acima de tudo o que usa `z-50`; qualquer overlay futuro acima de 60 poderia cobrir o skip link.

## Parecer

Os quatro apontamentos têm correção e teste. Pronta para nova rodada de review; sem aprovação do Pedro e sem merge.

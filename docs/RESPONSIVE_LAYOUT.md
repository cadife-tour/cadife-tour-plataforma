# Layout responsivo global (Issue #4)

## Estratégia

Layout fluido (Grid/Flex, `minmax()`, `clamp()`, rem) sobre os breakpoints padrão do Tailwind
(`sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536). Nenhum breakpoint novo foi criado:
1920/2560/3440/3840/5120 são larguras de **teste**, não de design.

## Tokens (`src/core/theme/layout.css`)

| Token                    | Valor                    | Consumidor                                                   |
| ------------------------ | ------------------------ | ------------------------------------------------------------ |
| `--layout-gutter`        | `clamp(1rem,3.2vw,4rem)` | Padding lateral do `Container` (16px em 320 → 64px em ~2000) |
| `--layout-wide-max`      | `100rem`                 | Variante `wide` do `Container`                               |
| `--layout-header-offset` | `5rem`                   | Folga superior do `TravelOverlay` para o Header flutuante    |

Decisão final: `--layout-content-max` (duplicava `max-w-7xl`) e `--layout-editorial-measure` (sem consumidor)
foram removidos. Não redefine tokens do Header (`--header-desktop-width`, presets `nav`/`navScrolled`, PR #83).

## Container

`<Container size="sm|md|lg|wide|full">` — API e significado de `sm|md|lg|full` inalterados; `wide` é novo
(grids/coleções visuais; usado em Destinos). Gutter único `px-[var(--layout-gutter)]`, sobrescrevível
por `className`. Full bleed = a superfície (`section`) ocupa 100% e o `Container` limita o conteúdo.

## Escala da raiz em telas amplas

`html { font-size: max(100%, min(0.52vw + 0.375rem, 1.48vh)) }` (mantida). Medido em build de produção:

| Viewport CSS | Fonte raiz | Header (alt.) |
| ------------ | ---------- | ------------- |
| ≤ 1920×1080  | 16px       | 80px          |
| 2560×1440    | 19,3px     | 101px         |
| 3840×1080    | 16px       | 96px          |
| 3840×2160    | 26,0px     | 149px         |
| 5120×2880    | 32,6px     | 196px         |

Alternativas avaliadas: (1) escala global atual — escolhida: uma única regra, tudo em rem (Header, containers,
tipografia) cresce de forma proporcional e o piso de 100% respeita a preferência do usuário; (2) teto absoluto
em px — descartada: reduziria a preferência de fonte do usuário e deixaria 5K com conteúdo minúsculo;
(3) escala localizada por componente — descartada: muitas regras por componente para o mesmo resultado.
Viewport CSS ≠ resolução física ≠ DPR: monitores 4K reais costumam rodar com 150–200% de escala (≈1920–2560 CSS px).

## Baixa altura (landscape)

`TravelOverlay`: o `min-h-[460px]` virou `min(28.75rem, 100svh - 9rem)`; o overlay reserva
`--layout-header-offset` no topo, usa `justify-content: safe center` e, com `max-height: 32rem`, comprime
espaçamentos e reserva espaço aos controles inferiores; com `max-height: 26rem` oculta selo e dica de scroll
e reduz o headline (`!text-3xl`, necessário por causa da ordem de `sm:`/`lg:`). Headline, descrição e CTAs permanecem.
`HomePageSwitcher` respeita safe areas; em `max-height: 32rem` mostra apenas o link da outra página, no canto
inferior direito, mantendo alvo de 44px (a versão de 36px foi descartada). Isso corrigiu a sobreposição com o
CTA em `/home-2` (667×375) e com o pager em `/` (568×320).

## Overflow

`body { overflow-x: hidden }` foi mantido (sticky/ScrollTrigger/efeitos). A auditoria mede bounding boxes,
não só `scrollWidth`. Canvases do Liquid Glass fora da viewport são decorativos e recortados.

## Mídia (`object-fit`)

Auditadas: Hero (`ContinuousJourneyHero`, `TravelExperience`, `TravelVideoScrubber`) e ContactSection usam
`object-cover` (superfícies imersivas); Header usa logo `object-contain`; Footer usa selo `object-contain`;
selo Cadastur usa `h-auto w-full` (proporção intrínseca, sem corte); cards de Destinos usam `aspect-video` +
`object-cover`. Todos já estavam adequados e foram mantidos. Único ajuste: `sizes` das imagens de Destinos, alinhado
ao grid fluido (`100vw` / `50vw` / `25vw`). Nenhum asset foi alterado.

## Alturas, sticky e fullscreen

Seções imersivas usam `svh` com `md:h-screen`; o `body` ganhou `min-height: 100dvh` (após o `100vh`). Pinning/ScrollTrigger e
sticky da Hero não foram alterados. Seções editoriais crescem com o conteúdo.

## Validação executada

- `format:check`, `lint`, `typecheck`, `build` aprovados; `vitest`: 31 arquivos / 290 testes.
- Build de produção (`next start`), Chromium, PT: 5 rotas (`/`, `/home-2`, `/design-system`, `/destinos/chile`,
  `/preferencias-de-cookies`) × 20 viewports (280×653 a 5120×2880): sem overflow horizontal por bounding box, sem erros de console.
- WebKit (emulado): `/` e `/home-2` × 20 viewports, sem overflow.
- Colisão do switcher medida em 568×320, 667×375, 844×390, 320×568 e 1280×720 (corrigida, ver acima).
- Simulação descartável #84 + #82: único conflito é o `.gitignore`; lint, typecheck, 333 testes e build aprovados.

## Não executado

Zoom real de 200%/400%, Firefox, EN/ES na auditoria de viewport, `prefers-reduced-motion`, fallback sem WebGL e sem JS,
LCP/CLS comparativos e screenshots antes/depois versionados. WebKit emulado não equivale ao Safari físico.

## Limitações

Emulação ≠ dispositivo físico; WebKit ≠ Safari real. Mídia/vídeos não foram recodificados.

# Layout responsivo global (Issue #4)

## Estratégia

Layout fluido (Grid/Flex, `minmax()`, `clamp()`, rem) sobre os breakpoints padrão do Tailwind
(`sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536). Nenhum breakpoint novo foi criado:
1920/2560/3440/3840/5120 são larguras de **teste**, não de design.

## Tokens (`src/core/theme/layout.css`)

| Token                        | Valor                    | Uso                                                          |
| ---------------------------- | ------------------------ | ------------------------------------------------------------ |
| `--layout-gutter`            | `clamp(1rem,3.2vw,4rem)` | Padding lateral do `Container` (16px em 320 → 64px em ~2000) |
| `--layout-content-max`       | `80rem`                  | Largura standard (= `max-w-7xl`)                             |
| `--layout-wide-max`          | `100rem`                 | Variante `wide`                                              |
| `--layout-editorial-measure` | `68ch`                   | Medida de texto corrido                                      |
| `--layout-header-offset`     | `5rem`                   | Folga no topo para o Header flutuante em cenas full bleed    |

Não redefine tokens do Header (`--header-desktop-width`, presets `nav`/`navScrolled`, PR #83).

## Container

`<Container size="sm|md|lg|wide|full">` — API e significado de `sm|md|lg|full` inalterados; `wide` é novo
(grids/coleções visuais; usado em Destinos). Gutter único `px-[var(--layout-gutter)]`, sobrescrevível
por `className`. Full bleed = a superfície (`section`) ocupa 100% e o `Container` limita o conteúdo.

## Escala da raiz em telas amplas

`html { font-size: max(100%, min(0.52vw + 0.375rem, 1.48vh)) }`: 100% até ~1920px e em telas baixas
(ex.: 3840×1080); cresce limitado também pela altura (3840×2160 ≈ 26px; 5120×2880 ≈ 32px).
Tudo em rem (inclusive Header e containers) acompanha de forma proporcional. Respeita preferência do
usuário (piso de 100%).

## Baixa altura (landscape)

`TravelOverlay`: o `min-h-[460px]` virou `min(28.75rem, 100svh - 9rem)`; o overlay reserva
`--layout-header-offset` no topo, usa `justify-content: safe center` e, com `max-height: 32rem`, comprime
espaçamentos e reserva espaço aos controles inferiores; com `max-height: 26rem` oculta selo e dica de scroll
e reduz o headline (`!text-3xl`, necessário por causa da ordem de `sm:`/`lg:`). Headline, descrição e CTAs permanecem.
`HomePageSwitcher` respeita safe areas e fica compacto em baixa altura.

## Overflow

`body { overflow-x: hidden }` foi mantido (sticky/ScrollTrigger/efeitos). A auditoria mede bounding boxes,
não só `scrollWidth`. Canvases do Liquid Glass fora da viewport são decorativos e recortados.

## Limitações

Emulação ≠ dispositivo físico; WebKit ≠ Safari real. Mídia/vídeos não foram recodificados.

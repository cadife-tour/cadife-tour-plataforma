# Design System — CADIFE Tour

## Objetivo

Fonte pública dos padrões visuais reutilizáveis da landing page. Os valores vivem
em `src/core/theme/tokens.css`, são expostos pelo `tailwind.config.ts` e
demonstrados em `/design-system`. O material interno de marca em
`docs/ai/DESIGN_SYSTEM.md` complementa esta referência, mas não é versionado.

## Tipografia

| Papel                                       | Fonte        | Pesos carregados | Token            |
| ------------------------------------------- | ------------ | ---------------- | ---------------- |
| Títulos, display, navegação e ênfase de CTA | Bai Jamjuree | 500, 600, 700    | `--font-heading` |
| Corpo de texto e leitura contínua           | Roboto       | 400, 500, 700    | `--font-sans`    |

- `h1`–`h6` recebem `--font-heading` globalmente em `globals.css`.
- Botões e CTAs usam `font-heading font-semibold`.
- Não carregar pesos fora dos listados; o fallback é `sans-serif`.

### Estilos de texto

| Estilo   | Combinação                                                                                 |
| -------- | ------------------------------------------------------------------------------------------ |
| Display  | `font-heading text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.05] tracking-tight`    |
| Headline | `font-heading text-2xl sm:text-3xl font-bold tracking-tight`                               |
| Body     | `text-base leading-relaxed text-foreground-muted`                                          |
| Caption  | `text-xs font-medium uppercase tracking-wider text-foreground-subtle`                      |
| CTA      | `Button`/`WhatsAppCta` `md`/`lg` com mínimo de 44 px; `sm` (36 px) só em espaços compactos |

## Cores

| Token                                    | Uso                                    |
| ---------------------------------------- | -------------------------------------- |
| `--color-bg`                             | Fundo global grafite                   |
| `--color-surface` / `elevated` / `muted` | Cards, hover e superfícies secundárias |
| `--color-text` / `muted` / `subtle`      | Texto principal, secundário e apoio    |
| `--color-brand-primary`                  | Vermelho oficial de CTA                |
| `--color-brand-secondary`                | Hover do CTA                           |
| `--color-brand-accent`                   | Destaques, ícones e bordas             |
| `--color-brand-accent-text`              | Texto/eyebrow em vermelho com AA       |
| `--color-brand-dark`                     | Grafite da marca                       |
| `--color-brand-gold`                     | Acento quente                          |
| `--color-border` / `hover`               | Bordas e divisórias                    |
| `--color-focus`                          | Anel de foco                           |
| `--color-success` / `warning` / `error`  | Estados funcionais                     |

Contraste: `text-subtle` foi ajustado para `#948e8a` e passa em AA (≥ 4,5:1)
sobre `bg`, `surface`, `elevated` e `muted`. Para texto vermelho, usar
`brand-accent-text` (`#ff5c5f`), que passa em AA nas quatro superfícies. O
`brand-accent` original fica em ~4,46:1 sobre `bg` e abaixo de AA em superfícies
elevadas; ele deve ser reservado a bordas, ícones grandes e fundos, não a texto
normal de 12–14 px.

## Layout, raios e superfícies

- `Container`: `sm`, `md`, `lg` e `wide`; gutter fluido `--layout-gutter`.
- Raios: `sm` 6 px, `md` 8 px, `lg` 12 px, `xl` 16 px, `full`. O
  `tailwind.config.ts` mapeia `rounded-xl` para `--radius-xl`, mantendo tokens e
  utilitários alinhados.
- Botões: raio 8 px; `md`/`lg` com altura mínima de 44 px e `sm` com 36 px.
- Sombras: `--shadow-sm|md|lg|xl`; evitar sombras pesadas.
- Superfícies: usar `bg-surface`, `surface-elevated` e `surface-muted` em vez
  de cores avulsas.

## Estados

- Hover: 160–220 ms, mudança sutil de luminância; sem deslocamento grande.
- Foco: `:focus-visible` usa `--color-focus` (#f0282b), 2 px e offset 3 px no
  padrão global. Botões seguem `outline-focus`; superfícies de vidro do Header
  usam contorno branco para manter contraste sobre o vídeo. Variantes são
  intencionais e documentadas.
- Disabled: opacidade 50% e `pointer-events: none`; o cursor não é alterado
  porque o elemento deixa de receber eventos de ponteiro.
- Reduced motion: transições e animações não essenciais são neutralizadas em
  `tokens.css`.

## Regras

1. Não usar hex avulso em componentes; consumir tokens ou utilitários do tema.
2. Não trocar as fontes oficiais por system fonts.
3. Não criar novo raio, sombra ou cor de marca sem atualizar este documento.
4. Toda nova seção deve reutilizar `Container`, tipografia e estados acima.
5. O catálogo `/design-system` é a referência visual executável.

## Limitações

- A troca para Bai Jamjuree altera métricas de títulos; a validação visual em
  todos os breakpoints ainda é manual.
- `brand-accent` em 12 px permanece no limite de AA; para texto, usar
  `brand-accent-text`.
- Não houve auditoria com leitor de tela nem medição de Core Web Vitals.

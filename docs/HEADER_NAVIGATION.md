# Header & Navigation (Issue #2)

Implementação: `src/features/marketing/Header/Header.tsx` + `src/shared/ui/LanguageSelector/LanguageSelector.tsx`.
Base: PR #71. Este documento registra o refinamento (responsividade, a11y, progressive enhancement).

## Arquitetura

- Header fixo no `RootLayout`, superfície `LiquidGlassSurface` (WebGL com fallback CSS).
- Grid `1fr auto 1fr` a partir de `lg` (1024px): logo à esquerda, nav centralizada (padding lateral simétrico, centro exato), idioma + CTA à direita.
- Largura desktop: `--header-desktop-width: 96%` (tokens.css) aplicada só à superfície do Header, sem `max-w`. A ocupação medida é 96,0% de 1024 a 5120px. Abaixo de `lg` nada mudou. Os containers das seções seguem com o limite próprio.
- Dimensões internas crescem de forma limitada com `clamp()`: altura 64→80px, logo 36→48px, texto da nav 14→18px, gap entre itens.
- Abaixo de `lg`: idioma + botão de menu; painel móvel (disclosure **não modal**, sem `aria-modal`) com scroll interno (`max-h` em `dvh`) e `safe-area-inset-bottom`.
- Único breakpoint: `lg`. Varredura de 320 a 1700px (passo 8px, PT/EN/ES) mais pontos de transição não encontrou colisão nem overflow, então nenhum breakpoint novo foi criado.

## Comportamentos

- **Sem JavaScript**: nav desktop é CSS puro; em telas pequenas, um `<noscript>` renderiza links + `WhatsAppCta` e esconde o botão de menu (antes o painel só existia após abrir via JS).
- **Âncoras**: `/#destinos`, `/#depoimentos`, `/#contato`, `/#agencia`; links nativos; destinos têm `scroll-mt-24`.
- **Estado ativo**: `IntersectionObserver` refeito a cada rota; seção aninhada (depoimentos dentro de agência) prioriza a menor; sem IO usa `location.hash`.
- **Menu**: Escape, clique em link/CTA, mudança de rota e retorno ao desktop fecham; scroll lock restaura o `overflow` anterior.
- **Idioma**: padrão listbox completo (foco na opção selecionada, setas, Home/End, Tab fecha, Enter/Space seleciona). Escape (fase de captura) fecha só o dropdown, não o menu. Dropdown fecha se a instância ficar oculta num resize. Rótulos acessíveis em PT/EN/ES. Evento `language_change` preservado.
- **Reduced motion**: classes `motion-reduce:*` nas transições do header, logo e seletor.
- Alvos de toque: botão de menu e seletor de idioma 44px; links da nav desktop e CTA 36px (acima do mínimo AA de 24px do WCAG 2.2, abaixo da meta de conforto de 44px).

## Superfície de navegação (Liquid Glass)

Causa da "borrão": o preset `bar` (tint 0,42, sem desfoque do fundo) deixava texto e vídeo passarem nítidos atrás da logo. Em WebGL o `tint` não é a opacidade CSS, então o ajuste foi feito nos parâmetros do renderer e no fallback CSS, nunca com `opacity` no pai (que apagaria logo e textos).

|                    | developer anterior        | PR #77                          | final                                             |
| ------------------ | ------------------------- | ------------------------------- | ------------------------------------------------- |
| Preset topo        | `bar` tint 0,42, sem blur | `bar`                           | `nav` tint 0,62, frost 0,08, blur 8               |
| Preset scroll      | igual                     | `barScrolled` tint 0,5, blur 12 | `navScrolled` tint 0,78, frost 0,12, blur 16      |
| Fallback CSS       | grafite 0,55              | grafite 0,60                    | grafite 0,70 (topo) / 0,82 (scroll), blur 20/28px |
| Camada de proteção | não                       | gradiente no scroll             | gradiente no scroll (`--nav-scrim-height`)        |
| Atualização        | recria o renderer         | `update()`                      | `update()`                                        |

Reaproveitado da PR #77 (caetanopieralisi), adaptado e sem merge/cherry-pick: opção `blur` (`material.backdropBlur`), `update()` sem recriar a instância WebGL e o gradiente atrás da pílula. Fontes e cores globais da #77 **não** foram trazidas.

Tokens: `--glass-tint-nav`, `--glass-tint-nav-scrolled`, `--glass-blur-nav`, `--glass-blur-nav-scrolled`, `--nav-scrim-height`, `--header-desktop-width`. Classe `.liquid-glass-nav` (`data-elevated="true"` no scroll). Os demais consumidores (`bar`, `menu`, seletor de idioma, CTA glass) seguem inalterados. Reuso: `look={glassPresets.nav}` + `className="liquid-glass-nav"`; o catálogo `/design-system` mostra o preset.

Performance: o canvas do renderer acompanha o tamanho da superfície (até ~4900 CSS px de largura em 5120px) e a biblioteca limita o DPR a 2. Não foram medidos FPS, GPU nem memória; em Chromium headless (SwiftShader) o WebGL ativou e ficou estável nas viewports testadas. Perda de contexto e limites de textura em GPUs reais não foram testados; sem WebGL2 ou em falha o fallback CSS assume.

## Como reproduzir a validação

`npm run test`; `npm run dev` e abrir `/` redimensionando entre 280 e 5120px; desligar JS no DevTools para ver o fallback; emular `prefers-reduced-motion`.
A varredura de geometria foi feita com Playwright (Chromium headless, script local, não versionado).

## Limitações conhecidas

- Validado só em Chromium headless. Firefox, WebKit/Safari real, dispositivos físicos, zoom real (200–400%), DPR e leitores de tela **não foram testados**.
- Contraste sobre os frames reais da Hero não foi medido.
- Dobráveis: apenas viewport simulado.

## Idioma inicial e persistência (RF-002, antecipado na #12)

Fonte única: `LocaleProvider` (`src/core/i18n/LocaleContext.tsx`). Ordem de prioridade:

1. escolha manual salva em `localStorage` (`cadife_locale`), se for `pt`, `en` ou `es`;
2. primeira preferência suportada de `navigator.languages` (`es-AR` → `es`);
3. `navigator.language`, se a lista estiver vazia;
4. português.

- Só a escolha feita no seletor é gravada, inclusive ao confirmar o idioma já ativo. A detecção
  não é gravada e não dispara `language_change`.
- Storage bloqueado: a detecção funciona e a escolha vale até o fim da visita.
- O HTML do servidor continua em português (páginas estáticas, sem rotas por idioma). A troca
  acontece após a hidratação; o bloco dinâmico de avaliações pode trocar até ~1,5 s depois.
- Fora desta etapa: rotas por idioma, `hreflang`, metadados traduzidos (título da aba, descrição,
  Open Graph), página 404 e rotas internas de demonstração.
- Todo texto público deve vir do idioma ativo, inclusive rótulos acessíveis. O teste
  `issue-12-global-i18n` verifica a página inteira.
- A barra do Header tem `z-10` para o menu de idiomas abrir sobre o painel móvel.

# Header & Navigation (Issue #2)

Implementação: `src/features/marketing/Header/Header.tsx` + `src/shared/ui/LanguageSelector/LanguageSelector.tsx`.
Base: PR #71. Este documento registra o refinamento (responsividade, a11y, progressive enhancement).

## Arquitetura

- Header fixo no `RootLayout`, superfície `LiquidGlassSurface` (WebGL com fallback CSS).
- Grid `1fr auto 1fr` a partir de `lg` (1024px): logo à esquerda, nav centralizada, idioma + CTA à direita. Largura máxima `max-w-7xl` (1280px) em qualquer monitor, inclusive ultrawide/4K.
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

## Como reproduzir a validação

`npm run test`; `npm run dev` e abrir `/` redimensionando entre 280 e 5120px; desligar JS no DevTools para ver o fallback; emular `prefers-reduced-motion`.
A varredura de geometria foi feita com Playwright (Chromium headless, script local, não versionado).

## Limitações conhecidas

- Validado só em Chromium headless. Firefox, WebKit/Safari real, dispositivos físicos, zoom real (200–400%), DPR e leitores de tela **não foram testados**.
- Contraste sobre os frames reais da Hero não foi medido.
- Dobráveis: apenas viewport simulado.

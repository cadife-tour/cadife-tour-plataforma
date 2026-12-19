# Cards de diferenciais (Issue #37)

Componente: `src/features/marketing/AboutAndTrustSection/DifferentialCards.tsx`,
renderizado dentro de `AboutAndTrustSection` (`#agencia`).

## Conteúdo

Os três cards seguem a copy aprovada na issue:

1. `Escuta antes do roteiro` — sua viagem começa pelo que você deseja sentir, não por uma lista pronta.
2. `Presença de verdade` — atendimento próximo antes, durante e depois de embarcar.
3. `Detalhes sob controle` — roteiro, reservas e orientações organizados com clareza.

PT/EN/ES ficam em `agencyValues` (`src/content/data.ts`).

## Uso nas landings de destino

O componente aceita `locale` explícito e `compact`. As landings de destino usam
`<DifferentialCards locale={locale} compact />`: o modo compacto não ativa o
palco sticky, dispensa `data-enhanced` e mantém a lista estática em grade
(`grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr))`), sem
os 260vh de rolagem da home. A home continua usando o componente sem props, com
o comportamento e a validação da #37 preservados.

## Progressive enhancement

A lista nasce **estática** em SSR, com `ul`/`li` e um card abaixo do outro. O
palco sticky só é ativado quando o JavaScript:

1. monta o componente;
2. confirma `(min-width: 1024px)`;
3. confirma `(min-height: 40rem)` (640 px);
4. confirma `prefers-reduced-motion: no-preference`.

Nesse momento o track recebe `data-enhanced="true"`. O CSS do palco é escopado
em `.track[data-enhanced="true"]`, então falha de hidratação, JavaScript
desabilitado ou viewport baixa mantêm a leitura completa no fluxo normal. Ao
sair do breakpoint, o atributo é removido e os `--offset`/`--stack` são limpos.

## Interação no desktop

- O track tem `100svh + (cards - 1) * 70vh + 20vh`; cada transição recebe ~70vh
  de scroll e há 20vh de pausa com o último card centralizado antes da saída.
- O palco começa em `top: var(--layout-header-offset, 5rem)` para não ficar sob
  o Header.
- Quando um card já foi empilhado, ele sobe `4.5rem` por nível e deixa visível o
  topo (número e linha vermelha); o card ativo cobre o restante.
- O JS apenas calcula o progresso e atualiza `--offset`/`--stack`. Não há GSAP,
  ScrollTrigger, pin com bloqueio de scroll ou sequestro de rolagem; o documento
  rola normalmente e o progresso é limitado entre 0 e 1.
- `resize` e `change` do media query recalculam o modo e a geometria; o scroll
  reverso usa a mesma fórmula, sem estado acumulado.

## Motion e acessibilidade

- Tablet, mobile, altura abaixo de 40rem e `prefers-reduced-motion: reduce` usam
  a lista estática; nenhum conteúdo depende de animação.
- Lista semântica (`ul`/`li`) com `aria-label` localizado.
- Cada card tem `h3` próprio; os números são decorativos (`aria-hidden`).
- Não há link/botão dentro dos cards, então não existe alvo interativo aninhado.
- A ordem do DOM é 1 → 2 → 3 e coincide com a leitura visual.
- Contraste usa `bg-surface` opaco e `text-foreground`/`text-foreground-muted`.
- O empilhamento é uma interação específica da #37; segue os tokens de motion da
  #35 (transform, sem loop, com fallback e reduced motion).

## Validação

Automatizada (`src/test/issue-37-differentials.test.tsx`):

- copy aprovada e traduções PT/EN/ES;
- semântica de lista, headings e ausência de elementos interativos;
- lista estática por padrão, sem `data-enhanced`;
- ativação do palco somente com o media query completo;
- remoção do palco e limpeza dos offsets na mudança de viewport;
- contrato do CSS (media query, seletor `data-enhanced`, alturas e transforms);
- modo compacto das landings: `data-compact="true"` sem ativar `data-enhanced`
  mesmo com o media query correspondente (`destination-trust-50`).

Manual (Chromium headless, registrada na PR):

- 1440×900 e 1024×768: palco sticky, 70vh por transição, 20vh de hold.
- 768×1024 e 1440×900 com reduced motion: lista estática.
- 1024×640: tops 119/191/263 no fim do stack, com 72 px de cada card anterior.
- 1356×639: abaixo de `min-height: 40rem`, lista estática com o palco desligado.
- Sem overflow horizontal.

## Limitações

- Não houve validação em dispositivo físico, WebKit, Firefox ou leitor de tela.
- A matriz completa da #84 (280 px a 5K) não foi repetida para esta interação.
- A geometria não tem teste automatizado de posição final; a cobertura atual
  verifica o contrato do CSS e a troca de modo.
- O percurso de 260vh para três cards é uma decisão editorial; pode ser reduzido
  se a leitura em campo indicar navegação longa.

## Atualização (#12)

A seção ganhou o sobretítulo `Cuidado em cada etapa` acima do título. Copy dos cards e interação
da PR #87 não mudaram. A interação foi revalidada em Chromium e WebKit, de 280×653 a 5120×2880.
Firefox, dispositivo físico e leitor de tela seguem pendentes.

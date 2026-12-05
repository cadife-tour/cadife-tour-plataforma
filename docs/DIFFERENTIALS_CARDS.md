# Cards de diferenciais (Issue #37)

Componente: `src/features/marketing/AboutAndTrustSection/DifferentialCards.tsx`, renderizado dentro de
`AboutAndTrustSection` (`#agencia`).

## Conteúdo

Os três cards seguem a copy aprovada na issue:

1. `Escuta antes do roteiro` — sua viagem começa pelo que você deseja sentir, não por uma lista pronta.
2. `Presença de verdade` — atendimento próximo antes, durante e depois de embarcar.
3. `Detalhes sob controle` — roteiro, reservas e orientações organizados com clareza.

PT/EN/ES ficam em `agencyValues` (`src/content/data.ts`).

## Interação

- No desktop (`lg`, 1024px+) e sem `prefers-reduced-motion: reduce`, um palco sticky mantém o card
  atual centralizado enquanto o próximo sobe por cima.
- O track tem `100svh + (cards - 1) * 70vh + 20vh`; cada transição recebe ~70vh de scroll e há
  20vh de pausa com o último card centralizado antes da saída, sem criar vãos vazios entre os cards.
  O próximo card começa logo abaixo do atual.
- Quando um card já foi empilhado, ele sobe `4.5rem` por nível e deixa visível o topo (número e linha
  vermelha); o card ativo cobre o restante. Assim os cards anteriores não desaparecem por completo.
- O JS apenas calcula o progresso e atualiza `--offset` nos cards. Não há GSAP, ScrollTrigger, pin
  com bloqueio de scroll ou sequestro de rolagem; o documento rola normalmente.
- Em tablet/mobile e com movimento reduzido, o componente cai no fluxo normal, um card abaixo do
  outro, sem palco sticky.

## Acessibilidade

- Lista semântica (`ul`/`li`) com `aria-label` localizado.
- Cada card tem `h3` próprio; os números são decorativos (`aria-hidden`).
- Não há link/botão dentro dos cards, então não existe alvo interativo aninhado.
- Contraste usa `bg-surface` opaco e `text-foreground`/`text-foreground-muted`.

## Validação

- `npm run lint`
- `npm run typecheck`
- `npm test` (inclui `src/test/issue-37-differentials.test.tsx`)
- `npm run build`

Limitação: a validação visual por navegador/dispositivo físico não foi executada nesta entrega.

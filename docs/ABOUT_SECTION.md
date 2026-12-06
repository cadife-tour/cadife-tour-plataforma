# Sobre Nós — seção institucional (Issue #39)

## Objetivo

Apresentar a CADIFE Tour de forma autêntica e sintética dentro da âncora
`#agencia`: origem, história, nome, missão, visão, valores, diferenciais e forma
de trabalhar, em PT/EN/ES.

## Estrutura

- `src/content/aboutInstitutional.ts` — copy localizada, separada da camada visual.
- `InstitutionalIdentity.tsx` — introdução, história, linha do tempo, origem do
  nome, missão e visão.
- `InstitutionalValues.tsx` — valores institucionais.
- `WorkingModel.tsx` — atendimento B2C/B2B e independência multibandeiras.
- `AboutAndTrustSection.tsx` — composição da seção, diferenciais, depoimentos e
  card CADIFE Tour Oficial/Cadastur.

A seção permanece em `#agencia`; `#depoimentos` continua aninhada e o Header
segue priorizando a subseção menor.

## Conteúdo e status de validação

| Bloco                              | Origem                                               | Status                                            |
| ---------------------------------- | ---------------------------------------------------- | ------------------------------------------------- |
| Trajetória iniciada em 2012        | documento institucional do proprietário (06/12/2026) | Validado como fato                                |
| Fundação da agência em 2020        | `institutionalInfo.foundedYear` + documento          | Validado como fato                                |
| Origem do nome CA + DI + FE + Tour | documento institucional                              | Validado como fato; redação sujeita a homologação |
| B2C, B2B e modelo multibandeiras   | documento institucional                              | Validado como fato; redação sujeita a homologação |
| História (redação)                 | síntese do documento                                 | Revisão editorial recomendada                     |
| Missão e visão                     | proposta baseada no documento                        | **Pendente de homologação**                       |
| Valores institucionais             | proposta baseada no documento                        | **Pendente de homologação**                       |
| Diferenciais comerciais            | copy aprovada da Issue #37                           | Preservados na PR #87                             |

Regras aplicadas:

- A atuação profissional desde 2012 não é apresentada como fundação da agência.
- A fundação da agência permanece em 2020.
- Nenhum hotel, companhia aérea, operadora ou parceiro é nomeado.
- Missão, visão e valores ampliados são propostas até homologação.
- O texto não promete concessão de visto nem resultados comerciais absolutos.
- "Centenas de viajantes" não foi usado para evitar afirmação sem número validado.

## Composição editorial

1. **Introdução** — slogan, fundação em 2020 e trajetória desde 2012.
2. **Nossa história** — parágrafo + linha do tempo compacta:
   `2012` → formação e estágios → cruzeiros e hotelaria → `2020` → hoje.
3. **Origem do nome** — composição tipográfica `CA + DI + FE + Tour`, sem tocar
   no logotipo oficial; a composição visual fica `aria-hidden` e a leitura
   acessível é fornecida em texto alternativo.
4. **Missão e visão** — dois blocos editoriais.
5. **Nossos valores** — 7 valores institucionais em lista, separados dos
   diferenciais comerciais.
6. **Por que planejar sua viagem?** — introdução + `DifferentialCards` da #87.
7. **Como trabalhamos** — B2C, B2B e independência multibandeiras.
8. **Depoimentos** — Google Reviews preservado.
9. **Conformidade** — card CADIFE Tour Oficial/Cadastur preservado.

## Motion e acessibilidade

- Apenas `Reveal` existente; nenhuma animação nova, parallax ou scroll vinculado.
- `h2` institucional nomeia a seção; `h3` para história, missão, visão, valores,
  B2C/B2B, independência e depoimentos; `h4` na linha do tempo e no card Cadastur.
- Linha do tempo e valores usam `ol`/`ul` com `aria-label`.
- A composição CA/DI/FE/Tour é decorativa para tecnologias assistivas; o texto
  equivalente é renderizado em `sr-only`.
- Eyebrow institucional usa `brand-gold` para contraste AA; a #32/#89 introduz
  `brand-accent-text` para padronizar texto vermelho no restante do site.
- Conteúdo funciona sem JavaScript; o reveal inicia visível em SSR.
- Nenhum link/botão novo dentro dos cards.

## Testes

`src/test/issue-39-about-institutional.test.tsx` cobre:

- âncora única e `aria-labelledby`;
- história com 2012 e 2020;
- linha do tempo com 4 marcos;
- origem do nome CA + DI + FE + Tour e síntese;
- 7 valores institucionais separados dos 3 diferenciais;
- B2C, B2B e independência;
- missão, visão, depoimentos e card CADIFE Tour Oficial;
- versões EN/ES de história, missão, visão, valores e forma de trabalhar.

## Limitações

- Missão, visão e valores aguardam homologação institucional.
- A redação da história e da origem do nome foi sintetizada a partir do documento
  e também deve ser revisada pelo proprietário.
- A PR está empilhada sobre a #87; o merge da #87 deve acontecer primeiro.
- Validação visual em dispositivo físico, WebKit, Firefox e leitor de tela
  permanece pendente.
- A matriz completa da #84 não foi repetida.
- A discussão sobre subdomínios/SPA é uma decisão de produto; o módulo de
  conteúdo é reutilizável se a seção for movida no futuro.

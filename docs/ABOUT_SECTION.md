# Sobre Nós — seção institucional (Issue #39)

## Objetivo

Apresentar a CADIFE Tour dentro da âncora `#agencia` com a redação do documento
institucional v1.0 enviado pelo proprietário, sem síntese editorial: origem,
história, nome, missão, visão, valores, diferenciais e forma de trabalhar, em
PT/EN/ES.

## Fonte

- `docs/INSTITUTIONAL_IDENTITY.txt` — documento institucional v1.0 ("VERSÃO 1.0
  — PROPOSTA", 06/12/2026) arquivado de forma integral, sem edição de texto. É a
  fonte única para site, traduções e materiais institucionais.
- O arquivo preserva a redação original recebida; a versão é a mesma usada em
  `src/content/aboutInstitutional.ts`.
- SHA-256 do texto original: `08bd334f3f78da53abb2f9511bdc596e7a2390fc1ff01cd4c6276b18858e676f`.

## Estrutura

- `src/content/aboutInstitutional.ts` — copy localizada, separada da camada visual.
- `InstitutionalPresentation.tsx` — apresentação institucional reutilizável
  (eyebrow, título e introdução completa aprovada).
- `InstitutionalIdentity.tsx` — usa a apresentação + história, linha do tempo,
  origem do nome, missão e visão.
- `InstitutionalValues.tsx` — valores institucionais.
- `WorkingModel.tsx` — atendimento B2C/B2B e independência multibandeiras.
- `CadasturOfficialCard.tsx` — card CADIFE Tour Oficial, dados validados e selo
  Cadastur, reutilizado na home e nas landings de destino.
- `AboutAndTrustSection.tsx` — composição completa da home: apresentação,
  história, valores, diferenciais, modelo de trabalho, depoimentos e card
  CADIFE Tour Oficial/Cadastur.

A seção permanece em `#agencia`; `#depoimentos` continua aninhada e o Header
segue priorizando a subseção menor.

## Uso nas landings de destino

As landings `/destinos/<slug>` (PT/EN/ES) renderizam a mesma seção completa
`AboutAndTrustSection` da home, apenas com `locale` explícito da rota e o
`GoogleReviewsSlot` recebendo esse mesmo locale. Isso inclui apresentação,
história, linha do tempo, origem do nome, missão, visão, valores, diferenciais
com o palco sticky da home, modelo de trabalho, avaliações e card Cadastur, sem
uma composição compacta paralela. Alterações em qualquer subcomponente
(`InstitutionalPresentation`, `InstitutionalIdentity`, `InstitutionalValues`,
`WorkingModel`, `DifferentialCards`, `CadasturOfficialCard`) propagam para a
home e para as landings. O idioma da rota é autoridade; a preferência salva no
navegador não troca o conteúdo do bloco.

## Conteúdo e status de validação

| Bloco                              | Origem                                      | Status                         |
| ---------------------------------- | ------------------------------------------- | ------------------------------ |
| Trajetória iniciada em 2012        | documento institucional v1.0 (06/12/2026)   | Redação integral aplicada      |
| Fundação da agência em 2020        | `institutionalInfo.foundedYear` + documento | Redação integral aplicada      |
| Origem do nome CA + DI + FE + Tour | documento institucional v1.0                | Redação integral aplicada      |
| B2C, B2B e modelo multibandeiras   | documento institucional v1.0                | Redação integral aplicada      |
| História (redação)                 | documento institucional v1.0                | Redação integral aplicada      |
| Missão e visão                     | documento v1.0 + revisão de 07/12/2026      | Redação oficial definida       |
| Valores institucionais             | documento institucional v1.0                | Títulos e descrições integrais |
| Diferenciais comerciais            | copy aprovada da Issue #37                  | Preservados na PR #87          |

Regras aplicadas:

- A atuação profissional desde 2012 não é apresentada como fundação da agência.
- A fundação da agência permanece em 2020.
- Nenhum hotel, companhia aérea, operadora ou parceiro é nomeado; as duas
  companhias de cruzeiro permanecem sem identificação, como no documento.
- Missão, visão e valores seguem a redação do documento, sem ajuste editorial.
- "Centenas de viajantes" foi mantido conforme o documento, que registra que o
  número é oriundo do texto institucional fornecido.
- O texto não promete concessão de visto nem resultados comerciais absolutos: o
  apoio de parceiros jurídicos é apresentado como possibilidade, conforme cada
  situação.

## Composição editorial

1. **Introdução** — slogan oficial, apresentação, fundação em 2020, trajetória
   desde 2012, atuação nacional/internacional/receptivo/emissivo/corporativo e
   essência do atendimento.
2. **Nossa história** — três parágrafos do documento + linha do tempo compacta:
   `2012` → formação e estágios → cruzeiros e hotelaria → `2020` → hoje.
3. **Origem do nome** — texto de abertura, composição tipográfica
   `CA + DI + FE + Tour`, sem tocar no logotipo oficial. A composição visual fica
   `aria-hidden` e a leitura acessível é fornecida em texto alternativo. Em EN/ES
   a letra CA mantém a palavra "Casal" com a tradução entre parênteses.
4. **Missão e visão** — dois blocos editoriais com a redação oficial.
5. **Nossos valores** — 7 valores institucionais em lista, separados dos
   diferenciais comerciais.
6. **Por que planejar sua viagem?** — sobretítulo `Cuidado em cada etapa` (#12; EN `Care at every
step`, ES `Cuidado en cada etapa`), título, introdução + `DifferentialCards` da #87.
7. **Como trabalhamos** — B2C, B2B, independência multimarcas/multibandeiras,
   rede de parceiros, apoio documental e soluções integradas.
8. **Depoimentos** — Google Reviews preservado.
9. **Conformidade** — card CADIFE Tour Oficial/Cadastur preservado.

## Validade do Cadastur

Os dados ficam em `institutionalInfo.cadastur` (`src/content/data.ts`). O registro vale de
**30/01/2025** a **30/01/2027**, ambos inclusive, no fuso de Brasília (`src/content/cadastur.ts`;
datas inexistentes ou intervalo invertido não comprovam validade). Fora dessa vigência, o card
oficial e o selo são retirados **no navegador**, sem novo build. Nenhuma mensagem de renovação é
exibida. O rodapé continua mostrando apenas o número, com o link de verificação.

Limites: sem JavaScript, e no HTML estático, o card permanece até um novo build ou atualização dos
dados. A renovação depende do proprietário: com o novo certificado, atualizar `validFrom`,
`validUntil`, `issuedAt` e o selo, e publicar. Esse limite também vale para o bloco de confiança
das landings de destino, que usa o mesmo `CadasturOfficialCard` extraído.

## Motion e acessibilidade

- Apenas `Reveal` existente; nenhuma animação nova, parallax ou scroll vinculado.
- `h2` para apresentação institucional (nomeia a seção), valores, diferenciais, forma de
  trabalhar e depoimentos; `h3` para história, origem do nome, missão, visão, cada valor, cada
  diferencial, B2C/B2B, independência e card Cadastur; `h4` na linha do tempo.
- `#depoimentos` é uma `section` nomeada pelo próprio título.
- O sobretítulo dos diferenciais é um parágrafo, não um heading.
- Linha do tempo e valores usam `ol`/`ul` com `aria-label`.
- A composição CA/DI/FE/Tour é decorativa para tecnologias assistivas; o texto
  equivalente é renderizado em `sr-only`.
- Eyebrow institucional usa `brand-accent-text`, token AA introduzido na #89.
- Conteúdo funciona sem JavaScript; o reveal inicia visível em SSR.
- Nenhum link/botão novo dentro dos cards.

## Testes

- `src/test/issue-39-about-institutional.test.tsx` e
  `src/test/destination-trust-50.test.tsx` cobrem:

- âncora única e `aria-labelledby`;
- história com 2012 e 2020;
- redação integral da apresentação e da história (Univille, estágios, cruzeiros,
  hotelaria/hospitalidade/gastronomia/atendimento);
- linha do tempo com 4 marcos;
- origem do nome CA + DI + FE + Tour e síntese;
- "Casal" preservado com tradução em EN/ES;
- 7 valores institucionais separados dos 3 diferenciais, com descrições integrais;
- B2C, B2B, independência, rede de parceiros e apoio documental;
- redação oficial de missão e visão;
- depoimentos e card CADIFE Tour Oficial;
- versões EN/ES de história, missão, visão, valores e forma de trabalhar;
- landings reutilizando a seção completa compartilhada (apresentação, história,
  valores, diferenciais, modelo de trabalho, avaliações/CTAs e card Cadastur)
  nos três idiomas, com locale explícito e sem repetir o H1.

## Limitações

- Histórico: a PR #88 foi integrada em 07/12/2026, após a #87 e a #89.
- Validação visual em dispositivo físico, WebKit, Firefox e leitor de tela
  permanece pendente.
- A matriz completa da #84 não foi repetida.
- A discussão sobre subdomínios/SPA é uma decisão de produto; o módulo de
  conteúdo é reutilizável se a seção for movida no futuro.

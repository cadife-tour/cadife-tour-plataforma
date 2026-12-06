# Sobre Nós — seção institucional (Issue #39)

## Objetivo

Apresentar a CADIFE Tour como marca humana e institucional dentro da âncora
`#agencia`: história, missão, visão e valores, em PT/EN/ES e com leitura clara
em desktop, tablet e mobile.

## Estrutura implementada

- `src/content/aboutInstitutional.ts` — copy localizada, separada da camada visual.
- `src/features/marketing/AboutAndTrustSection/InstitutionalIdentity.tsx` — headline,
  história e blocos de Missão e Visão.
- `AboutAndTrustSection` — renderiza o bloco institucional no topo da seção e rotula
  a grade existente de `agencyValues` como "Nossos valores".

A âncora `#agencia` permanece única e continua sendo o destino do item "Sobre nós"
do Header. Depoimentos e o card CADIFE Tour Oficial/Cadastur foram preservados.

## Conteúdo: o que é validado e o que é proposta

| Bloco                                       | Origem                               | Status                                  |
| ------------------------------------------- | ------------------------------------ | --------------------------------------- |
| Fundação em 2020                            | `institutionalInfo.foundedYear`      | Validado no projeto                     |
| Atendimento de Joinville para todo o Brasil | copy aprovada da seção Contato (#38) | Validado no projeto                     |
| Escuta, presença e detalhe                  | copy aprovada dos valores (#37)      | Validado no projeto                     |
| História (parágrafo)                        | composição apenas com os fatos acima | Revisão editorial recomendada           |
| Missão                                      | proposta editorial                   | **Pendente de validação institucional** |
| Visão                                       | proposta editorial                   | **Pendente de validação institucional** |
| Origem do nome                              | não implementada                     | **Pendente de validação**               |

Nenhum fato novo sobre a empresa foi inventado: a origem do nome, datas, eventos
ou diferenciais não documentados ficaram fora da UI. Quando a instituição validar
missão, visão e a origem do nome, basta editar `src/content/aboutInstitutional.ts`
sem alterar a estrutura visual.

## Design e acessibilidade

- Hierarquia: `h2` institucional (nomeia a seção via `aria-labelledby`), `h3` para
  Missão, Visão, "Nossos valores" e Depoimentos; `h2` de autoridade/confiança e `h4`
  no card Cadastur.
- Composição editorial com barras vermelhas e divisórias, sem repetir o padrão de cards.
- Classes e tokens existentes (`brand-accent`, `brand-primary`, `border`, `surface`,
  `foreground-muted`, `font-heading`); nenhum token ou dependência novo.
- `Reveal` com `prefers-reduced-motion` e fallback visível em SSR.
- Grid de Missão/Visão em uma coluna no mobile e duas a partir de `md`.
- Textos em EN/ES preveem expansão; nenhuma largura fixa dependente do português.

## Testes

`src/test/issue-39-about-institutional.test.tsx` cobre:

- âncora única `#agencia`;
- headline, Missão, Visão e rótulo "Nossos valores" em PT;
- presença dos três valores aprovados;
- versões EN e ES de headline, Missão, Visão e valores.

## Limitações

- Missão e visão são propostas até validação do proprietário.
- Origem do nome não foi publicada por falta de fonte validada.
- A grade de valores é a mesma de `agencyValues`; a PR #87 substitui a apresentação
  por cards com scroll/empilhamento, preservando a copy.
- Não foi feita auditoria com leitor de tela nem medição de Core Web Vitals.

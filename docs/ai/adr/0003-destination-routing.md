# ADR 0003 — Rotas de destino

**Status:** Accepted
**Data:** 2026-12-13
**Issues:** EPIC #48, TASK #49

## Contexto

A proposta original previa URLs curtas na raiz (`/chile`, `/portugal`). Antes da
expansão, a convenção precisava ser fechada porque toda landing depende dela
para canonical, hreflang, sitemap, breadcrumb e links internos.

O código já publicava `/destinos/<slug>` desde a issue #51, e a home seguia com
troca de idioma no cliente.

## Decisão

1. **Convenção única:** `/<segmento>/<slug>`, com segmento `destinos` e slug
   estável. Não existe rota concorrente na raiz.
2. **Idioma padrão na raiz:** português ocupa `/destinos/<slug>`.
3. **Idiomas prefixados:** inglês em `/en/destinos/<slug>` e espanhol em
   `/es/destinos/<slug>`. Prefixo de rota, nunca `?lang=`, nunca subdomínio.
4. **Canonical auto-referente** dentro do próprio idioma. Nenhuma variante
   aponta canonical para outra.
5. **hreflang:** `pt-BR` → raiz, `en`, `es` e `x-default` → raiz, em todas as
   páginas de destino e no sitemap (URLs absolutas).
6. **Slugs não mudam por idioma.** São neutros e estáveis: trocar slug por
   idioma criaria três páginas concorrentes pelo mesmo lugar e exigiria
   redirecionamento a cada publicação.
7. **Aliases de raiz redirecionam 308** para a convenção: `/chile` →
   `/destinos/chile`, e assim por diante. `/brasil` é alias de país e leva à
   landing publicada do Rio de Janeiro (`/destinos/rio-de-janeiro`).
8. **Idioma da URL é autoridade.** Em qualquer landing, o idioma exibido e o
   `lang` do documento seguem a rota, mesmo que exista preferência salva em
   `localStorage`. A preferência só volta a valer fora das landings.
9. **Breadcrumb:** Início → Destinos → destino, com `BreadcrumbList` JSON-LD.
10. **Sitemap:** toda variante de idioma publicada entra como `<url>` própria,
    com o conjunto completo de `alternates`.
11. **Página inexistente:** destino sem conteúdo nos três idiomas não é gerado
    e responde 404; idioma fora de EN/ES também.

## Slugs oficiais

| Slug             | Cena      | Observação               |
| :--------------- | :-------- | :----------------------- |
| `chile`          | chile     |                          |
| `argentina`      | argentina |                          |
| `peru`           | peru      |                          |
| `cruzeiros`      | cruzeiros |                          |
| `portugal`       | portugal  |                          |
| `espanha`        | espanha   |                          |
| `franca`         | franca    |                          |
| `italia`         | italia    |                          |
| `rio-de-janeiro` | brasil    | cidade, não país         |
| `resorts`        | resorts   | categoria de experiência |

## Fora de escopo

- Localizar a homepage por rota (`/en`, `/es`). A home continua com uma URL e
  troca de idioma no cliente; a decisão vale para as landings, que são a
  superfície de SEO em expansão.
- Traduzir segmentos de rota (`/es/destinos` permanece `destinos`).

## Limitações conhecidas

- O `BreadcrumbList` das landings EN/ES aponta o item pai para `/#destinos` e
  para `/`, que são a home em português. É consequência de a home não ter URL
  por idioma; quando a home for localizada, os pais do breadcrumb acompanham.
- O segmento `destinos` não é traduzido.

## Consequências

- `html lang` correto no servidor por rota (dois root layouts).
- Preferência de idioma salva não sobrescreve o conteúdo de uma landing: a URL
  decide o idioma, e a troca de idioma navega para a variante equivalente.
- Novos destinos exigem slug estável antes da publicação; renomear depois exige
  redirecionamento permanente.

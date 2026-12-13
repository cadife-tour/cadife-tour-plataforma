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
   `/destinos/chile`, e assim por diante. `brasil` não é alias porque a landing
   publicada é a do Rio de Janeiro (`/destinos/rio-de-janeiro`).
8. **Breadcrumb:** Início → Destinos → destino, com `BreadcrumbList` JSON-LD.
9. **Sitemap:** toda variante de idioma publicada entra como `<url>` própria,
   com o conjunto completo de `alternates`.
10. **Página inexistente:** destino sem conteúdo nos três idiomas não é gerado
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

## Consequências

- `html lang` correto no servidor por rota (dois root layouts).
- Troca de idioma em landing navega para a variante equivalente, em vez de só
  trocar o texto mantendo a URL.
- Novos destinos exigem slug estável antes da publicação; renomear depois exige
  redirecionamento permanente.

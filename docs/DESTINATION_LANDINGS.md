# Landing pages por destino

Guia das páginas `/destinos/<slug>` (EPIC #48). A decisão de rota está no
ADR 0003; este documento cobre o modelo de conteúdo, o template e a rotina para
publicar um destino novo.

## Estrutura publicada

| Camada        | Caminho                                               |
| :------------ | :---------------------------------------------------- |
| Rotas PT      | `src/app/(site)/destinos/[destination]/page.tsx`      |
| Rotas EN/ES   | `src/app/(intl)/[locale]/destinos/[destination]/page` |
| Template      | `src/features/destinations/DestinationLanding/`       |
| Conteúdo      | `src/content/destinations/<slug>.ts`                  |
| Registro      | `src/content/destinations/index.ts`                   |
| Schema        | `src/content/destinations/types.ts`                   |
| Rótulos de UI | `src/content/destinations/labels.ts`                  |
| Helpers       | `src/core/routing/destinations.ts`                    |

## Modelo de conteúdo

Cada destino entrega um `DestinationCopy` por idioma, com:

- `meta.title` e `meta.description` exclusivos;
- `h1` exclusivo (renderizado pela Hero, dentro do HTML do servidor);
- `intro`: dois parágrafos exclusivos;
- `experiences`: título e 4 experiências com descrição própria;
- `practical.bestTime` e `practical.travelProfile`: contexto prático;
- `faq`: título e 2 a 3 perguntas frequentes;
- `cta`: título, descrição e rótulo do botão de WhatsApp.

O registro ainda declara `slug`, `scene` (cena da Hero) e `related` (links
internos). `related` só aceita slugs que existem em `destinationPages`.

Regras editoriais:

- nada de preço, disponibilidade ou promessa de visto;
- conteúdo precisa fazer sentido sem a Hero (HTML puro);
- nenhum bloco pode ser o mesmo texto com o nome trocado;
- emoji não é usado em nenhuma superfície do site.

## Template

A landing renderiza, nesta ordem:

1. Hero configurável da jornada (`TravelExperience` em modo `single`);
2. breadcrumb com `BreadcrumbList` em JSON-LD;
3. introdução exclusiva;
4. experiências;
5. informações práticas (melhor época e perfil);
6. perguntas frequentes em `<details>` (funciona sem JavaScript);
7. CTA contextual de WhatsApp;
8. destinos relacionados.

Diferenciais institucionais e avaliações do Google ficaram fora das landings
para não repetir o mesmo bloco em dez páginas. O conteúdo editorial exclusivo é
o que sustenta a indexação; a prova social continua na home.

## SEO técnico

- canonical auto-referente por idioma;
- `hreflang` PT/EN/ES com `x-default` em PT;
- sitemap com uma entrada por variante e `alternates` absolutos;
- `html lang` definido no servidor (dois root layouts);
- redirects 308 dos aliases antigos de raiz para `/destinos/<slug>`
  (incluindo `/brasil` → `/destinos/rio-de-janeiro`);
- idioma da rota é autoridade: preferência salva em `localStorage` não troca o
  corpo da landing;
- abrir `/en` ou `/es` grava o idioma, para home, logo e breadcrumb continuarem
  nesse idioma ao voltar;
- links da home usam `destinationPath(slug, locale)`, então um visitante EN/ES
  não cai em landing portuguesa.

## Decisão de escopo — Brasil

O card "Brasil" do épico #48 é publicado como a landing do Rio de Janeiro
(`/destinos/rio-de-janeiro`). Não existe `/destinos/brasil` para não criar duas
páginas concorrendo pela mesma intenção; `/brasil` redireciona 308 para o Rio.
Se o produto pedir uma página de país no futuro, ela entra como novo slug, sem
migração da URL atual.

## Publicar um destino novo

1. Adicionar a entrada em `src/content/destinationPages.ts` (slug, cena, nome).
2. Criar `src/content/destinations/<slug>.ts` com os três idiomas.
3. Registrar o arquivo em `src/content/destinations/index.ts`.
4. Declarar `related` com slugs já publicados.
5. Rodar `npm run test` — o teste `destination-landings-48` falha se faltar
   idioma, se houver título/descrição/H1 repetido ou se um link relacionado
   apontar para destino inexistente.
6. Conferir `npm run build`: cada variante precisa aparecer como SSG.

## Limitações conhecidas

- A homepage continua com troca de idioma no cliente e URL única; a volta para
  ela respeita o idioma gravado ao abrir uma landing prefixada, mas a URL não
  carrega o idioma.
- O item pai do `BreadcrumbList` das landings EN/ES aponta para `/#destinos`.
- O segmento `destinos` não é traduzido.
- Novos destinos dependem de cena e mídia existentes na Hero configurável.

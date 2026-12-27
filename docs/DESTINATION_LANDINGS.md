# Landing pages por destino

Guia das páginas `/destinos/<slug>` (EPIC #48). A decisão de rota está no
ADR 0003; este documento cobre o modelo de conteúdo, o template e a rotina para
publicar um destino novo.

## Estrutura publicada

| Camada              | Caminho                                                                  |
| :------------------ | :----------------------------------------------------------------------- |
| Rotas PT            | `src/app/(site)/destinos/[destination]/page.tsx`                         |
| Rotas EN/ES         | `src/app/(intl)/[locale]/destinos/[destination]/page`                    |
| Template            | `src/features/destinations/DestinationLanding/DestinationLanding.tsx`    |
| Breadcrumb          | `src/features/destinations/DestinationLanding/DestinationBreadcrumb.tsx` |
| Blocos exclusivos   | `src/features/destinations/DestinationLanding/DestinationSections.tsx`   |
| Sobre Nós/confiança | `src/features/marketing/AboutAndTrustSection/AboutAndTrustSection.tsx`   |
| Diferenciais        | `src/features/marketing/AboutAndTrustSection/DifferentialCards.tsx`      |
| Card Cadastur       | `src/features/marketing/AboutAndTrustSection/CadasturOfficialCard.tsx`   |
| FAQ + Contato       | `src/features/marketing/FaqAndCtaSection/FaqAndCtaSection.tsx`           |
| Contato             | `src/features/marketing/ContactSection/ContactSection.tsx`               |
| Links de destino    | `src/features/destinations/DestinationLink.tsx`                          |
| Metadata            | `src/features/destinations/destinationMetadata.ts`                       |
| Conteúdo            | `src/content/destinations/<slug>.ts`                                     |
| Registro            | `src/content/destinations/index.ts`                                      |
| Schema              | `src/content/destinations/types.ts`                                      |
| Rótulos de UI       | `src/content/destinations/labels.ts`                                     |
| Helpers             | `src/core/routing/destinations.ts`                                       |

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
6. módulo Sobre Nós/confiança completo (`#agencia`), exatamente o mesmo
   `AboutAndTrustSection` da home:
   - apresentação institucional, história, linha do tempo e origem do nome;
   - missão, visão, valores e modelo de trabalho;
   - cards de diferenciais completos, com o mesmo palco sticky da home;
   - avaliações do Google com os dois CTAs oficiais;
   - card CADIFE Tour Oficial e selo Cadastur;
7. módulo FAQ + Contato completo (`#faq` e `#contato`), exatamente o mesmo
   `FaqAndCtaSection`/`ContactSection` da home, com as perguntas e o CTA do
   destino injetados via props;
8. destinos relacionados com o link compartilhado de destinos.

A landing não reimplementa nenhum módulo institucional da home: ela importa
`AboutAndTrustSection` e `FaqAndCtaSection` (que por sua vez compõem
`InstitutionalIdentity`, `InstitutionalValues`, `WorkingModel`,
`DifferentialCards`, `GoogleReviewsSlot`, `ReviewsActions`,
`CadasturOfficialCard` e `ContactSection`). Alterar qualquer um desses
componentes no marketing se reflete nas 30 variantes de destino. Somente o
conteúdo exclusivo (introdução, experiências, práticas, FAQ, CTA e destinos
relacionados) entra por props e permanece em `DestinationSections.tsx`.

Os IDs de âncora (`#agencia`, `#depoimentos`, `#faq`, `#contato`) são os mesmos
da home, então Header, Footer e analytics (`faq_toggle`, `whatsapp_conversion`)
seguem o mesmo contrato nas duas superfícies.

As avaliações recebem o `locale` da rota, inclusive no HTML do servidor de
`/en` e `/es`, e os CTAs oficiais vêm de `ReviewsActions`. Com a configuração
atual de publicação (`GOOGLE_REVIEWS_MODE` disabled, ou `live` sem a flag
pública `true`), o `GoogleReviewsSlot` devolve o fallback de forma síncrona e as
30 variantes continuam SSG. Se a exibição pública real for autorizada no futuro
(`live` + `GOOGLE_REVIEWS_PUBLIC_DISPLAY_ENABLED=true` + credenciais),
`connection()` torna dinâmicas as rotas que renderizam o slot — incluindo as
landings —, conforme `docs/GOOGLE_REVIEWS.md`.

## SEO técnico

- URL base padrão `https://cadifetour.com` (o domínio `.com.br` redireciona
  para `.com`), com `NEXT_PUBLIC_APP_URL` como override em preview/staging;
- canonical auto-referente por idioma;
- `hreflang` PT/EN/ES com `x-default` em PT;
- sitemap com uma entrada por variante e `alternates` absolutos;
- imagem social própria 1200×630 em JPEG por destino (`/assets/og/<scene>.jpg`),
  com dimensões e alt localizado em Open Graph/Twitter;
- JSON-LD `BreadcrumbList` por landing e `TravelAgency`/`WebSite` global;
- `html lang` definido no servidor (dois root layouts);
- redirects 308 dos aliases antigos de raiz para `/destinos/<slug>`
  (incluindo `/brasil` → `/destinos/rio-de-janeiro`);
- idioma da rota é autoridade: preferência salva em `localStorage` não troca o
  corpo da landing;
- abrir `/en` ou `/es` grava o idioma, para home, logo e breadcrumb continuarem
  nesse idioma ao voltar;
- links da home usam `destinationPath(slug, locale)`, então um visitante EN/ES
  não cai em landing portuguesa.

## Dívida técnica

- **Cartão social padrão reutiliza a cena Chile (#42).** `public/assets/og/default.jpg`
  é byte-idêntico a `public/assets/og/chile.jpg` (mesmo SHA-256) e é usado como imagem
  social padrão da home, de `/preferencias-de-cookies`, do fallback de destinos e de
  `TravelAgency.image` no JSON-LD. A home ainda não possui cartão social neutro próprio;
  follow-up: gerar um `default.jpg` neutro (ou cartão próprio da home/cookies), validar
  que ele não duplica um card de destino e atualizar o `alt` se necessário.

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
5. Gerar o derivado social 1200×630 em `public/assets/og/<scene>.jpg` a partir
   do still oficial da Hero; o teste da issue #42 falha se ele não existir.
6. Rodar `npm run test` — o teste `destination-landings-48` falha se faltar
   idioma, se houver título/descrição/H1 repetido ou se um link relacionado
   apontar para destino inexistente; `destination-trust-50` cobre o bloco de
   confiança compartilhado em PT/EN/ES.
7. Conferir `npm run build`: cada variante precisa aparecer como SSG.

## Limitações conhecidas

- A homepage continua com troca de idioma no cliente e URL única; a volta para
  ela respeita o idioma gravado ao abrir uma landing prefixada, mas a URL não
  carrega o idioma.
- O item pai do `BreadcrumbList` das landings EN/ES aponta para `/#destinos`.
- O segmento `destinos` não é traduzido.
- Novos destinos dependem de cena e mídia existentes na Hero configurável;
- o bloco de confiança compartilha a mesma copy institucional, diferenciais,
  avaliações e card Cadastur entre as variantes de destino; o conteúdo
  exclusivo do destino continua sendo a parte principal da página;
- sem JavaScript, o card Cadastur presente no HTML estático não é removido após
  o vencimento do registro; a verificação de validade roda no cliente até novo
  build, como na home.

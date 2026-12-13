# Correção da internacionalização global — PR #91

Issue #12 · RF-002 · 08/12/2026

## 1. Comportamento originalmente identificado

Na homologação, o proprietário relatou que a detecção automática parecia valer só para a seção de avaliações, com Header e demais seções em outro idioma.

## 2. Reprodução

**O sintoma, como descrito, não foi reproduzido no código da PR (`604efcf`).** Com perfil de navegador novo e sem preferência salva, Header, seletor, `html.lang`, Hero, FAQ, depoimentos e Footer trocaram juntos para EN e ES: em Chromium e WebKit, e também com o idioma do próprio Chrome (`--lang`, sem emulação), por `127.0.0.1` e `localhost`.

A varredura de todo o texto visível, e a verificação do menu mobile, encontraram **defeitos reais**:

| Defeito                                                                       | Evidência antes                  |
| ----------------------------------------------------------------------------- | -------------------------------- |
| "Pular para o conteúdo principal" fixo em PT                                  | Varredura e teste                |
| Rótulos acessíveis da Hero em vídeo fixos em PT                               | Varredura                        |
| Links de destinos visíveis em PT ("Cruzeiros", "Espanha", "França", "Itália") | Captura `antes-*-links-destinos` |
| Selos `CULTURE/NATURE/CRUISE` em inglês, inclusive no site em PT              | Captura `antes-*-destinos`       |
| País em PT no rótulo do WhatsApp da Hero                                      | Leitura do código                |
| "Destinos y **Roteiros** Personalizados" no espanhol                          | Varredura                        |
| **Menu mobile aberto cobria as três opções de idioma** (320, 390, 768 px)     | Teste de toque e captura         |

O teste de página inteira foi escrito antes da correção e falhou em 12 de 12 casos.

O defeito do menu e os textos fixos já existiam na `developer`; a detecção automática passou a expô-los.

## 3. Causa raiz e limites da investigação

**Confirmado:** não há contexto duplicado. A aplicação pública tem um único `LocaleProvider` (`app/layout.tsx`). Os trechos em português eram texto fixo fora do contexto, e o menu era um problema de empilhamento (o painel mobile vem depois da barra no HTML).

**Levantamento:** `LocaleProvider` também aparece duas vezes em `shared/ui/catalog.tsx` (rota interna `/design-system`, sem persistir nem alterar o documento). `initialLocale` só é usado em testes. `useHydratedLocale` só em `ReviewsContent`. `cadife_locale` só no `LocaleContext` e no texto da política de cookies.

**Não confirmado:** o que foi visto na homologação. Hipóteses, a confirmar pelo proprietário:

1. **Versão sem a PR.** Havia um servidor local rodando a `developer`, que não tem detecção de idioma.
2. **Texto vindo do Google.** Comentários são exibidos como chegam. Se o Google enviar `(Translated by Google) …`, aparece texto em inglês dentro da página em outro idioma (reproduzido com dado sintético: `hipotese-pt-comentario-traduzido-pelo-google`).
3. **Preferência salva** de um acesso anterior, que vale por origem (porta) e vence o idioma do navegador. Nesse caso a página inteira segue a preferência.

Para decidir: informar a porta usada, o idioma do navegador e uma captura.

## 4. Arquivos alterados

| Arquivo                                                                                 | Mudança                                                     |
| --------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `shared/ui/SkipToContent/SkipToContent.tsx`                                             | Segue o idioma                                              |
| `content/destinationPages.ts`                                                           | Nomes de destino por idioma (movidos de `TravelExperience`) |
| `features/marketing/DestinationLinks.tsx` (novo), `LandingSections.tsx`                 | Links localizados                                           |
| `features/travel-experience/TravelExperience.tsx`, `components/TravelOverlay.tsx`       | Rótulos da Hero                                             |
| `features/destinations/DestinationsSection/DestinationsSection.tsx`                     | Categorias por idioma; palavra no espanhol                  |
| `features/marketing/Header/Header.tsx`                                                  | Opções de idioma acima do menu mobile                       |
| `features/reviews/ReviewsContent.tsx`                                                   | Largura do card (seção 10)                                  |
| `test/issue-12-global-i18n.test.tsx` (novo), `test/issue-36-google-reviews-ui.test.tsx` | Cobertura                                                   |

Dependências, configurações, ambiente, OAuth, cache e flags: sem alteração.

## 5. Arquitetura final do idioma

Fonte única: `LocaleContext`. Prioridade: escolha salva → `navigator.languages` → `navigator.language` → PT. A detecção não é gravada nem gera analytics. A escolha no seletor (inclusive do idioma já ativo) é gravada. Storage bloqueado é tolerado. Nenhuma rota mudou; as 21 páginas continuam estáticas, em PT no HTML.

## 6. Commits

| SHA       | Mensagem                                                          |
| --------- | ----------------------------------------------------------------- |
| `83f5122` | fix(i18n): localize remaining public interface content            |
| `998ee3f` | test(i18n): cover full-page language detection and persistence    |
| `9f88baa` | fix(i18n): keep language options above the open mobile menu       |
| `51b89c9` | fix(reviews): keep long unbroken words from widening review cards |

Os 12 commits anteriores foram preservados; publicação por avanço simples, sem force push.

## 7. Matriz de validação

Build de produção local, perfis novos com o idioma do navegador, sem alterar o contexto da aplicação.

**Primeiro acesso, 108 execuções, 0 divergências, 0 erros de console, 0 overflow, nada gravado no storage:**

| Motor         | Idiomas                   | Rotas e viewports                                                                                                                                                                                                     |
| ------------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chromium (54) | `pt-BR`, `en-US`, `es-ES` | `/` em 320×568, 390×844, 430×932, 768×1024, 1024×768, 1366×768, 1440×900, 1920×1080; `/home-2`, `/destinos/chile`, `/destinos/portugal`, `/destinos/rio-de-janeiro`, `/preferencias-de-cookies` em 390×844 e 1440×900 |
| WebKit (54)   | idem                      | idem                                                                                                                                                                                                                  |

**Troca manual** PT → EN → ES → PT → ES, reload, navegação client-side e nova aba: aprovados no desktop e no menu mobile, nos dois motores.

**Testes automatizados** (página inteira): os 11 cenários navegador × preferência da especificação, preferência inválida, storage bloqueado, confirmação do idioma detectado, menu mobile e troca manual.

**Sincronização e CLS** (apenas EN/ES):

| Medida                          | Chromium                | WebKit  |
| ------------------------------- | ----------------------- | ------- |
| Header no idioma certo, mediana | ~170–200 ms             | ~133 ms |
| Header, pior caso               | 1,9 s                   | 0,17 s  |
| CLS máximo                      | 0,048 (cookies, 390 px) | 0,000   |

**NÃO EXECUTADO:** Firefox, leitor de tela, dispositivo físico, Safari real, Lighthouse nesta rodada.

## 8. Evidências visuais

Fora do repositório, em `cadife-tour-squad-issue12-evidence/i18n/`: seções em PT/EN/ES (1440 e 390), `antes-*`, `depois-*`, menu mobile antes e depois, card com URL longa e a hipótese do comentário traduzido. Nomes "Sintético" são dados falsos.

## 9. Quality Gates

Node v22.23.5, após `npm ci`: `format:check`, `lint`, `typecheck`, `test` e `build` com exit 0. **431 testes em 39 arquivos** (antes 415 em 38); 21 páginas estáticas. `/` passou de 206 para 207 kB.

O build local falhou algumas vezes ao baixar as Google Fonts (`next/font`) e passou ao repetir; não tem relação com o código.

## 10. Antes e depois

| Item                               | Antes                  | Depois                                     |
| ---------------------------------- | ---------------------- | ------------------------------------------ |
| Site em inglês                     | Trechos em PT          | Sem textos em PT, salvo as exceções abaixo |
| Menu mobile aberto → trocar idioma | Opções cobertas        | Tocáveis                                   |
| Card com URL longa sem espaços     | **4825 px de largura** | Igual aos demais (248–380 px)              |

O card largo **não é de idioma**: é um defeito que o relatório de implementação dava como coberto, porque só a altura tinha sido medida. Encontrado nesta rodada e corrigido.

Funcionalidades anteriores repetidas com dados sintéticos: 6 linhas e "Ler mais", sem JavaScript, setas, Cadastur e axe, sem regressão.

## 11. Limitações remanescentes

- **Flash em português** até a hidratação, porque o HTML é estático. Eliminar exige rotas por idioma (ou negociação no servidor), para avaliação futura.
- **Avaliações dinâmicas sincronizam depois do resto.** Com dados (`live`/`mock`), o bloco está num `Suspense` e, no Chromium headless, só trocou entre 2,4 e 4,5 s. Sempre converge. No modo `disabled`, usado em produção hoje, o bloco é estático.
- **Comentários do Google não são traduzidos** (a API não oferece). Quando o Google envia a tradução antes do original, o limite de 6 linhas pode deixar o original atrás de "Ler mais".
- **Fora da tradução:** título da aba, descrição e Open Graph (SEO atual preservado); rotas internas `/design-system`, `/demo-escape`, `/cursor-reveal-poc`; página 404 padrão do Next (em inglês); nomes próprios, marca, endereço e identificadores legais.
- **Editorial, não alterado:** o slogan do rodapé em PT é "Uma experiência. Uma nova memória.", enquanto EN/ES dizem "uma **nova** experiência".
- jsdom não calcula layout: o menu e a largura do card são fixados em teste por classe e comprovados no navegador.

## 12. SHA da PR #91

Código: `51b89c949174576acf3d9408e0569b5489184f91`. Este relatório é o commit seguinte.

## 13. CI

`CI & Quality Guardrails` aprovado em `51b89c9` (execução 48088008185). PR sem conflitos com a `developer` (`dd81627`).

## 14. Parecer

**Pronta para homologação**, com uma ressalva: o sintoma exato relatado não foi reproduzido. Os defeitos encontrados foram corrigidos e comprovados, mas o proprietário deve repetir o teste na versão desta PR e, se persistir, informar porta, idioma do navegador e uma captura. Sem merge até a homologação.

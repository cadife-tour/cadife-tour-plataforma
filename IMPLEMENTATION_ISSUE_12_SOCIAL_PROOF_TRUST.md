# Implementação — Issue #12 · Depoimentos & Confiança

Complementações autorizadas após a auditoria 360° da #12. Data: 08/12/2026.

## 1. Sumário executivo

> **Atualização pós-homologação (08/12/2026):** a internacionalização global recebeu correções (textos fixos em PT e menu mobile cobrindo o seletor), e um defeito de largura em cards com texto sem espaços foi corrigido. Estado atual: código em `51b89c9`, **431 testes em 39 arquivos**, 21 páginas, CI aprovado. Os números das seções abaixo são da primeira entrega; detalhes em `CORRECTION_PR_91_GLOBAL_I18N.md`.

- O P1 (sobretítulo `Cuidado em cada etapa`) foi concluído nos três idiomas.
- P2-01 a P2-06, P2-08 e P2-09 foram tratados. P2-07 foi adiado por decisão do proprietário.
- RF-002 está **parcialmente concluído**: idioma automático e interface localizada prontos; os comentários do Google **não são traduzidos**, porque a API usada não oferece isso.
- Quality Gates 5/5 em Node 22. **415 testes em 38 arquivos** (antes: 373 em 36). 21 páginas estáticas, como antes.
- Parecer: #12 pronta para homologação, com pendências não bloqueantes. Exibir avaliações reais em produção continua **não autorizado**.

## 2. SHA original e SHA final

| Item                                                      | SHA       |
| --------------------------------------------------------- | --------- |
| Base (`origin/developer`, revalidada antes da publicação) | `dd81627` |
| Último commit de código e documentação                    | `ec92265` |

Este relatório é o commit seguinte, no topo da branch.

## 3. Branch utilizada

`fix/issue-12-social-proof-trust`, criada de `origin/developer` em worktree separado. A branch de auditoria foi preservada e nada dela foi incorporado.

## 4. Escopo autorizado

Sobretítulo (alternativa C); idioma automático (RF-002, antecipado); idioma da interface das avaliações; P2-01 a P2-06; documentação; investigação da chave histórica.

## 5. Decisões expressas do proprietário

- Alternativa C para a headline; título, descrição e subheadline preservados.
- Manter `suporte em tempo real` (P2-07).
- Não alterar integração, OAuth, flags, cache, quota ou publicação das avaliações reais.
- Preservar o ambiente de validação privada do proprietário.
- Não alterar dados do Cadastur sem nova comprovação oficial.

## 6. Implementação por wave

| Wave | Entrega                                                                                                                                           |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0    | Baseline: 373 testes, 5 gates verdes                                                                                                              |
| 1    | Sobretítulo em `aboutInstitutional.ts`, como parágrafo (não é heading)                                                                            |
| 2    | Ordem: escolha salva → `navigator.languages` → `navigator.language` → PT. Detecção não é gravada nem gera analytics. Storage bloqueado é tolerado |
| 3    | Sem código novo: a interface já seguia o contexto global. Adicionado teste de regressão                                                           |
| 4    | Comentário em 6 linhas, "Ler mais" por card, texto integral no DOM                                                                                |
| 5    | `<noscript>` no esqueleto: oculta o carregamento e mostra o fallback                                                                              |
| 6    | Avatar volta à inicial no erro; setas só com overflow real                                                                                        |
| 7    | `section` nomeada, nome acessível do link Cadastur, carrossel focável quando rola                                                                 |
| 8    | Card e selo Cadastur saem no navegador após o vencimento                                                                                          |
| 9    | Documentação sincronizada                                                                                                                         |
| 10   | Investigação da chave (seção 15)                                                                                                                  |

Mudanças que merecem atenção no review:

- **Seletor de idioma:** escolher o idioma já ativo agora grava a escolha. Sem isso, confirmar o idioma detectado se perderia.
- **`src/test/setup.ts`:** fixa `navigator.languages` em `pt-BR`, pois o jsdom anuncia `en-US`.
- **Testes #36, #39, #40 e #43:** fixam a data, para não quebrarem o CI após 30/01/2027. Em #43, o nome do link mudou.
- **Testes do carrossel (#36):** passaram a simular a geometria da lista.
- **Um `eslint-disable-next-line`** (`jsx-a11y/no-noninteractive-tabindex`) na lista rolável: a regra não prevê contêiner rolável, e o axe exige que ele seja alcançável por teclado.

## 7. Arquivos alterados

| Área               | Arquivos                                                                                                                          |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| Conteúdo           | `content/aboutInstitutional.ts`, `content/types.ts`, `content/cadastur.ts` (novo)                                                 |
| Idioma             | `core/i18n/LocaleContext.tsx`, `shared/ui/LanguageSelector/LanguageSelector.tsx`                                                  |
| Seção e avaliações | `AboutAndTrustSection.tsx`, `features/reviews/ReviewsContent.tsx`, `features/reviews/labels.ts`                                   |
| Testes             | `issue-12-locale-detection` e `issue-12-cadastur-validity` (novos), `issue-36-ui`, `issue-39`, `issue-40`, `issue-43`, `setup.ts` |
| Docs               | `ABOUT_SECTION`, `DIFFERENTIALS_CARDS`, `GITHUB_PROJECT`, `GOOGLE_REVIEWS`, `HEADER_NAVIGATION`                                   |

Sem alteração em dependências, lockfile, configurações, ambiente ou servidor da integração.

## 8. Commits realizados

| SHA       | Mensagem                                                                  |
| --------- | ------------------------------------------------------------------------- |
| `f18d3a7` | feat(about): add localized care-at-every-step eyebrow                     |
| `70d3867` | feat(i18n): detect browser locale and preserve manual language preference |
| `4a0da2c` | test(reviews): cover review presentation following the global locale      |
| `430872e` | fix(reviews): constrain long review cards and preserve full-text access   |
| `130cecd` | fix(reviews): provide useful no-javascript fallback                       |
| `4c8a5f8` | fix(reviews): restore avatar fallback on image loading failure            |
| `84841c7` | fix(reviews): synchronize carousel controls with actual overflow          |
| `6f04a67` | fix(a11y): improve reviews region carousel and Cadastur labels            |
| `991166f` | fix(trust): handle Cadastur registration validity safely                  |
| `23368dd` | fix(reviews): keep cards without comment from shrinking on expansion      |
| `ec92265` | docs: synchronize social proof and localization documentation             |

`84841c7` foi emendado uma vez, antes de qualquer publicação, para incluir o ajuste de um teste.

## 9. Matriz de requisitos

| Referência                      | Escopo autorizado                | Implementação            | Evidência                                                    | Testes                       | Resultado                              | Pendência                      |
| ------------------------------- | -------------------------------- | ------------------------ | ------------------------------------------------------------ | ---------------------------- | -------------------------------------- | ------------------------------ |
| P1-01                           | Sobretítulo PT/EN/ES             | Wave 1                   | Navegador 390 e 1440                                         | `issue-39`                   | **CONCLUÍDO**                          | —                              |
| RF-002 idioma                   | Detecção e persistência          | Wave 2                   | 8 perfis, Chromium e WebKit                                  | `issue-12-locale-detection`  | **CONCLUÍDO**                          | Flash em PT (seção 11)         |
| RF-002 página inteira           | Todo texto público e menu mobile | Correção pós-homologação | 108 execuções                                                | `issue-12-global-i18n`       | **CONCLUÍDO**                          | Metadados em PT; flash inicial |
| RF-002 interface das avaliações | Rótulos, datas, números          | Já existia               | Idem                                                         | `issue-36-ui`                | **CONCLUÍDO**                          | —                              |
| RF-002 tradução de comentários  | Só se a API oferecer             | —                        | Documentação oficial                                         | —                            | **DEPENDÊNCIA EXTERNA**                | Seção 12                       |
| P2-01                           | Comentários longos               | Wave 4                   | 347 px recolhido                                             | `issue-36-ui`                | **CONCLUÍDO**                          | Confirmar política do Google   |
| P2-02                           | Sem JavaScript                   | Wave 5                   | Build de produção                                            | `issue-36-ui`                | **CONCLUÍDO**                          | —                              |
| P2-03                           | Avatar                           | Wave 6                   | Imagem bloqueada                                             | `issue-36-ui`                | **CONCLUÍDO**                          | —                              |
| P2-04                           | Setas                            | Wave 6                   | **Reproduzido antes** (2 avaliações, overflow 0) e corrigido | `issue-36-ui`                | **CONCLUÍDO**                          | —                              |
| P2-05                           | Acessibilidade                   | Wave 7                   | axe e teclado                                                | `issue-36-ui`, `issue-39`    | **CONCLUÍDO**                          | Leitor de tela NÃO EXECUTADO   |
| P2-06                           | Validade do Cadastur             | Wave 8                   | Relógio simulado no navegador                                | `issue-12-cadastur-validity` | **PARCIALMENTE CONCLUÍDO**             | Sem JS; renovação              |
| P2-07                           | Nenhum                           | —                        | —                                                            | —                            | **ADIADO POR DECISÃO DO PROPRIETÁRIO** | Refinamento editorial          |
| P2-08                           | Documentação                     | Wave 9                   | Diff                                                         | `format:check`               | **CONCLUÍDO**                          | —                              |
| P2-09                           | Investigar chave                 | Wave 10                  | Histórico Git                                                | —                            | **INVESTIGADO**                        | —                              |

## 10. Resultado de cada apontamento P1/P2

Ver seção 9. Antes e depois na seção 21.

## 11. Resultado do RF-002

**PARCIALMENTE CONCLUÍDO.**

- Verificado: `pt-BR`, `pt-PT`, `en-US`, `en-GB`, `es-ES`, `es-AR`, idioma não suportado, e `fr` + `de` + `es-MX` → ES.
- Escolha manual persiste em reload e nas rotas `/home-2`, `/destinos/{chile,portugal,rio-de-janeiro}`; navegação pelo link de destino também.
- Sem erros de console ou de hidratação.
- **Limitação:** o HTML estático é PT. Em build de produção local, a página troca em ~150–200 ms; o bloco dinâmico de avaliações (`Suspense`) troca em até ~1,5 s no Chromium e ~0,7 s no WebKit. Eliminar o flash exigiria rotas por idioma ou renderização por requisição, fora desta etapa.
- Metadados, `hreflang` e URLs por idioma não foram alterados.

## 12. Capacidade efetiva de tradução das avaliações

**Nenhuma.** Os comentários aparecem exatamente como o Google os envia. Se o texto já vier com tradução embutida, ela é exibida junto do original, sem interpretação pelo código.

## 13. Limitações da API atual

- `accounts.locations.reviews.list` (v4) aceita apenas `pageSize`, `pageToken` e `orderBy`.
- O recurso `Review` não tem campo de idioma, texto original ou tradução.
- A política da API restringe armazenamento e diz que o conteúdo não pode ser "manipulado ou agregado".

Alternativas, para decisão futura: Places API (`text` e `originalText` com `languageCode`, máximo de 5 avaliações, com custo) ou serviço de tradução (custo, privacidade e termos).

## 14. Evidências de segurança

Cenários em build de produção, com um interceptador de `fetch` externo ao código e credenciais sintéticas:

| Cenário                       | Resultado               | Chamadas ao Google        |
| ----------------------------- | ----------------------- | ------------------------- |
| `disabled`                    | Fallback, estático      | 0                         |
| Produção com `mock`           | Bloqueado, sem fixtures | 0                         |
| `live` com flag `false`       | Fallback, estático      | 0                         |
| `live` incompleto             | Fallback, estático      | 0                         |
| `live` com rede bloqueada     | Fallback, `no-store`    | 3, bloqueadas             |
| `live` com resposta sintética | Cards, `no-store`       | 4, respondidas localmente |

Nenhum valor sintético sensível apareceu no HTML ou no bundle do cliente. O diff não contém padrões de segredo. Nenhuma chamada real foi feita.

## 15. Investigação sanitizada da chave histórica

**Classificação: chave de terceiros (do próprio Google).**

- Há **uma única** chave distinta em todo o histórico alcançável, em `base/Home - Cadife Tour_files/embed_data/js_sbda` (adicionada em `9f79fee`, retirada do rastreamento em `ecb09e3`).
- O arquivo é o carregador do Google Maps salvo junto com uma cópia do **site anterior da CADIFE**.
- Essa página incorporava o mapa por URL **sem chave** (`maps.google.com/maps?…&output=embed`). A chave está só no código que o Google entregou ao navegador.
- Não está na árvore atual; `.env*` e `base/` seguem ignorados.
- O relatório de auditoria chamou o arquivo de "página de terceiros"; o correto é: página da CADIFE com chave de terceiros.
- A chave não foi usada nem validada. Não houve acesso ao Google Cloud nem reescrita de histórico.
- O proprietário informou ter substituído e excluído uma chave anterior. Isso **não foi verificado** e não há relação demonstrada com este padrão. A pendência de rotação citada em `GOOGLE_REVIEWS.md` continua sob responsabilidade do proprietário.

## 16. Tratamento do Cadastur

- Dados, número, selo e datas **inalterados**. Validade: 30/01/2027, inclusive, no fuso de Brasília.
- Após essa data, o navegador retira o card e o selo, sem novo build. Nenhuma mensagem de renovação é exibida.
- Verificado no mesmo build: em 30/01 às 23:00 o card aparece; em 31/01 às 00:30, não.
- **Limites:** o HTML estático e os visitantes sem JavaScript continuam vendo o card até um novo build ou atualização. O rodapé mantém o número e o link de verificação, sem afirmar validade.
- A renovação é administrativa. Com o novo certificado: atualizar `validFrom`, `validUntil`, `issuedAt` e o selo, e publicar.

## 17. Testes automatizados

|          | Antes | Depois |
| -------- | ----- | ------ |
| Arquivos | 36    | 38     |
| Testes   | 373   | 415    |

Os 42 novos: detecção de idioma (17), validade do Cadastur (10), avaliações e seção (15). Nenhum teste foi removido.

## 18. Quality Gates

Node v22.23.5, npm 11.16.0, após `npm ci`.

| Comando                | Exit | Duração |
| ---------------------- | ---- | ------- |
| `npm run format:check` | 0    | 3 s     |
| `npm run lint`         | 0    | 2 s     |
| `npm run typecheck`    | 0    | 2 s     |
| `npm run test`         | 0    | 9 s     |
| `npm run build`        | 0    | 17 s    |

Avisos já existentes: "Next.js plugin was not detected" no build e `HTMLCanvasElement.getContext` do jsdom.

## 19. Matriz de navegadores

| Execução                                                                                       | Cobertura                                                                                                                                                                                                                              |
| ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Matriz de viewports (`dev:mock`), 66 combinações sem overflow, sobreposição ou erro de console | Chromium (45) e WebKit (21): 280×653, 320×568, 390×844, 430×932, 568×320, 667×375, 768×1024, 1024×640, 1024×768, 1356×639, 1366×768, 1440×900, 1920×1080, 2560×1440, 3440×1440, 3840×2160, 5120×2880; `/home-2` e três destinos; EN/ES |
| Correções (build de produção, dados sintéticos)                                                | Chromium e WebKit: 1440×900, 768×1024, 390×844, 280×653; 0, 1, 2 e 10 avaliações                                                                                                                                                       |
| Mock padrão, empty, error e slow (390×844)                                                     | Chromium e WebKit, sem erros de console                                                                                                                                                                                                |
| Firefox                                                                                        | **NÃO EXECUTADO** (não inicia neste ambiente)                                                                                                                                                                                          |
| Leitor de tela, dispositivo físico, Safari real, zoom nativo                                   | **NÃO EXECUTADO**                                                                                                                                                                                                                      |

A matriz de viewports rodou antes de `23368dd`, que só altera o bloco de texto do card de avaliação; os cenários de correção foram repetidos depois dele.

Também verificados: reduced motion, sem WebGL, resize e orientação, fonte 200%, reflow 400%, âncoras no desktop e no menu mobile, eventos de analytics, scroll direto e reverso dos diferenciais.

**axe em `#agencia`:** 27 regras aprovadas; resta `color-contrast` nos números decorativos `01–03` (`aria-hidden`). Testes automatizados não comprovam conformidade WCAG integral.

## 20. Evidências visuais

Capturas e logs ficam **fora do repositório**, na máquina do responsável (`cadife-tour-squad-issue12-evidence/`): sobretítulo em 3 idiomas, avaliações recolhidas e expandidas, sem JavaScript, palco sticky, fonte 200% e a matriz completa. Nomes "Pessoa Fictícia" e "Sintético" são dados falsos.

## 21. Comparação antes/depois

| Item                                                  | Antes                      | Depois                                                   |
| ----------------------------------------------------- | -------------------------- | -------------------------------------------------------- |
| Lista com um comentário de ~4000 caracteres, 1440×900 | 2145 px                    | 347 px                                                   |
| Idem, 390×844                                         | 2396 px                    | 347 px                                                   |
| Card expandido (escolha do usuário)                   | —                          | 2173 px em 1440; 3652 px em 280. Demais seguem em 331 px |
| Sem JS em rota dinâmica                               | Esqueleto permanente       | Mensagem e links                                         |
| Avatar com erro                                       | Ícone quebrado             | Inicial                                                  |
| 2 avaliações em desktop                               | Setas sem função           | Sem setas                                                |
| Navegador em inglês, primeiro acesso                  | Português                  | Inglês                                                   |
| Cadastur após o vencimento                            | Continuaria "regularizada" | Card e selo retirados (com JS)                           |

## 22. Performance

Laboratório local, build `disabled`, base e nova medidas na mesma sessão. Não são Core Web Vitals de produção.

| Lighthouse           | Base `dd81627` | Implementação                  |
| -------------------- | -------------- | ------------------------------ |
| Mobile PT, 5×: score | 0,94–0,98      | 0,95–0,97                      |
| Mobile PT: LCP       | 1,74–2,67 s    | 2,33–2,71 s                    |
| Mobile PT: TBT       | 95–158 ms      | 89–166 ms                      |
| Mobile EN, 3×        | —              | LCP 2,33–2,41 s; TBT 97–135 ms |
| Desktop, 3×          | 1,00           | 1,00 (PT e EN)                 |

- A mediana de LCP mobile ficou em 2,41 s na base e 2,34 s na implementação.
- **CLS pela troca de idioma:** até 0,012 em 390 px e 0,001 em 1440 px (base: 0).
- Bundle: sem mudança relevante (`/` 206 kB; destinos 205 → 206 kB). Rotas continuam estáticas.
- O TBT de 7260 ms visto na auditoria **não reapareceu** em nenhuma execução, base ou nova. A causa daquele valor não foi determinada.
- Observers criados são desconectados na desmontagem.

## 23. Regressões verificadas

Nenhuma encontrada em: hierarquia de headings, três cards e interação da PR #87, âncoras e item ativo do Header, links oficiais e analytics, mock bloqueado em produção, páginas de destino.

## 24. Pendências não solucionadas

| Pendência                                                                                    | Natureza                                 |
| -------------------------------------------------------------------------------------------- | ---------------------------------------- |
| Tradução de comentários                                                                      | Dependência da API / decisão de produto  |
| Autorização de republicação, atribuição, fotos, cache, quota, OAuth de produção, privacidade | Externa                                  |
| Confirmar se o limite visual de 6 linhas é aceito pela política do Google                    | Externa, antes de ligar avaliações reais |
| Renovação do Cadastur até 30/01/2027                                                         | Administrativa                           |
| Confirmar que os dois links apontam ao perfil oficial                                        | Proprietário                             |
| Flash em PT antes da troca de idioma                                                         | Arquitetural                             |
| Firefox, leitor de tela, dispositivo físico                                                  | QA                                       |
| `suporte em tempo real`                                                                      | Editorial, adiado                        |

## 25. Recomendações para homologação

1. Conferir o sobretítulo e a expansão de comentários em desktop e celular.
2. Abrir o site com o navegador em inglês e em espanhol, trocar o idioma e recarregar.
3. Clicar nos dois links oficiais e confirmar o perfil.
4. Validar com leitor de tela e Firefox, se forem requisitos de aceite.

## 26. Sugestões de atualização do backlog de refinamento

- **RF-002:** registrar idioma automático como entregue; manter tradução de comentários e SEO multilíngue em aberto.
- **Novo:** revisar `suporte em tempo real` junto das mensagens de atendimento.
- **Novo:** lembrete operacional do Cadastur antes de 30/01/2027.
- **Novo:** o alternador fixo `Página 1/2` cobre conteúdo em telas pequenas.
- **RF-004/RF-011:** extensão da seção permanece como estava.

## 27. Parecer técnico sobre a Issue #12

**Pronta para homologação, com pendências não bloqueantes.** Escopo e critérios de aceite estão atendidos, com a subheadline mantida como título dos depoimentos por decisão do proprietário. A integração real com o Google não foi homologada.

## 28. Parecer técnico sobre a Issue #37

**Pronta para homologação.** Os três cards, o empilhamento, a versão mobile/reduced motion e os gates atendem. Ressalva: a leitura por leitor de tela (item do escopo) foi coberta só por semântica, axe e teclado.

## 29. Preservação das configurações de produção

- Integração, OAuth, credenciais, flags, cache, quota e provider: sem alteração.
- Nenhum arquivo de ambiente criado ou editado.
- Ambiente de validação privada do proprietário não foi acessado, interrompido ou modificado.
- Testes locais apenas em `127.0.0.1`, com `disabled`, `mock` ou respostas sintéticas.
- Sem merge, sem push em `developer`/`main`, sem alteração de issues ou Projects.

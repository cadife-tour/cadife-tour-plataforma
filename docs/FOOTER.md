# Footer institucional (Issue #41)

Componente: `src/features/marketing/Footer/Footer.tsx`, renderizado em `src/app/layout.tsx`
para todas as rotas. Esta issue **consolidou** o trabalho das PRs #68 (CTA WhatsApp), #73 e
#74 (dados oficiais, Cadastur, links legais); não houve reconstrução.

## Critérios de aceite

| Critério                               | Estado                        | Evidência                                                                        |
| -------------------------------------- | ----------------------------- | -------------------------------------------------------------------------------- |
| Logo/nome CADIFE Tour sem distorção    | Atendido                      | `img` 32×32 com `object-contain`; teste de nome acessível e dimensões            |
| Assinatura "Desde 2020"                | Atendido (ver divergência)    | `institutionalInfo.foundedYear`; teste PT/EN/ES                                  |
| Telefone, e-mail, endereço oficiais    | Atendido                      | Lidos de `institutionalInfo`/`contactInfo`; endereço em `<address>`              |
| Política de Privacidade                | Atendido (dependência #47)    | Link externo `legalLinks.privacyPolicyUrl`, `noopener noreferrer`                |
| Preferências de Cookies                | Atendido (dependência #44)    | Link interno `/preferencias-de-cookies`                                          |
| CTA WhatsApp                           | Atendido                      | `WhatsAppCta source="footer"`; um único `whatsapp_conversion` por clique (teste) |
| Copyright                              | Atendido                      | Ano dinâmico (`new Date().getFullYear()`); teste com relógio simulado            |
| Responsivo                             | Atendido (emulação)           | 1/2/4 colunas; 0 overflow em 17 viewports × 4 rotas (Chromium) e 5 × 4 (WebKit)  |
| Acessibilidade                         | Parcial: sem validação manual | `<nav>` nomeado, `h2`, alvos 44px, contraste ≥ 7:1; sem teste com leitor de tela |
| i18n PT/EN/ES                          | Atendido no Footer            | Testes por idioma; `LocaleContext` global (#34) fora de escopo                   |
| Dados centralizados                    | Atendido                      | Nenhuma duplicação; mesma fonte da seção Contato                                 |
| Format, lint, typecheck, testes, build | Atendido                      | 249 testes passando; ver "Validação"                                             |

## Alterações desta issue

- **Wave 1:** `SocialIcon` (hoje em `src/shared/ui/SocialIcon`, ver abaixo) e navegação
  gerada de uma lista de âncoras reais.
- **Wave 2:** `<nav aria-labelledby>`, títulos `h2`, `<address>`, alvos de clique de 44px (antes
  18px), contraste (`foreground-subtle` 4,07:1 → `foreground-muted` 7,0:1, sem alterar tokens
  globais), quebra segura do e-mail, remoção da localização duplicada no rodapé.
- **Wave 3:** `src/test/issue-41-footer.test.tsx`.

## Compatibilidade com a PR #85

Após o review da #85, `SocialIcon` foi extraído para `src/shared/ui/SocialIcon` (import:
`@/shared/ui/SocialIcon`). Footer e `ContactSection` o consomem de forma independente (sem
acoplamento entre features; o Footer não o reexporta). SVGs, `className` padrão
(`h-3.5 w-3.5 shrink-0`) e `aria-hidden`/`focusable` foram preservados. `SocialNetworkId` permanece
em `src/content/types.ts` (única fonte; `shared/ui` já importa tipos de lá, como `WhatsAppCta`).
Testes: `src/test/shared-social-icon.test.tsx` e guarda em `issue-41-footer.test.tsx`.

Simulações descartáveis (sem push), a partir desta branch:

| Simulação                    | SHAs                                       | Resultado                                                          |
| ---------------------------- | ------------------------------------------ | ------------------------------------------------------------------ |
| + #85                        | `116822c`                                  | merge limpo; 261 testes; tsc ok                                    |
| + #84                        | `8f4a461`                                  | merge limpo; 258 testes                                            |
| + #83, #82, #84, #85 (ordem) | `1aef72d`, `afc7880`, `8f4a461`, `116822c` | `.gitignore` conflita entre as PRs                                 |
|                              |                                            | (resolvido por união); 326 testes, lint, tsc, build ok; 0 overflow |

O conflito de `.gitignore` é entre as PRs paralelas, não causado pela #41. Google Reviews ficou
desabilitado (sem variáveis de ambiente).

## Decisões e pendências

- **Slogan:** o Footer usa o texto da issue ("Uma experiência. Uma nova memória. Desde 2020."),
  enquanto o Hero usa "Uma nova experiência. Uma nova memória." e EN/ES do Footer traduzem "nova
  experiência". Texto de marca **não foi alterado**; pendente confirmação do responsável.
- **Política de Privacidade** é externa (`cadifetour.com/politicas/`) e não foi verificada
  online; a política própria pertence à #47, o consentimento à #44.
- **Endereço** exibido é o fiscal; não há atendimento presencial cadastrado.
- Link Cadastur aponta para o portal público; não valida o número individualmente.

## Validação

Gates: `format:check`, `lint`, `typecheck`, `test` (27 arquivos, 249 testes) e `build`, todos
aprovados antes e depois. Navegador: Chromium (17 larguras de 280 a 5120 px, incl. 568×320) e
WebKit (320, 390, 768, 1280, 1920) em `/`, `/home-2`, `/destinos/europa-classica` e
`/preferencias-de-cookies`. Antes: 10 de 14 links abaixo de 44px; depois: 1 (link Cadastur, ≥ 24px).

**Limitações:** Firefox indisponível no ambiente; emulação, não dispositivos físicos; zoom
200%/400% avaliado apenas por equivalência de reflow em 320 CSS px; DPR único; sem leitor de
tela; sem execução sem JavaScript (o Footer é SSR, mas não foi verificado em navegador).

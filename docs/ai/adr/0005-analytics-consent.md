# ADR 0005: Analytics Umami com consentimento local opt-in (Issue #44)

- **Status:** Accepted
- **Data:** 2026-12-19
- **Contexto:** Issue #44 (analytics, eventos de conversão e preferências de cookies)

## Contexto

O site é uma aplicação Next.js estática/SSG, sem backend ou banco de dados próprio, com público PT/EN/ES. Já existia a fachada tipada `trackEvent` em `src/core/analytics/index.ts`, mas com adaptadores duplos (Plausible/gtag) sem provedor configurado, sem carregamento de script, sem consentimento aplicado e com a página `/preferencias-de-cookies` apenas informativa.

A Política de Cookies vigente declara que ferramentas de análise são opcionais e ficam desativadas por padrão. A decisão de produto/privacidade foi implementar a **Rota A**: consentimento explícito (opt-in) para a categoria `analytics`, com registro local no navegador.

## Decisão

1. **Provedor:** adotar o **Umami** como primeiro provedor suportado, usando o tracker oficial e website ID público. A integração fica desligada por padrão quando `NEXT_PUBLIC_ANALYTICS_PROVIDER` não é `umami` ou quando falta `NEXT_PUBLIC_UMAMI_WEBSITE_ID`. O tracker pode vir do Umami Cloud (Hobby/Pro) ou de instância self-hosted via `NEXT_PUBLIC_UMAMI_SCRIPT_URL`/`NEXT_PUBLIC_UMAMI_HOST_URL`. Os adaptadores duplos `window.plausible`/`window.gtag` foram removidos da fachada.
2. **Consentimento local (Rota A):** o estado fica no `localStorage` de primeira parte com chave `cadife_consent`, versão de política (`CONSENT_POLICY_VERSION = 1`), escolhas booleanas por categoria (`preferences`, `analytics`, `marketing`) e `updatedAt`; a categoria `necessary` é sempre ativa e não é armazenada. O padrão é tudo negado. Registro inválido ou de versão anterior volta ao padrão negado.
3. **Banner e central próprios, sem nova dependência:** banner acessível (`ConsentBanner`) em todos os layouts com “Aceitar todos” e “Rejeitar não essenciais” com o mesmo peso visual e link para personalizar; `/preferencias-de-cookies` passa a ter toggles reais, salvar, aceitar/rejeitar e revogar. Todo o conteúdo fica em `src/content/cookieConsent.ts` e `src/content/cookiesPolicy.ts` (PT/EN/ES).
4. **Bloqueio e carregamento:** o script do Umami só é renderizado depois de `analytics` autorizado. `window.umamiConfig` usa `excludeSearch`, `excludeHash`, `saltRotation: "daily"`, `performance: false`, `errors: false` e `beforeSend` que retorna falso quando o consentimento é revogado. `trackEvent` também verifica configuração + consentimento + existência do tracker antes de enviar qualquer evento.
5. **Contrato de eventos:** mantida a allowlist fechada, sem PII, e adicionado `section_navigation` (`section_id`, `source`, `locale`) para medir cliques nas âncoras do Header/Footer.
6. **Documentação e limites:** a decisão e os limites ficam registrados em `docs/ANALYTICS_AND_COOKIES.md`; a validação jurídica da Política de Privacidade (#47) e a configuração do website ID/instância de produção são pendências operacionais, não alterando o modelo local adotado.

## Consequências

- **Positivas:** nenhum script de analytics ou evento é enviado antes do consentimento; preferências revisitáveis e revogáveis; zero dependência nova de produção; funciona em SSG/sem backend; controle total de i18n, acessibilidade e bundle; Umami self-hosted é MIT e o Cloud Hobby tem uso comercial gratuito, sem cobrança por excedente conforme documentação atual.
- **Negativas/limitações:** o registro de consentimento é local (não é prova server-side); não há geolocalização nem bloqueio genérico automático de scripts de terceiros; `performance: false`/`errors: false` desligam recursos automáticos do tracker (Core Web Vitals/erros ficam fora desta entrega); visitantes que rejeitam não são medidos; se o jurídico exigir prova robusta de consentimento, será necessário backend/CMP SaaS e nova decisão arquitetural.
- **Operação:** para ativar em produção é necessário definir o website ID/instância e confirmar a política de privacidade; sem essas variáveis o site continua funcionando com analytics desligado. A branch foi criada sobre a branch da PR #92 por compartilhar `SiteChrome`/layouts e deve ser rebased/coordenada antes de abrir PR para `developer`.

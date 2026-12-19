# Rascunho de Política de Privacidade (Issue #47) — alinhado à Issue #44

> **Status:** rascunho técnico para revisão e validação do responsável/DPO.
> Não é parecer jurídico nem texto aprovado para publicação. Campos marcados
> com `[CONFIRMAR]` dependem de decisão do proprietário/encarregado.
> Ao publicar, traduzir/revisar PT/EN/ES, definir data/versão e substituir o
> link externo do Footer pela rota ou documento aprovado.

## 1. Quem somos e contato

A CADIFE Tour é uma agência de turismo com sede em Joinville/SC, inscrita no
CNPJ 40.357.012/0001-92, que atua no planejamento e organização de viagens.
Para exercer direitos ou tirar dúvidas sobre privacidade, o canal oficial é
`contato@cadifetour.com` `[CONFIRMAR canal e eventual encarregado/DPO]`.

## 2. Dados e tecnologias utilizados hoje

| Tratamento                                                                    | Dados                                                                                                                                                                                                                                                                                                          | Para que serve                                                               | Base legal / escolha                                                       | Retenção e local                                                                                                                                                                            |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Preferência de idioma (`cadife_locale`, localStorage)                         | Código PT/EN/ES                                                                                                                                                                                                                                                                                                | Manter o idioma escolhido e o idioma da rota de destino                      | Preferência essencial de navegação; não identifica o usuário               | Até o usuário limpar o navegador; no dispositivo                                                                                                                                            |
| Registro de consentimento (`cadife_consent`, localStorage)                    | Categorias opcionais aceitas/recusadas, versão da política, data/hora                                                                                                                                                                                                                                          | Respeitar a escolha e demonstrar a decisão no próprio navegador              | Obrigação de registrar a escolha de privacidade; armazenamento necessário  | Até o usuário limpar o navegador ou a versão da política mudar; no dispositivo                                                                                                              |
| Métricas de visitas e eventos (Umami) — **somente se `analytics` autorizado** | Caminho/título da página, referrer, idioma do navegador, tela, dispositivo/navegador; eventos: cliques em WhatsApp (origem e destino), visualização de destino, abertura de FAQ, navegação entre seções, troca de idioma, cliques em avaliações do Google e status técnico da Hero (sem conteúdo de mensagens) | Entender uso do site, melhorar conteúdo e medir conversões de forma agregada | Consentimento (LGPD art. 7º, I e art. 8º); recusa mantém desativado        | `[CONFIRMAR plano Umami/self-host]: Cloud Hobby 6 meses; Cloud Pro 2 anos; self-host configurável`. Sem cookies; sessão anônima por hash com salt; preferência de localização `[CONFIRMAR]` |
| Hospedagem e segurança                                                        | IP, user-agent, data/hora, URL requisitada, logs técnicos do provedor                                                                                                                                                                                                                                          | Segurança, prevenção a abuso, operação e diagnóstico                         | Legítimo interesse/obrigação legal de segurança `[CONFIRMAR com jurídico]` | `[CONFIRMAR provedor de hospedagem, região e prazo de logs]`                                                                                                                                |
| Contato via WhatsApp                                                          | Número de telefone e conteúdo da mensagem enviada pelo próprio usuário; o site apenas abre um link `wa.me` com mensagem pré-preenchida (destino/assunto), editável                                                                                                                                             | Atender a solicitação de viagem                                              | Procedimento preliminar a pedido do titular / contrato                     | Fora do site, no WhatsApp/Meta e nos sistemas de atendimento da agência; `[CONFIRMAR política de retenção comercial]`                                                                       |
| Avaliações do Google (quando o modo público for autorizado)                   | Texto/autor/foto públicos de avaliações, se exibidos; avatares carregados do domínio do Google no navegador                                                                                                                                                                                                    | Prova social                                                                 | `[CONFIRMAR base legal e autorização de publicação]`                       | Seguir política do Google e `[CONFIRMAR prazo]`; atualmente desabilitado em produção                                                                                                        |

### Eventos de analytics permitidos

Os eventos são enviados somente depois de o usuário ativar `analytics` nas
preferências de cookies e usam uma allowlist fechada, sem PII:

- `whatsapp_conversion` — `cta_location`, `locale`, `destination` opcional;
- `destination_viewed` — `destination_id`, `locale`;
- `faq_toggle` — `question_id`, `locale`, `state`;
- `section_navigation` — `section_id`, `source`, `locale`;
- `language_change` — `from_locale`, `to_locale`;
- `google_reviews_clicked` e `google_write_review_clicked` — `locale`;
- `webgl_status` — `status`, `dpr`, `is_mobile`.

Não são enviados nome, e-mail, telefone, IP bruto, texto de mensagens do
WhatsApp, identificador de usuário ou dados de pagamento.

## 3. Cookies e armazenamento local

O site não usa cookies próprios de publicidade nem pixels de terceiros para
anúncios na versão atual. Utiliza:

- `cadife_locale` e `cadife_consent` no armazenamento local do navegador
  (essenciais para idioma e registro da escolha de privacidade);
- o script de analytics Umami, **carregado somente após consentimento** da
  categoria `analytics`, sem cookies;
- links externos para WhatsApp e eventualmente conteúdo/avatares do Google
  Reviews quando o modo público estiver autorizado.

O usuário pode revisar, alterar ou revogar a escolha a qualquer momento em
**Preferências de Cookies** (`/preferencias-de-cookies`). A recusa mantém as
categorias opcionais desligadas; a revogação impede novos envios de eventos.
A lista técnica completa de registros fica na Política de Cookies.

## 4. Compartilhamento e transferência internacional

- **Umami:** operador de analytics escolhido `[CONFIRMAR: Umami Cloud ou
instância self-hosted; país/região]`. Se Cloud, avaliar DPA e transferência
  internacional (LGPD arts. 33–36) conforme região contratada.
- **Hospedagem:** `[CONFIRMAR provedor, região e contrato/DPA]`.
- **WhatsApp/Meta e Google:** serviços de terceiros acionados apenas quando o
  usuário escolhe clicar no link ou quando avaliações públicas são habilitadas;
  sujeitos às políticas dos respectivos provedores.
- Não vendemos dados pessoais e não há rastreadores de publicidade ativos.

## 5. Direitos do titular (LGPD)

O titular pode solicitar confirmação, acesso, correção, anonimização,
bloqueio/eliminação, portabilidade, informação sobre compartilhamento e
revogação do consentimento, nos termos do art. 18 da LGPD, pelo canal de
contato acima. Para dados tratados exclusivamente no navegador, a limpeza do
armazenamento local e das preferências de cookies também é possível pelo
próprio usuário.

## 6. Segurança e atualizações

Adotamos minimização de dados, transmissão HTTPS na hospedagem de produção e
restrição de acesso aos sistemas. Esta política pode ser atualizada quando
provedores, tecnologias ou requisitos legais mudarem; a versão/data será
indicada e o consentimento será solicitado novamente quando a alteração exigir.

## 7. Pendências para validação antes da publicação (#47)

1. Confirmar encarregado/DPO e canal oficial de privacidade.
2. Confirmar provedor de hospedagem, região, retenção de logs e DPA.
3. Confirmar escolha/plano/região do Umami e retenção de analytics.
4. Confirmar base legal de logs de segurança e a redação jurídica final.
5. Definir a rota/documento interno da Política de Privacidade e revisar a
   Política de Cookies para não haver contradição.
6. Validar traduções EN/ES e registrar data/versão.

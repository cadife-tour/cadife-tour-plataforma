# Seção Contato (Issue #38)

## Arquitetura

- `src/features/marketing/ContactSection/ContactSection.tsx` — seção `#contato` (única âncora), `<section aria-labelledby>` com `h2`.
- `src/features/marketing/ContactSection/content.ts` — textos PT/EN/ES.
- `FaqAndCtaSection` mantém sua API pública (`phoneNumber`, agora com `locale`, `faq` e `contact` opcionais), o FAQ e o evento `faq_toggle`; renderiza `<ContactSection>` após o FAQ. A home usa os padrões sem props; as landings de destino injetam o FAQ e o CTA do destino pelo mesmo componente, sem duplicar markup.
- `ContactSection` aceita `locale`, `content` (sobretítulo, título, subtítulo e rótulo do CTA) e `cta` (`source`, `destination`, `destinationTitle`, `context`, `ariaLabel`); sem eles mantém a copy oficial e `source="faq_banner"` da home. Com override de `cta` e sem `ariaLabel` explícito, o nome acessível é composto pelo texto visível do CTA + aviso localizado de WhatsApp/nova aba, preservando WCAG 2.5.3 (Label in Name). O fallback por e-mail e os canais oficiais permanecem compartilhados.
- Ícones sociais: `SocialIcon` compartilhado em `src/shared/ui/SocialIcon` (extraído do Footer após o review da PR #85 para eliminar o acoplamento entre features; `SocialNetworkId` segue em `src/content/types.ts`). O Footer não foi alterado além do import.

## Dados e canais

- Redes, e-mail e WhatsApp vêm de `institutionalInfo` / `contactInfo` (`src/content/data.ts`). Nenhuma URL nova foi criada.
- CTA: `WhatsAppCta` com `source="faq_banner"` (mantido para preservar o contrato de analytics e a mensagem contextual existente). Evento: `whatsapp_conversion { cta_location, locale }`, sem PII.
- Sem WhatsApp configurado: CTA principal vira `mailto:` (fallback preservado) e não há promessa de WhatsApp no texto.
- Copy sem horários, prazos, promoções ou garantias.

## Background

Reutiliza `public/assets/hero/andes-still.webp` (asset oficial já presente no repositório, sem novo peso), via `next/image` `fill`, `loading="lazy"`, `sizes="100vw"`, `alt=""` (decorativo), com gradiente de proteção sobre `bg-brand-dark` (fallback sem imagem).
**Pendência:** substituir por fotografia dedicada validada pela agência (`CONTACT_BACKGROUND_SRC`).

## Acessibilidade e responsividade

Alvos ≥ 44 px, foco visível branco, links externos com `rel="noopener noreferrer"` e nome acessível com aviso de nova aba, `Reveal` respeita reduced motion, alturas fluidas (padding), `Container size="md"`.

## Validação

- Testes: `src/test/issue-38-contact-section.test.tsx`; teste existente de `whatsapp-cta-issue-33` atualizado para o novo rótulo do CTA ("Fale com a CADIFE Tour").
- Navegador (Playwright, Chromium e WebKit, emulação local sobre `next start`): 280–5120 px selecionados, PT/EN/ES em 390 e 1440, sem overflow horizontal, âncora única, alvos ≥ 44 px.

## Limitações

Não medidos: LCP/CLS, Firefox, dispositivos físicos, zoom 400 %, leitores de tela, auditoria de contraste automatizada. Simulação combinada com as PRs #82/#83/#84 não executada.

import type { Locale } from "@/content/types";

export interface ContactCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  subtitleFallback: string;
  cta: string;
  ctaAria: string;
  humanMessage: string;
  channelsTitle: string;
  emailLabel: string;
  emailCta: string;
  emailAria: (email: string) => string;
  emailSubject: string;
  socialTitle: string;
  socialAria: (name: string) => string;
}

/** Textos localizados da seção de Contato (Issue #38). Sem horários, prazos ou garantias. */
export const contactCopy: Record<Locale, ContactCopy> = {
  pt: {
    eyebrow: "Uma nova experiência, uma nova memória.",
    title: "Sua próxima memória começa aqui.",
    subtitle:
      "Cada viagem começa com uma conversa. Conte seus planos à nossa equipe e descubra como podemos transformar seu próximo destino em uma experiência única.",
    subtitleFallback:
      "Cada viagem começa com uma conversa. Escreva para nossa equipe e conte seus planos para o próximo destino.",
    cta: "Fale com a CADIFE Tour",
    ctaAria: "Fale com a CADIFE Tour no WhatsApp (abre em nova aba)",
    humanMessage: "Atendimento humano em Joinville para todo o Brasil.",
    channelsTitle: "Outros canais",
    emailLabel: "E-mail",
    emailCta: "Falar com Consultor por E-mail",
    emailAria: (email) => `Falar com Consultor por E-mail — ${email}`,
    emailSubject: "Planejamento de Roteiro Personalizado — CADIFE Tour",
    socialTitle: "Acompanhe a CADIFE Tour",
    socialAria: (name) => `${name} da CADIFE Tour (abre em nova aba)`,
  },
  en: {
    eyebrow: "A new experience, a new memory.",
    title: "Your next memory starts here.",
    subtitle:
      "Every journey begins with a conversation. Tell our team your plans and discover how we can turn your next destination into a unique experience.",
    subtitleFallback:
      "Every journey begins with a conversation. Write to our team and tell us about your plans for your next destination.",
    cta: "Talk to CADIFE Tour",
    ctaAria: "Talk to CADIFE Tour on WhatsApp (opens in new tab)",
    humanMessage: "Personal, human service in Joinville for all of Brazil.",
    channelsTitle: "Other channels",
    emailLabel: "Email",
    emailCta: "Contact Advisor by Email",
    emailAria: (email) => `Contact Advisor by Email — ${email}`,
    emailSubject: "Travel Itinerary Inquiry — CADIFE Tour",
    socialTitle: "Follow CADIFE Tour",
    socialAria: (name) => `CADIFE Tour on ${name} (opens in new tab)`,
  },
  es: {
    eyebrow: "Una nueva experiencia, un nuevo recuerdo.",
    title: "Tu próximo recuerdo empieza aquí.",
    subtitle:
      "Cada viaje comienza con una conversación. Cuéntale tus planes a nuestro equipo y descubre cómo podemos convertir tu próximo destino en una experiencia única.",
    subtitleFallback:
      "Cada viaje comienza con una conversación. Escribe a nuestro equipo y cuéntanos tus planes para tu próximo destino.",
    cta: "Habla con CADIFE Tour",
    ctaAria: "Habla con CADIFE Tour por WhatsApp (abre en nueva pestaña)",
    humanMessage: "Atención humana en Joinville para todo Brasil.",
    channelsTitle: "Otros canales",
    emailLabel: "Correo",
    emailCta: "Contactar Asesor por Correo",
    emailAria: (email) => `Contactar Asesor por Correo — ${email}`,
    emailSubject: "Consulta de Itinerario de Viaje — CADIFE Tour",
    socialTitle: "Sigue a CADIFE Tour",
    socialAria: (name) => `CADIFE Tour en ${name} (abre en nueva pestaña)`,
  },
};

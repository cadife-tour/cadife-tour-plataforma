export type Locale = "pt" | "en" | "es";

export interface DestinationItem {
  id: string;
  slug: string;
  category: "culture" | "nature" | "cruise" | "custom";
  title: Record<Locale, string>;
  subtitle: Record<Locale, string>;
  description: Record<Locale, string>;
  highlights: Record<Locale, string[]>;
  imageRef: string;
  /** Identificador de contexto para parametrização do WhatsApp */
  whatsappContextId: string;
  /** Marcação de integridade: indica se todos os dados comerciais foram homologados */
  isCommercialDetailsPending?: boolean;
}

export interface AgencyValueItem {
  title: Record<Locale, string>;
  description: Record<Locale, string>;
}

/**
 * Copy institucional da seção Sobre Nós (Issue #39).
 *
 * A história usa apenas fatos já validados no projeto (fundação em 2020 e
 * atendimento de Joinville para todo o Brasil). Missão e visão são propostas
 * editoriais pendentes de validação institucional, registradas em
 * `docs/ABOUT_SECTION.md`. A origem do nome não é exibida até ser validada.
 */
export interface InstitutionalCopy {
  eyebrow: string;
  title: string;
  history: string;
  missionLabel: string;
  mission: string;
  visionLabel: string;
  vision: string;
  valuesLabel: string;
}

export interface HowItWorksStep {
  stepNumber: number;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
}

export interface FaqItem {
  question: Record<Locale, string>;
  answer: Record<Locale, string>;
}

export type SocialNetworkId = "instagram" | "facebook" | "tiktok" | "youtube";

export interface SocialLink {
  id: SocialNetworkId;
  name: string;
  url: string;
  handle: string;
}

export interface FiscalAddress {
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  formattedLine1: string;
  formattedLine2: string;
  formattedFull: string;
}

export interface CadasturRegistration {
  number: string;
  providerName: string;
  activity: Record<Locale, string>;
  validFrom: string;
  validUntil: string;
  issuedAt: string;
  verificationUrl: string;
  isPending: boolean;
}

export interface LegalLinks {
  privacyPolicyUrl: string;
  cookiePreferencesUrl: string;
}

export interface InstitutionalInfo {
  brandName: string;
  foundedYear: number;
  cnpj: string;
  municipalRegistration: string;
  cadastur: CadasturRegistration;
  fiscalAddress: FiscalAddress;
  whatsapp: {
    raw: string;
    formatted: string;
  };
  email: string;
  socialLinks: SocialLink[];
  legalLinks: LegalLinks;
}

export interface ContactInfo {
  whatsappNumber?: string;
  whatsappDisplay?: string;
  isWhatsappNumberPending?: boolean;
  email: string;
  address?: string;
  cnpj?: string;
  municipalRegistration?: string;
  cadasturNumber?: string;
  cadasturVerificationUrl?: string;
  isCadasturPending?: boolean;
  googleReviewsUrl: string;
  googleWriteReviewUrl: string;
}

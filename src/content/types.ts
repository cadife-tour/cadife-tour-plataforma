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
 * Fatos fornecidos pelo proprietário: início da trajetória no turismo em 2012,
 * fundação da agência em 2020, origem do nome (CA + DI + FE + Tour), atuação
 * B2C/B2B e modelo multibandeiras. A redação de história, missão, visão e
 * valores permanece como proposta até homologação institucional.
 */
export interface InstitutionalTimelineItem {
  year?: string;
  title: string;
  description: string;
}

export interface InstitutionalNamePart {
  token: string;
  label: string;
}

export interface InstitutionalValue {
  title: string;
  description: string;
}

export interface InstitutionalCopy {
  eyebrow: string;
  title: string;
  intro: string;
  historyTitle: string;
  history: string;
  timeline: InstitutionalTimelineItem[];
  nameTitle: string;
  nameParts: InstitutionalNamePart[];
  nameSummary: string;
  missionLabel: string;
  mission: string;
  visionLabel: string;
  vision: string;
  valuesTitle: string;
  valuesIntro: string;
  values: InstitutionalValue[];
  differentialsTitle: string;
  differentialsIntro: string;
  workingTitle: string;
  workingIntro: string;
  b2cTitle: string;
  b2cDescription: string;
  b2cItems: string[];
  b2bTitle: string;
  b2bDescription: string;
  b2bItems: string[];
  independenceTitle: string;
  independence: string;
  closing: string;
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

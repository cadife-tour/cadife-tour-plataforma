import type { Locale } from "./types";

export interface CookieConsentCopy {
  bannerAria: string;
  bannerTitle: string;
  bannerDescription: string;
  acceptAll: string;
  rejectAll: string;
  customize: string;
  preferencesTitle: string;
  preferencesDescription: string;
  savePreferences: string;
  savedMessage: string;
  saveErrorMessage: string;
  alwaysActive: string;
  active: string;
  inactive: string;
  preferencesToggleLabel: (title: string) => string;
}

/** Textos do banner e da central de preferências (Issue #44). */
export const cookieConsentCopy: Record<Locale, CookieConsentCopy> = {
  pt: {
    bannerAria: "Aviso de cookies e privacidade",
    bannerTitle: "Sua privacidade",
    bannerDescription:
      "Usamos apenas o essencial por padrão. Com sua autorização, podemos ativar ferramentas de análise para entender como o site é usado e melhorar a experiência.",
    acceptAll: "Aceitar todos",
    rejectAll: "Rejeitar não essenciais",
    customize: "Personalizar preferências",
    preferencesTitle: "Suas preferências de cookies",
    preferencesDescription:
      "Escolha quais categorias opcionais podem ser ativadas. As escolhas ficam salvas neste navegador e podem ser alteradas quando você quiser.",
    savePreferences: "Salvar preferências",
    savedMessage: "Preferências salvas.",
    saveErrorMessage:
      "Não foi possível salvar neste navegador. A escolha vale apenas nesta página; verifique se o armazenamento local está liberado.",
    alwaysActive: "Sempre ativo",
    active: "Ativo",
    inactive: "Desativado",
    preferencesToggleLabel: (title) => `Permitir ${title}`,
  },
  en: {
    bannerAria: "Cookie and privacy notice",
    bannerTitle: "Your privacy",
    bannerDescription:
      "We use only essential storage by default. With your permission, we can enable analytics tools to understand how the site is used and improve your experience.",
    acceptAll: "Accept all",
    rejectAll: "Reject non-essential",
    customize: "Customize preferences",
    preferencesTitle: "Your cookie preferences",
    preferencesDescription:
      "Choose which optional categories may be enabled. Your choices are saved in this browser and can be changed at any time.",
    savePreferences: "Save preferences",
    savedMessage: "Preferences saved.",
    saveErrorMessage:
      "We could not save in this browser. Your choice applies only on this page; check whether local storage is enabled.",
    alwaysActive: "Always active",
    active: "Active",
    inactive: "Disabled",
    preferencesToggleLabel: (title) => `Allow ${title}`,
  },
  es: {
    bannerAria: "Aviso de cookies y privacidad",
    bannerTitle: "Su privacidad",
    bannerDescription:
      "Utilizamos solo el almacenamiento esencial por defecto. Con su autorización, podemos activar herramientas de análisis para entender cómo se usa el sitio y mejorar la experiencia.",
    acceptAll: "Aceptar todos",
    rejectAll: "Rechazar no esenciales",
    customize: "Personalizar preferencias",
    preferencesTitle: "Sus preferencias de cookies",
    preferencesDescription:
      "Elija qué categorías opcionales pueden activarse. Las elecciones se guardan en este navegador y pueden modificarse cuando quiera.",
    savePreferences: "Guardar preferencias",
    savedMessage: "Preferencias guardadas.",
    saveErrorMessage:
      "No fue posible guardar en este navegador. La elección solo vale en esta página; compruebe si el almacenamiento local está habilitado.",
    alwaysActive: "Siempre activo",
    active: "Activo",
    inactive: "Desactivado",
    preferencesToggleLabel: (title) => `Permitir ${title}`,
  },
};

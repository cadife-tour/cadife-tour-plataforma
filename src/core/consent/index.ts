/**
 * Consentimento local de cookies/analytics (Issue #44, Rota A).
 *
 * Padrão negado para todas as categorias opcionais. O registro fica apenas no
 * navegador (localStorage), sem PII, com versão de política e data da escolha.
 * `necessary` não é armazenada porque é sempre permitida.
 */

export type OptionalConsentCategory = "preferences" | "analytics" | "marketing";

export interface ConsentChoices {
  preferences: boolean;
  analytics: boolean;
  marketing: boolean;
}

export interface ConsentRecord {
  version: number;
  choices: ConsentChoices;
  updatedAt: string;
}

export const CONSENT_POLICY_VERSION = 1;
export const CONSENT_STORAGE_KEY = "cadife_consent";

export const OPTIONAL_CONSENT_CATEGORIES: readonly OptionalConsentCategory[] = [
  "preferences",
  "analytics",
  "marketing",
] as const;

export const DEFAULT_CONSENT_CHOICES: Readonly<ConsentChoices> = Object.freeze({
  preferences: false,
  analytics: false,
  marketing: false,
});

const CONSENT_CHANGE_EVENT = "cadife:consent-change";

function isOptionalCategory(value: unknown): value is OptionalConsentCategory {
  return value === "preferences" || value === "analytics" || value === "marketing";
}

export function isOptionalConsentCategory(value: unknown): value is OptionalConsentCategory {
  return isOptionalCategory(value);
}

function normalizeChoices(choices: Partial<ConsentChoices> | undefined): ConsentChoices {
  return {
    preferences: choices?.preferences === true,
    analytics: choices?.analytics === true,
    marketing: choices?.marketing === true,
  };
}

function parseConsent(raw: string | null): ConsentRecord | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const candidate = parsed as Record<string, unknown>;
    if (candidate.version !== CONSENT_POLICY_VERSION) return null;
    if (typeof candidate.updatedAt !== "string") return null;
    if (!candidate.choices || typeof candidate.choices !== "object") return null;
    const choices = candidate.choices as Record<string, unknown>;
    if (
      typeof choices.preferences !== "boolean" ||
      typeof choices.analytics !== "boolean" ||
      typeof choices.marketing !== "boolean"
    ) {
      return null;
    }
    return {
      version: CONSENT_POLICY_VERSION,
      choices: {
        preferences: choices.preferences,
        analytics: choices.analytics,
        marketing: choices.marketing,
      },
      updatedAt: candidate.updatedAt,
    };
  } catch {
    return null;
  }
}

function storage(): Storage | null {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function notifyConsentChange(): void {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
  } catch {
    // Ambientes sem Event/CustomEvent continuam funcionando sem notificação.
  }
}

export function readConsent(): ConsentRecord | null {
  const store = storage();
  if (!store) return null;
  try {
    return parseConsent(store.getItem(CONSENT_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function getConsentChoices(): ConsentChoices {
  return readConsent()?.choices ?? { ...DEFAULT_CONSENT_CHOICES };
}

export function saveConsent(choices: Partial<ConsentChoices>): ConsentRecord {
  const record: ConsentRecord = {
    version: CONSENT_POLICY_VERSION,
    choices: normalizeChoices(choices),
    updatedAt: new Date().toISOString(),
  };
  const store = storage();
  if (store) {
    try {
      store.setItem(CONSENT_STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Storage bloqueado: o consentimento não persiste e o padrão seguro continua negado.
    }
  }
  notifyConsentChange();
  return record;
}

export function acceptAllConsent(): ConsentRecord {
  return saveConsent({ preferences: true, analytics: true, marketing: true });
}

export function rejectAllConsent(): ConsentRecord {
  return saveConsent({ preferences: false, analytics: false, marketing: false });
}

export function clearConsent(): void {
  const store = storage();
  if (store) {
    try {
      store.removeItem(CONSENT_STORAGE_KEY);
    } catch {
      // Sem storage, não há registro persistido para remover.
    }
  }
  notifyConsentChange();
}

export function hasConsent(category: OptionalConsentCategory): boolean {
  return readConsent()?.choices[category] === true;
}

export function hasAnalyticsConsent(): boolean {
  return hasConsent("analytics");
}

export function subscribeConsent(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === CONSENT_STORAGE_KEY || event.key === null) listener();
  };
  window.addEventListener(CONSENT_CHANGE_EVENT, listener);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CONSENT_CHANGE_EVENT, listener);
    window.removeEventListener("storage", onStorage);
  };
}

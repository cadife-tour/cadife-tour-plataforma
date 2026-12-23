/**
 * Consentimento local de cookies/analytics (Issue #44, Rota A).
 *
 * Padrão negado para todas as categorias opcionais. O registro fica apenas no
 * navegador (localStorage), sem PII, com versão de política e data da escolha.
 * `necessary` não é armazenada porque é sempre permitida.
 *
 * Se o navegador bloquear ou recusar a gravação, a escolha continua valendo na
 * memória para esta página (inclusive uma revogação), e o resultado informa
 * `persisted: false` para a interface avisar que não houve persistência.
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

export interface ConsentWriteResult {
  record: ConsentRecord;
  /** true somente quando o registro foi lido de volta do armazenamento. */
  persisted: boolean;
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

/** undefined = sem override; null = limpo só na memória; registro = gravação falhou. */
let memoryConsent: ConsentRecord | null | undefined;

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

function persistRecord(record: ConsentRecord): boolean {
  const store = storage();
  if (!store) return false;
  const serialized = JSON.stringify(record);
  try {
    store.setItem(CONSENT_STORAGE_KEY, serialized);
    if (store.getItem(CONSENT_STORAGE_KEY) === serialized) return true;
  } catch {
    // Abaixo tentamos remover o registro antigo para que o padrão negado valha
    // no próximo carregamento, mesmo sem conseguir salvar a nova escolha.
  }
  try {
    store.removeItem(CONSENT_STORAGE_KEY);
  } catch {
    // Storage totalmente indisponível: resta o override em memória desta página.
  }
  return false;
}

export function readConsent(): ConsentRecord | null {
  if (memoryConsent !== undefined) return memoryConsent;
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

export function saveConsent(choices: Partial<ConsentChoices>): ConsentWriteResult {
  const record: ConsentRecord = {
    version: CONSENT_POLICY_VERSION,
    choices: normalizeChoices(choices),
    updatedAt: new Date().toISOString(),
  };
  const persisted = persistRecord(record);
  // Em falha de gravação a escolha continua valendo para a página atual —
  // em especial uma revogação nunca fica desfazendo o bloqueio neste carregamento.
  memoryConsent = persisted ? undefined : record;
  notifyConsentChange();
  return { record, persisted };
}

export function acceptAllConsent(): ConsentWriteResult {
  return saveConsent({ preferences: true, analytics: true, marketing: true });
}

export function rejectAllConsent(): ConsentWriteResult {
  return saveConsent({ preferences: false, analytics: false, marketing: false });
}

export function clearConsent(): void {
  const store = storage();
  let removed = false;
  if (store) {
    try {
      store.removeItem(CONSENT_STORAGE_KEY);
      removed = true;
    } catch {
      // Storage indisponível: o override em memória garante o padrão negado.
    }
  }
  memoryConsent = removed ? undefined : null;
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
    if (event.key === CONSENT_STORAGE_KEY || event.key === null) {
      // Outra aba alterou o registro: ele passa a ser a fonte de verdade.
      memoryConsent = undefined;
      listener();
    }
  };
  window.addEventListener(CONSENT_CHANGE_EVENT, listener);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CONSENT_CHANGE_EVENT, listener);
    window.removeEventListener("storage", onStorage);
  };
}

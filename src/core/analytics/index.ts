import type { Locale } from "@/content/types";
import { hasAnalyticsConsent } from "@/core/consent";
import { getAnalyticsConfig } from "./config";

/**
 * Contrato estrito e fechado de eventos de telemetria da CADIFE Tour.
 *
 * Princípios invioláveis:
 * 1. Zero PII (sem nomes, telefones, IPs ou mensagens pessoais).
 * 2. Tipagem estrita: impede eventos ou payloads arbitrários em compile-time.
 * 3. Privacy-First: responde "qual ação comercial ocorreu" e não "quem é o usuário".
 * 4. Rota A: nada é enviado antes do consentimento da categoria `analytics`.
 */
export type AnalyticsEventMap = {
  /** Evento central de negócio disparado em cliques de WhatsApp */
  whatsapp_conversion: {
    destination?: string;
    cta_location: string;
    locale: Locale;
  };

  /** Mede atenção visual a cards de destinos via IntersectionObserver */
  destination_viewed: {
    destination_id: string;
    locale: Locale;
  };

  /** Mede dúvidas e fricções abertas/fechadas no FAQ */
  faq_toggle: {
    question_id: string;
    locale: Locale;
    state: "opened" | "closed";
  };

  /** Mede navegação intencional entre seções (Header/Footer) */
  section_navigation: {
    section_id: string;
    source: "header" | "footer";
    locale: Locale;
  };

  /** Mede alternância intencional de idioma pelo usuário */
  language_change: {
    from_locale: Locale;
    to_locale: Locale;
  };

  /** Mede consulta à prova social externa antes da tomada de decisão */
  google_reviews_clicked: {
    locale: Locale;
  };

  /** Mede a intenção de escrever uma nova avaliação no Google */
  google_write_review_clicked: {
    locale: Locale;
  };

  /** Telemetria técnica do status de inicialização/fallback da camada visual */
  webgl_status: {
    status:
      | "active"
      | "fallback_reduced_motion"
      | "fallback_save_data"
      | "fallback_low_power"
      | "fallback_no_webgl"
      | "fallback_error";
    dpr?: number;
    is_mobile?: boolean;
  };
};

export type AnalyticsEventName = keyof AnalyticsEventMap;

interface UmamiWindow extends Window {
  umami?: {
    track?: (eventName?: string | Record<string, unknown>, data?: Record<string, unknown>) => void;
  };
}

/**
 * Fachada central de telemetria privacy-first.
 *
 * Envia apenas para o provedor configurado (atualmente Umami) e somente depois
 * de `analytics` estar autorizado no consentimento local. Falhas nunca
 * interrompem a navegação.
 */
export function trackEvent<K extends AnalyticsEventName>(
  event: K,
  payload: AnalyticsEventMap[K]
): void {
  try {
    if (typeof window === "undefined") return;
    if (!getAnalyticsConfig()) return;
    if (!hasAnalyticsConsent()) return;

    const tracker = (window as UmamiWindow).umami;
    if (typeof tracker?.track !== "function") return;

    if (process.env.NODE_ENV === "development") {
      console.info(`[Telemetry Event: ${event}]`, payload);
    }

    tracker.track(event, payload as unknown as Record<string, unknown>);
  } catch {
    // Falha silenciosa total: a navegação do usuário nunca é interrompida.
  }
}

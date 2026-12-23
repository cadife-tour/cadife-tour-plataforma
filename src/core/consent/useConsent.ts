"use client";

import { useCallback, useEffect, useState } from "react";
import {
  DEFAULT_CONSENT_CHOICES,
  acceptAllConsent,
  clearConsent,
  readConsent,
  rejectAllConsent,
  saveConsent,
  subscribeConsent,
  type ConsentChoices,
  type ConsentRecord,
  type ConsentWriteResult,
} from "./index";

export interface UseConsentResult {
  /** false no HTML estático e na primeira renderização do cliente. */
  hydrated: boolean;
  record: ConsentRecord | null;
  choices: ConsentChoices;
  save: (choices: Partial<ConsentChoices>) => ConsentWriteResult;
  acceptAll: () => ConsentWriteResult;
  rejectAll: () => ConsentWriteResult;
  clear: () => void;
}

export function useConsent(): UseConsentResult {
  const [record, setRecord] = useState<ConsentRecord | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const sync = () => setRecord(readConsent());
    sync();
    setHydrated(true);
    return subscribeConsent(sync);
  }, []);

  const save = useCallback((choices: Partial<ConsentChoices>) => {
    const result = saveConsent(choices);
    setRecord(result.record);
    return result;
  }, []);

  const acceptAll = useCallback(() => {
    const result = acceptAllConsent();
    setRecord(result.record);
    return result;
  }, []);

  const rejectAll = useCallback(() => {
    const result = rejectAllConsent();
    setRecord(result.record);
    return result;
  }, []);

  const clear = useCallback(() => {
    clearConsent();
    setRecord(null);
  }, []);

  return {
    hydrated,
    record,
    choices: record?.choices ?? { ...DEFAULT_CONSENT_CHOICES },
    save,
    acceptAll,
    rejectAll,
    clear,
  };
}

"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { isCadasturValid } from "@/content/cadastur";
import { contactInfo, institutionalInfo } from "@/content/data";
import type { Locale } from "@/content/types";
import { Reveal } from "@/shared/motion";

/** Formata uma data ISO `YYYY-MM-DD` no padrão esperado pelo locale sem deslocamento de fuso. */
function formatCadasturDate(isoDate: string, locale: Locale): string {
  const [year, month, day] = isoDate.split("-");
  if (!year || !month || !day) return isoDate;
  if (locale === "en") {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(Date.UTC(Number(year), Number(month) - 1, Number(day))));
  }
  return `${day}/${month}/${year}`;
}

const cadasturLabels = {
  pt: {
    cadasturPendingNotice: "[Registro CADASTUR formal em processo de homologação cadastral]",
    cadasturVerifiedLabel: "Agência regularizada no Cadastur (Ministério do Turismo)",
    cadasturValidity: (from: string, until: string) => `Validade ${from} a ${until}`,
    cadasturVerifyLink: "Consultar autenticidade no Cadastur",
    cadasturVerifyAria: (number: string) =>
      `Consultar autenticidade no Cadastur: registro ${number} no site oficial (abre em nova aba)`,
    officialCardTitle: "CADIFE Tour Oficial",
    officialCardDescription:
      "Atuamos como agência de turismo formalmente cadastrada e regularizada junto ao Ministério do Turismo, seguindo as normas oficiais do setor.",
    cadasturSealAlt: (number: string) =>
      `Selo oficial Cadastur da CADIFE Tour — registro ${number}`,
  },
  en: {
    cadasturPendingNotice: "[Official regulatory registration under verification]",
    cadasturVerifiedLabel: "Officially registered on Cadastur (Brazilian Ministry of Tourism)",
    cadasturValidity: (from: string, until: string) => `Valid from ${from} to ${until}`,
    cadasturVerifyLink: "Verify on Cadastur",
    cadasturVerifyAria: (number: string) =>
      `Verify on Cadastur: registration ${number} on the official portal (opens in new tab)`,
    officialCardTitle: "CADIFE Tour Official",
    officialCardDescription:
      "We operate as a travel agency formally registered with the Brazilian Ministry of Tourism, following official industry regulations.",
    cadasturSealAlt: (number: string) =>
      `Official Cadastur seal for CADIFE Tour — registration ${number}`,
  },
  es: {
    cadasturPendingNotice: "[Registro regulatorio oficial en proceso de verificación]",
    cadasturVerifiedLabel: "Agencia registrada en Cadastur (Ministerio de Turismo de Brasil)",
    cadasturValidity: (from: string, until: string) => `Vigencia ${from} al ${until}`,
    cadasturVerifyLink: "Verificar en Cadastur",
    cadasturVerifyAria: (number: string) =>
      `Verificar en Cadastur: registro ${number} en el sitio oficial (abre en nueva pestaña)`,
    officialCardTitle: "CADIFE Tour Oficial",
    officialCardDescription:
      "Operamos como agencia de turismo formalmente registrada ante el Ministerio de Turismo de Brasil, cumpliendo las normas oficiales del sector.",
    cadasturSealAlt: (number: string) =>
      `Sello oficial Cadastur de CADIFE Tour — registro ${number}`,
  },
};

export interface CadasturOfficialCardProps {
  locale: Locale;
}

/**
 * Card CADIFE Tour Oficial + selo Cadastur (Issue #40).
 *
 * Extraído de `AboutAndTrustSection` para ser reutilizado na home e no bloco
 * de confiança das landings de destino, preservando a mesma regra de validade.
 */
export function CadasturOfficialCard({ locale }: CadasturOfficialCardProps) {
  const t = cadasturLabels[locale] || cadasturLabels.pt;
  // Conferido no navegador: a página estática pode seguir no ar depois do vencimento.
  const [cadasturLapsed, setCadasturLapsed] = useState(false);
  useEffect(
    () =>
      setCadasturLapsed(
        !isCadasturValid(
          institutionalInfo.cadastur.validFrom,
          institutionalInfo.cadastur.validUntil
        )
      ),
    []
  );

  if (contactInfo.isCadasturPending) {
    return (
      <p className="mt-8 text-center text-xs text-foreground-muted">{t.cadasturPendingNotice}</p>
    );
  }

  if (cadasturLapsed) return null;

  return (
    <Reveal>
      <article
        aria-labelledby="cadife-official-heading"
        className="mt-10 rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-8"
      >
        <div className="grid items-center gap-8 md:grid-cols-12">
          <div className="space-y-4 text-center md:col-span-8 md:text-left">
            <div className="flex items-center justify-center gap-3 md:justify-start">
              <span className="h-0.5 w-8 bg-brand-primary" aria-hidden="true" />
              <h3
                id="cadife-official-heading"
                className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl"
              >
                {t.officialCardTitle}
              </h3>
            </div>

            <p className="max-w-2xl text-sm leading-relaxed text-foreground-muted sm:text-base">
              {t.officialCardDescription}
            </p>

            <div className="space-y-1 border-t border-border/60 pt-4 text-xs text-foreground-muted sm:text-sm">
              <p className="font-semibold text-foreground">
                {t.cadasturVerifiedLabel}: {institutionalInfo.cadastur.number}
              </p>
              <p className="text-foreground-muted">
                {institutionalInfo.cadastur.providerName} •{" "}
                {institutionalInfo.cadastur.activity[locale] ||
                  institutionalInfo.cadastur.activity.pt}{" "}
                •{" "}
                {t.cadasturValidity(
                  formatCadasturDate(institutionalInfo.cadastur.validFrom, locale),
                  formatCadasturDate(institutionalInfo.cadastur.validUntil, locale)
                )}
              </p>
            </div>

            <div className="pt-1">
              <a
                href={institutionalInfo.cadastur.verificationUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.cadasturVerifyAria(institutionalInfo.cadastur.number)}
                className="inline-flex items-center rounded py-1 text-sm font-semibold text-brand-accent-text underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus"
              >
                {t.cadasturVerifyLink}
                <span aria-hidden="true">&nbsp;→</span>
              </a>
            </div>
          </div>

          <div className="flex justify-center md:col-span-4 md:justify-end">
            <figure className="w-full max-w-[220px] sm:max-w-[240px]">
              <Image
                src="/assets/brand/selo-cadastur.webp"
                alt={t.cadasturSealAlt(institutionalInfo.cadastur.number)}
                width={480}
                height={663}
                sizes="(max-width: 768px) 220px, 240px"
                className="h-auto w-full rounded-lg border border-border/60 bg-white shadow-sm"
              />
            </figure>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

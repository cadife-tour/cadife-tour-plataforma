/**
 * Válido até o fim do dia `validUntil` (inclusive) no fuso de Brasília.
 * Data ausente ou malformada conta como não comprovada.
 */
export function isCadasturValid(validUntil: string | undefined, now: Date = new Date()): boolean {
  if (!validUntil || !/^\d{4}-\d{2}-\d{2}$/.test(validUntil)) return false;
  if (Number.isNaN(Date.parse(validUntil))) return false;

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)!.value;

  return `${get("year")}-${get("month")}-${get("day")}` <= validUntil;
}

/** Data ISO `YYYY-MM-DD` que existe de fato no calendário gregoriano (sem depender de Date.parse). */
function isRealIsoDate(value: string | undefined): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y = 0, m = 0, d = 0] = value.split("-").map(Number);
  const probe = new Date(Date.UTC(y, m - 1, d));
  return probe.getUTCFullYear() === y && probe.getUTCMonth() === m - 1 && probe.getUTCDate() === d;
}

/**
 * Vigência comprovada somente se `validFrom <= hoje (Brasília) <= validUntil`, ambos inclusivos.
 * Datas ausentes, malformadas, inexistentes, intervalo invertido ou `now` inválido: não comprovada.
 */
export function isCadasturValid(
  validFrom: string | undefined,
  validUntil: string | undefined,
  now: Date = new Date()
): boolean {
  if (!isRealIsoDate(validFrom) || !isRealIsoDate(validUntil) || validFrom > validUntil)
    return false;
  if (Number.isNaN(now.getTime())) return false;

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)!.value;
  const today = `${get("year")}-${get("month")}-${get("day")}`;

  return validFrom <= today && today <= validUntil;
}

import type { Flight } from "./booking-rules";
import type { Lang } from "./i18n/lang";

export const STOPOVER_HUB = {
  code: "LIS",
  city: "Lisbon",
  cityPt: "Lisboa",
} as const;

export const MIN_STOPOVER_NIGHTS = 1;
export const MAX_STOPOVER_NIGHTS = 5;

export function clampStopoverNights(nights: number | undefined): number | undefined {
  if (nights === undefined || !Number.isFinite(nights)) return undefined;
  const rounded = Math.round(nights);
  if (rounded < MIN_STOPOVER_NIGHTS || rounded > MAX_STOPOVER_NIGHTS) return undefined;
  return rounded;
}

export function isStopoverEligible(flight: Pick<Flight, "stops">): boolean {
  return flight.stops > 0;
}

export function stopoverHubLabel(flight: Pick<Flight, "stopCities">, lang: Lang): string {
  const firstStop = flight.stopCities?.split(", ")[0]?.trim();
  if (firstStop) return firstStop;
  return lang === "pt" ? STOPOVER_HUB.cityPt : STOPOVER_HUB.city;
}

export function nightsLabel(nights: number, lang: Lang): string {
  if (lang === "pt") return nights === 1 ? "1 noite" : `${nights} noites`;
  return nights === 1 ? "1 night" : `${nights} nights`;
}

export function diffDays(startIso: string, endIso: string): number {
  const start = new Date(`${startIso}T00:00:00Z`).getTime();
  const end = new Date(`${endIso}T00:00:00Z`).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 0;
  return Math.round((end - start) / 86_400_000);
}

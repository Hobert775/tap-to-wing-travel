import type { Lang } from "./i18n/lang";

export type TravelClass = "economy" | "premium" | "business" | "first";

export interface TravelClassInfo {
  id: TravelClass;
  multiplier: number;
  name: Record<Lang, string>;
  summary: Record<Lang, string>;
  perks: Record<Lang, string[]>;
}

export const TRAVEL_CLASSES: TravelClassInfo[] = [
  {
    id: "economy",
    multiplier: 1,
    name: { en: "Economy Class", pt: "Classe Económica" },
    summary: {
      en: "Standard seating and essential onboard services.",
      pt: "Lugares padrão e serviços essenciais a bordo.",
    },
    perks: {
      en: ["Regular seating", "Basic onboard services", "Personal item + cabin bag"],
      pt: ["Lugar padrão", "Serviço de bordo básico", "Artigo pessoal + bagagem de cabine"],
    },
  },
  {
    id: "premium",
    multiplier: 1.4,
    name: { en: "Premium Economy", pt: "Económica Premium" },
    summary: {
      en: "More legroom, wider seats, and improved services.",
      pt: "Mais espaço para as pernas, lugares mais largos e serviços melhorados.",
    },
    perks: {
      en: ["More legroom & wider seats", "Improved meal service", "Priority check-in"],
      pt: ["Mais espaço e lugares largos", "Serviço de refeições melhorado", "Check-in prioritário"],
    },
  },
  {
    id: "business",
    multiplier: 2.4,
    name: { en: "Business Class", pt: "Classe Executiva" },
    summary: {
      en: "Reclining beds, priority boarding, better meals, and lounge access.",
      pt: "Assentos reclináveis em cama, embarque prioritário, refeições superiores e lounge.",
    },
    perks: {
      en: ["Seats reclining into beds", "Priority boarding & lounge access", "Enhanced dining"],
      pt: ["Assentos reclináveis em cama", "Embarque prioritário e lounge", "Refeições gourmet"],
    },
  },
  {
    id: "first",
    multiplier: 3.8,
    name: { en: "First Class", pt: "Primeira Classe" },
    summary: {
      en: "Private suites or spacious seats, premium dining, and exclusive services.",
      pt: "Suites privadas ou lugares espaçosos, alta gastronomia e serviços exclusivos.",
    },
    perks: {
      en: ["Private suites / spacious seats", "Premium fine dining", "Exclusive concierge & lounge"],
      pt: ["Suites privadas / lugares espaçosos", "Alta gastronomia", "Concierge e lounge exclusivos"],
    },
  },
];

export function getTravelClass(id: TravelClass = "economy"): TravelClassInfo {
  return TRAVEL_CLASSES.find((c) => c.id === id) ?? TRAVEL_CLASSES[0]!;
}

export function classFare(basePrice: number, cabin: TravelClass = "economy"): number {
  return Math.round(basePrice * getTravelClass(cabin).multiplier);
}

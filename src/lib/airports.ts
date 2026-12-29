export interface Airport {
  code: string;
  city: string;
  country: string;
  /** Portuguese airports TAPSKY is based at. */
  home: boolean;
}

/**
 * TAPSKY's home bases and the destinations featured on the homepage. Travellers can fly between
 * any two airports: the full worldwide list is in the database (see airport-search.ts).
 */
export const AIRPORTS: Airport[] = [
  { code: "LIS", city: "Lisbon", country: "Portugal", home: true },
  { code: "OPO", city: "Porto", country: "Portugal", home: true },
  { code: "FAO", city: "Faro", country: "Portugal", home: true },
  { code: "CDG", city: "Paris", country: "France", home: false },
  { code: "LHR", city: "London", country: "United Kingdom", home: false },
  { code: "JFK", city: "New York", country: "United States", home: false },
  { code: "DXB", city: "Dubai", country: "United Arab Emirates", home: false },
  { code: "PEK", city: "Beijing", country: "China", home: false },
  { code: "HND", city: "Tokyo", country: "Japan", home: false },
  { code: "SYD", city: "Sydney", country: "Australia", home: false },
];

export function getAirport(code: string): Airport | undefined {
  return AIRPORTS.find((a) => a.code === code);
}

/** Any two different airports can be flown between. */
export function isRoute(from: string, to: string): boolean {
  return /^[A-Z]{3}$/.test(from) && /^[A-Z]{3}$/.test(to) && from !== to;
}

export function unsplash(id: string, width: number, height: number): string {
  return `https://images.unsplash.com/photo-${id}?w=${width}&h=${height}&fit=crop&q=75&auto=format`;
}

export const HERO_PHOTO = "1513735492246-483525079686";

export const DESTINATION_PHOTOS: Record<string, string> = {
  CDG: "1502602898657-3e91760cbb34",
  LHR: "1513635269975-59663e0ac1ad",
  JFK: "1496442226666-8d4d0e62e6e9",
  DXB: "1512453979798-5ea266f8880c",
  PEK: "1508804185872-d7badad00f7d",
  HND: "1540959733332-eab4deabeeaf",
  SYD: "1506973035872-a4ec16b8e8d9",
};

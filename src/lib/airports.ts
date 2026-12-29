export interface Airport {
  code: string;
  city: string;
  country: string;
  timeZone: string;
  /** Portuguese airports TAPSKY flies from. */
  home: boolean;
}

export const AIRPORTS: Airport[] = [
  { code: "LIS", city: "Lisbon", country: "Portugal", timeZone: "Europe/Lisbon", home: true },
  { code: "OPO", city: "Porto", country: "Portugal", timeZone: "Europe/Lisbon", home: true },
  { code: "FAO", city: "Faro", country: "Portugal", timeZone: "Europe/Lisbon", home: true },
  { code: "CDG", city: "Paris", country: "France", timeZone: "Europe/Paris", home: false },
  { code: "LHR", city: "London", country: "United Kingdom", timeZone: "Europe/London", home: false },
  { code: "JFK", city: "New York", country: "United States", timeZone: "America/New_York", home: false },
  { code: "DXB", city: "Dubai", country: "United Arab Emirates", timeZone: "Asia/Dubai", home: false },
  { code: "PEK", city: "Beijing", country: "China", timeZone: "Asia/Shanghai", home: false },
  { code: "HND", city: "Tokyo", country: "Japan", timeZone: "Asia/Tokyo", home: false },
  { code: "SYD", city: "Sydney", country: "Australia", timeZone: "Australia/Sydney", home: false },
];

export function getAirport(code: string): Airport | undefined {
  return AIRPORTS.find((a) => a.code === code);
}

export function cityName(code: string): string {
  return getAirport(code)?.city ?? code;
}

/** TAPSKY only flies between Portugal and abroad. */
export function isServedRoute(from: string, to: string): boolean {
  const a = getAirport(from);
  const b = getAirport(to);
  return !!a && !!b && a.home !== b.home;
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

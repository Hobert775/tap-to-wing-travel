import { getAirport } from "./airports";

export interface Flight {
  id: string;
  flightNumber: string;
  airline: string;
  originCode: string;
  destinationCode: string;
  /** Local time at the origin, HH:MM. */
  departureTime: string;
  /** Local time at the destination, HH:MM. */
  arrivalTime: string;
  arrivalDayOffset: number;
  durationMinutes: number;
  stops: number;
  stopCities: string | null;
  price: number;
  aircraft: string;
  /** null for flights that run every day. */
  departureDate: string | null;
  totalSeats: number;
}

export const MAX_PASSENGERS = 9;

export const TIME_SLOTS = [
  { id: "night", label: "Night", range: "00:00–05:59", from: 0, to: 6 },
  { id: "morning", label: "Morning", range: "06:00–11:59", from: 6, to: 12 },
  { id: "afternoon", label: "Afternoon", range: "12:00–17:59", from: 12, to: 18 },
  { id: "evening", label: "Evening", range: "18:00–23:59", from: 18, to: 24 },
] as const;

export type SortKey = "price" | "duration";

export interface FlightFilters {
  stops: number[];
  maxPrice?: number;
  times: string[];
}

/** Stops are grouped as 0, 1 and "2 or more". */
export function stopsGroup(stops: number): number {
  return Math.min(stops, 2);
}

export function filterAndSort(flights: Flight[], filters: FlightFilters, sort: SortKey): Flight[] {
  return flights
    .filter((f) => {
      if (filters.stops.length && !filters.stops.includes(stopsGroup(f.stops))) return false;
      if (filters.maxPrice !== undefined && f.price > filters.maxPrice) return false;
      if (filters.times.length) {
        const hour = Number(f.departureTime.slice(0, 2));
        const slot = TIME_SLOTS.find((s) => hour >= s.from && hour < s.to);
        if (!slot || !filters.times.includes(slot.id)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      const primary = sort === "duration" ? a.durationMinutes - b.durationMinutes : a.price - b.price;
      return primary || a.departureTime.localeCompare(b.departureTime);
    });
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/** Current wall-clock date and time in a time zone, as "YYYY-MM-DD HH:MM". */
export function localNow(timeZone: string, now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")} ${get("hour")}:${get("minute")}`;
}

export function todayInPortugal(now: Date = new Date()): string {
  return localNow("Europe/Lisbon", now).slice(0, 10);
}

export function fliesOn(flight: Flight, date: string): boolean {
  return flight.departureDate === null || flight.departureDate === date;
}

export function hasDeparted(flight: Flight, date: string, now: Date = new Date()): boolean {
  const zone = getAirport(flight.originCode)?.timeZone ?? "Europe/Lisbon";
  return `${date} ${flight.departureTime}` <= localNow(zone, now);
}

/** The return must leave after the outbound flight lands (both in destination local time). */
export function returnsAfterArrival(
  outbound: Flight,
  departureDate: string,
  inbound: Flight,
  returnDate: string,
): boolean {
  const arrival = `${addDays(departureDate, outbound.arrivalDayOffset)} ${outbound.arrivalTime}`;
  return `${returnDate} ${inbound.departureTime}` > arrival;
}

export function totalPrice(outbound: Flight, inbound: Flight | null, passengers: number): number {
  return (outbound.price + (inbound?.price ?? 0)) * passengers;
}

export type Quote = { ok: true; total: number } | { ok: false; error: string };

export function quoteBooking(input: {
  outbound: Flight;
  inbound: Flight | null;
  departureDate: string;
  returnDate: string | null;
  passengers: number;
  now?: Date;
}): Quote {
  const { outbound, inbound, departureDate, returnDate, passengers, now = new Date() } = input;
  const fail = (error: string): Quote => ({ ok: false, error });

  if (!Number.isInteger(passengers) || passengers < 1 || passengers > MAX_PASSENGERS) {
    return fail(`Choose between 1 and ${MAX_PASSENGERS} passengers.`);
  }
  if (!isIsoDate(departureDate)) return fail("Choose a valid departure date.");
  if (!fliesOn(outbound, departureDate)) return fail("This flight doesn't run on that date.");
  if (hasDeparted(outbound, departureDate, now)) return fail("This flight has already departed.");

  if (inbound) {
    if (!returnDate || !isIsoDate(returnDate)) return fail("Choose a valid return date.");
    if (
      inbound.originCode !== outbound.destinationCode ||
      inbound.destinationCode !== outbound.originCode
    ) {
      return fail("The return flight does not match your outbound route.");
    }
    if (!fliesOn(inbound, returnDate)) return fail("The return flight doesn't run on that date.");
    if (!returnsAfterArrival(outbound, departureDate, inbound, returnDate)) {
      return fail("The return flight leaves before your outbound flight lands.");
    }
  }
  return { ok: true, total: totalPrice(outbound, inbound, passengers) };
}

/** No 0/O or 1/I, so a code read aloud or copied by hand stays unambiguous. */
const REFERENCE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateReference(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return `TS${Array.from(bytes, (b) => REFERENCE_ALPHABET[b % REFERENCE_ALPHABET.length]).join("")}`;
}

/** Last names match regardless of capitals, accents or extra spaces. */
export function normalizeName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

export function formatDuration(minutes: number): string {
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`;
}

export function formatPrice(amount: number): string {
  return `€${amount.toLocaleString("en-IE")}`;
}

export function formatDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function stopsLabel(flight: Pick<Flight, "stops" | "stopCities">): string {
  if (flight.stops === 0) return "Nonstop";
  const label = flight.stops === 1 ? "1 stop" : `${flight.stops} stops`;
  return flight.stopCities ? `${label} · ${flight.stopCities}` : label;
}

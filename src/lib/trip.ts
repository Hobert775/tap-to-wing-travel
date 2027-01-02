import { z } from "zod";

import type { Passenger } from "./schemas";

/** Search params that describe the chosen flights while booking. */
export const tripSearchSchema = z.object({
  out: z.string().default("").catch(""),
  back: z.string().optional().catch(undefined),
  depart: z.string().default("").catch(""),
  ret: z.string().optional().catch(undefined),
  pax: z.number().default(1).catch(1),
  stopover: z.number().int().min(1).max(5).optional().catch(undefined),
  cabin: z.enum(["economy", "premium", "business", "first"]).default("economy").catch("economy"),
});

// Holds what the traveller is typing between booking steps. Saved bookings live in the database.
const DRAFT_KEY = "tapsky-passenger";
const CONFIRMED_KEY = "tapsky-confirmed";
const SEATS_KEY = "tapsky-seats";

export interface SeatChoice {
  outbound: string[];
  inbound: string[];
}

/** Seats only apply to the exact flights, dates and passenger count they were picked for. */
function seatTripKey(trip: z.output<typeof tripSearchSchema>): string {
  return [trip.out, trip.depart, trip.back ?? "", trip.ret ?? "", trip.pax].join("|");
}

function read<T>(key: string): T | null {
  try {
    return JSON.parse(sessionStorage.getItem(key) ?? "null") as T | null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    if (value === null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable in private modes; the form then starts empty.
  }
}

export const passengerDraft = {
  read: () => read<Passenger>(DRAFT_KEY),
  write: (value: Passenger | null) => write(DRAFT_KEY, value),
};

export const seatDraft = {
  read(trip: z.output<typeof tripSearchSchema>): SeatChoice {
    const saved = read<SeatChoice & { trip: string }>(SEATS_KEY);
    return saved?.trip === seatTripKey(trip)
      ? { outbound: saved.outbound, inbound: saved.inbound }
      : { outbound: [], inbound: [] };
  },
  write(trip: z.output<typeof tripSearchSchema>, seats: SeatChoice | null) {
    write(SEATS_KEY, seats ? { ...seats, trip: seatTripKey(trip) } : null);
  },
};

export const confirmedBooking = {
  read: () => read<{ reference: string; lastName: string }>(CONFIRMED_KEY),
  write: (value: { reference: string; lastName: string }) => write(CONFIRMED_KEY, value),
};

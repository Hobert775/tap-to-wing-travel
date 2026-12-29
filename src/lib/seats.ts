export const SEAT_ROWS = 30;
export const SEAT_COLUMNS = ["A", "B", "C", "D", "E", "F"] as const;
export const BUSINESS_LAST_ROW = 5;
export const EXIT_ROWS = [10, 20];

export type SeatClass = "business" | "legroom" | "economy";

export const SEAT_CLASSES: Record<SeatClass, { label: string; fee: number }> = {
  economy: { label: "Economy", fee: 0 },
  legroom: { label: "Extra legroom", fee: 25 },
  business: { label: "Business", fee: 150 },
};

export function isSeat(seat: string): boolean {
  return /^([1-9]|[12][0-9]|30)[A-F]$/.test(seat);
}

export function seatClass(seat: string): SeatClass {
  const row = parseInt(seat, 10);
  if (row <= BUSINESS_LAST_ROW) return "business";
  return EXIT_ROWS.includes(row) ? "legroom" : "economy";
}

export function seatFee(seat: string): number {
  return SEAT_CLASSES[seatClass(seat)].fee;
}

/** Position of a seat counting row by row from 1A. */
export function seatIndex(seat: string): number {
  const row = parseInt(seat, 10);
  const column = SEAT_COLUMNS.indexOf(seat.slice(-1) as (typeof SEAT_COLUMNS)[number]);
  return (row - 1) * SEAT_COLUMNS.length + column;
}

/** Map seats that don't exist on a flight with fewer seats than the full cabin. */
export function seatsBeyond(totalSeats: number): string[] {
  const all: string[] = [];
  for (let row = 1; row <= SEAT_ROWS; row++) {
    for (const column of SEAT_COLUMNS) all.push(`${row}${column}`);
  }
  return all.slice(totalSeats);
}

export function seatsFee(seats: string[]): number {
  return seats.reduce((sum, seat) => sum + seatFee(seat), 0);
}

/** One seat per passenger, each real, different and free. Returns a message when not. */
export function checkSeats(
  seats: string[],
  passengers: number,
  occupied: ReadonlySet<string>,
): string | null {
  if (seats.length !== passengers || new Set(seats).size !== seats.length) {
    return `Choose exactly ${passengers} ${passengers === 1 ? "seat" : "seats"} per flight.`;
  }
  if (!seats.every(isSeat)) return "One of those seats doesn't exist.";
  if (seats.some((seat) => occupied.has(seat))) {
    return "One of your seats was just taken. Please choose again.";
  }
  return null;
}

/**
 * Sample "already sold" seats so the map looks like a real flight. The same flight and date
 * always give the same seats. Seats booked in this app are added on top by the server.
 */
export function sampleOccupiedSeats(flightId: string, date: string): string[] {
  let state = 2166136261;
  for (const char of `${flightId}|${date}`) {
    state = Math.imul(state ^ char.charCodeAt(0), 16777619) >>> 0;
  }
  const seats: string[] = [];
  for (let row = 1; row <= SEAT_ROWS; row++) {
    for (const column of SEAT_COLUMNS) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      if (state >>> 16 < 65536 * 0.28) seats.push(`${row}${column}`);
    }
  }
  return seats;
}

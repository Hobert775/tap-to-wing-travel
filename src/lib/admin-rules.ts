import { addDays, localNow } from "./booking-rules";

function wallClock(value: string): number {
  return Date.parse(`${value.replace(" ", "T")}:00Z`);
}

/** Local arrival time for a departure, taking both cities' time zones into account. */
export function arrivalFor(
  date: string,
  time: string,
  durationMinutes: number,
  originZone: string,
  destinationZone: string,
): { time: string; dayOffset: number } {
  const asUtc = wallClock(`${date} ${time}`);
  const originOffset = wallClock(localNow(originZone, new Date(asUtc))) - asUtc;
  const arrival = new Date(asUtc - originOffset + durationMinutes * 60_000);
  const [arrivalDate = date, arrivalTime = time] = localNow(destinationZone, arrival).split(" ");
  let dayOffset = 0;
  while (addDays(date, dayOffset) < arrivalDate) dayOffset++;
  while (addDays(date, dayOffset) > arrivalDate) dayOffset--;
  return { time: arrivalTime, dayOffset };
}

export interface Stat {
  value: number;
  /** Difference from the comparison period. */
  change: number;
}

export interface Stats {
  flights: Stat;
  bookings: Stat;
  revenue: Stat;
  today: Stat;
}

/** Days are counted on the Portuguese calendar. Cancelled bookings earn no revenue. */
export function computeStats(
  bookings: { createdAt: string; status: string; total: number }[],
  flights: { createdAt: string }[],
  now: Date = new Date(),
): Stats {
  const day = (iso: string) => localNow("Europe/Lisbon", new Date(iso)).slice(0, 10);
  const today = day(now.toISOString());
  const weekStart = addDays(today, -6);
  const previousStart = addDays(today, -13);

  const thisWeek = bookings.filter((b) => day(b.createdAt) >= weekStart);
  const lastWeek = bookings.filter((b) => {
    const d = day(b.createdAt);
    return d >= previousStart && d < weekStart;
  });
  const revenue = (list: typeof bookings) =>
    list.reduce((sum, b) => sum + (b.status === "confirmed" ? b.total : 0), 0);
  const onDay = (date: string) => bookings.filter((b) => day(b.createdAt) === date).length;

  return {
    flights: {
      value: flights.length,
      change: flights.filter((f) => day(f.createdAt) >= weekStart).length,
    },
    bookings: { value: bookings.length, change: thisWeek.length - lastWeek.length },
    revenue: { value: revenue(bookings), change: revenue(thisWeek) - revenue(lastWeek) },
    today: { value: onDay(today), change: onDay(today) - onDay(addDays(today, -7)) },
  };
}

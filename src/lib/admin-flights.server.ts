import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database, Tables } from "@/integrations/supabase/types";

import { arrivalFor } from "./admin-rules";
import { isRoute } from "./airports";
import { todayInPortugal } from "./booking-rules";
import type { FlightInput } from "./schemas";
import { seatIndex } from "./seats";

type Result = { ok: true; message: string } | { ok: false; error: string };

const fail = (error: string): Result => ({ ok: false, error });
const SAVE_FAILED = "We couldn't save that flight. Please try again.";

export async function saveFlightRecord(
  db: SupabaseClient<Database>,
  input: FlightInput,
): Promise<Result> {
  const { id, originCode, destinationCode, date, time, price, totalSeats } = input;
  if (!isRoute(originCode, destinationCode)) return fail("Choose two different airports.");
  const airports = await db
    .from("airports")
    .select("iata_code, city, time_zone")
    .in("iata_code", [originCode, destinationCode]);
  if (airports.error) return fail(SAVE_FAILED);
  const origin = airports.data.find((a) => a.iata_code === originCode);
  const destination = airports.data.find((a) => a.iata_code === destinationCode);
  if (!origin || !destination) return fail("Choose both airports from the list.");

  const existing = id
    ? (await db.from("flights").select("*").eq("id", id).eq("active", true).maybeSingle()).data
    : null;
  if (id && !existing) return fail("That flight no longer exists.");
  if (!id && !date) return fail("Choose a date.");
  if (date && date !== existing?.departure_date && date < todayInPortugal()) {
    return fail("The date can't be in the past.");
  }

  const routeChanged =
    !existing ||
    existing.origin_code !== originCode ||
    existing.destination_code !== destinationCode;

  if (existing) {
    const booked = await db
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("status", "confirmed")
      .or(`outbound_flight_id.eq.${existing.id},return_flight_id.eq.${existing.id}`);
    if (booked.error) return fail(SAVE_FAILED);
    if (booked.count && (routeChanged || date !== existing.departure_date)) {
      return fail("This flight has bookings, so its route and date can't change.");
    }
    const seats = await db.from("booked_seats").select("seat").eq("flight_id", existing.id);
    if (seats.error) return fail(SAVE_FAILED);
    if (seats.data.some((row) => seatIndex(row.seat) >= totalSeats)) {
      return fail("Some booked seats would no longer exist. Choose a higher number of seats.");
    }
  }

  // Flight time, stops and aircraft come from the quickest flight already on this route.
  let template: Pick<
    Tables<"flights">,
    "duration_minutes" | "stops" | "stop_cities" | "aircraft"
  > | null = existing && !routeChanged ? existing : null;
  if (!template) {
    const { data } = await db
      .from("flights")
      .select("*")
      .in("origin_code", [originCode, destinationCode])
      .in("destination_code", [originCode, destinationCode])
      .order("duration_minutes");
    template = data?.find((f) => f.origin_code === originCode) ?? data?.[0] ?? null;
  }
  // A route with no flights yet is timed from the distance, as a nonstop.
  if (!template) {
    const { data: minutes, error } = await db.rpc("flight_minutes", {
      _from: originCode,
      _to: destinationCode,
    });
    if (error || !minutes) return fail(SAVE_FAILED);
    template = {
      duration_minutes: minutes,
      stops: 0,
      stop_cities: null,
      aircraft:
        minutes < 300 ? "Airbus A321neo" : minutes < 640 ? "Airbus A330-900neo" : "Airbus A350-900",
    };
  }

  const arrival = arrivalFor(
    date ?? todayInPortugal(),
    time,
    template.duration_minutes,
    origin.time_zone,
    destination.time_zone,
  );
  const values = {
    origin_code: originCode,
    origin_city: origin.city,
    origin_time_zone: origin.time_zone,
    destination_code: destinationCode,
    destination_city: destination.city,
    departure_date: date,
    departure_time: time,
    arrival_time: arrival.time,
    arrival_day_offset: arrival.dayOffset,
    duration_minutes: template.duration_minutes,
    stops: template.stops,
    stop_cities: template.stop_cities,
    aircraft: template.aircraft,
    price_eur: price,
    total_seats: totalSeats,
  };

  if (existing) {
    const { error } = await db.from("flights").update(values).eq("id", existing.id);
    if (error) {
      console.error(error);
      return fail(SAVE_FAILED);
    }
    return { ok: true, message: `Flight ${existing.flight_number} updated.` };
  }

  // Flights added here are numbered from TS901.
  const { data: last } = await db
    .from("flights")
    .select("flight_number")
    .like("flight_number", "TS9%")
    .order("flight_number", { ascending: false })
    .limit(1);
  const number = `TS${Math.max(900, Number(last?.[0]?.flight_number.slice(2) ?? 900)) + 1}`;
  const { error } = await db.from("flights").insert({ ...values, flight_number: number });
  if (error) {
    console.error(error);
    return fail(SAVE_FAILED);
  }
  return { ok: true, message: `Flight ${number} added.` };
}

/**
 * Daily flights and flights on a booking are taken off sale instead of erased: bookings keep
 * their details, and a deleted daily route is not created again by the next search.
 */
export async function removeFlight(db: SupabaseClient<Database>, id: string): Promise<Result> {
  const failed = fail("We couldn't delete that flight. Please try again.");
  const [used, flight] = await Promise.all([
    db
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .or(`outbound_flight_id.eq.${id},return_flight_id.eq.${id}`),
    db.from("flights").select("departure_date").eq("id", id).maybeSingle(),
  ]);
  if (used.error || flight.error || !flight.data) return failed;

  const keep = !!used.count || flight.data.departure_date === null;
  const { error } = keep
    ? await db.from("flights").update({ active: false }).eq("id", id)
    : await db.from("flights").delete().eq("id", id);
  if (error) {
    console.error(error);
    return failed;
  }
  return { ok: true, message: keep ? "Flight removed from sale." : "Flight deleted." };
}

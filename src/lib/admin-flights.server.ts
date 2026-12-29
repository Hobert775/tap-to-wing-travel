import { supabaseAdmin } from "@/integrations/supabase/client.server";

import { arrivalFor } from "./admin-rules";
import { getAirport, isServedRoute } from "./airports";
import { todayInPortugal } from "./booking-rules";
import type { FlightInput } from "./schemas";
import { seatIndex } from "./seats";

type Result = { ok: true; message: string } | { ok: false; error: string };

const fail = (error: string): Result => ({ ok: false, error });
const SAVE_FAILED = "We couldn't save that flight. Please try again.";

export async function saveFlightRecord(input: FlightInput): Promise<Result> {
  const { id, originCode, destinationCode, date, time, price, totalSeats } = input;
  const origin = getAirport(originCode);
  const destination = getAirport(destinationCode);
  if (!origin || !destination || !isServedRoute(originCode, destinationCode)) {
    return fail("Choose a route between Portugal and a destination.");
  }

  const existing = id
    ? (await supabaseAdmin.from("flights").select("*").eq("id", id).eq("active", true).maybeSingle())
        .data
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
    const booked = await supabaseAdmin
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("status", "confirmed")
      .or(`outbound_flight_id.eq.${existing.id},return_flight_id.eq.${existing.id}`);
    if (booked.error) return fail(SAVE_FAILED);
    if (booked.count && (routeChanged || date !== existing.departure_date)) {
      return fail("This flight has bookings, so its route and date can't change.");
    }
    const seats = await supabaseAdmin.from("booked_seats").select("seat").eq("flight_id", existing.id);
    if (seats.error) return fail(SAVE_FAILED);
    if (seats.data.some((row) => seatIndex(row.seat) >= totalSeats)) {
      return fail("Some booked seats would no longer exist. Choose a higher number of seats.");
    }
  }

  // Flight time, stops and aircraft come from the quickest flight already on this route.
  let template = existing && !routeChanged ? existing : null;
  if (!template) {
    const { data } = await supabaseAdmin
      .from("flights")
      .select("*")
      .in("origin_code", [originCode, destinationCode])
      .in("destination_code", [originCode, destinationCode])
      .order("duration_minutes");
    template = data?.find((f) => f.origin_code === originCode) ?? data?.[0] ?? null;
  }
  if (!template) return fail("There's no flight on this route to take the flight time from.");

  const arrival = arrivalFor(
    date ?? todayInPortugal(),
    time,
    template.duration_minutes,
    origin.timeZone,
    destination.timeZone,
  );
  const values = {
    origin_code: originCode,
    origin_city: origin.city,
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
    const { error } = await supabaseAdmin.from("flights").update(values).eq("id", existing.id);
    if (error) {
      console.error(error);
      return fail(SAVE_FAILED);
    }
    return { ok: true, message: `Flight ${existing.flight_number} updated.` };
  }

  // Flights added here are numbered from TS901.
  const { data: last } = await supabaseAdmin
    .from("flights")
    .select("flight_number")
    .like("flight_number", "TS9%")
    .order("flight_number", { ascending: false })
    .limit(1);
  const number = `TS${Math.max(900, Number(last?.[0]?.flight_number.slice(2) ?? 900)) + 1}`;
  const { error } = await supabaseAdmin
    .from("flights")
    .insert({ ...values, flight_number: number });
  if (error) {
    console.error(error);
    return fail(SAVE_FAILED);
  }
  return { ok: true, message: `Flight ${number} added.` };
}

/** Flights that appear on a booking are taken off sale instead of erased. */
export async function removeFlight(id: string): Promise<Result> {
  const used = await supabaseAdmin
    .from("bookings")
    .select("id", { count: "exact", head: true })
    .or(`outbound_flight_id.eq.${id},return_flight_id.eq.${id}`);
  if (used.error) return fail("We couldn't delete that flight. Please try again.");

  const { error } = used.count
    ? await supabaseAdmin.from("flights").update({ active: false }).eq("id", id)
    : await supabaseAdmin.from("flights").delete().eq("id", id);
  if (error) {
    console.error(error);
    return fail("We couldn't delete that flight. Please try again.");
  }
  return {
    ok: true,
    message: used.count
      ? "Flight removed from sale. Existing bookings keep it."
      : "Flight deleted.",
  };
}

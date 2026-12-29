import { supabaseAdmin } from "@/integrations/supabase/client.server";

import { normalizeName } from "./booking-rules";
import { toFlight } from "./flights.server";
import { sampleOccupiedSeats, seatsBeyond } from "./seats";

/** Seats that can't be chosen on one flight and date. */
export async function loadOccupiedSeats(flightId: string, date: string): Promise<Set<string>> {
  const [booked, flight] = await Promise.all([
    supabaseAdmin.from("booked_seats").select("seat").eq("flight_id", flightId).eq("flight_date", date),
    supabaseAdmin
      .from("flights")
      .select("total_seats, departure_date")
      .eq("id", flightId)
      .maybeSingle(),
  ]);
  if (booked.error || flight.error || !flight.data) {
    console.error(booked.error ?? flight.error);
    throw new Error("We couldn't load the seat map. Please try again.");
  }
  return new Set([
    // Sample sales only dress up the daily schedule; one-off flights show real bookings alone.
    ...(flight.data.departure_date === null ? sampleOccupiedSeats(flightId, date) : []),
    ...seatsBeyond(flight.data.total_seats),
    ...booked.data.map((row) => row.seat),
  ]);
}

const BOOKING_SELECT =
  "*, outbound:flights!bookings_outbound_flight_id_fkey(*), inbound:flights!bookings_return_flight_id_fkey(*)";

/**
 * Returns a booking only when both the reference and the last name match.
 * The same null answer for either mistake avoids revealing which references exist.
 */
export async function loadBooking(reference: string, lastName: string) {
  const { data: row, error } = await supabaseAdmin
    .from("bookings")
    .select(BOOKING_SELECT)
    .eq("reference", reference)
    .maybeSingle();
  if (error) {
    console.error(error);
    throw new Error("We couldn't look up your booking. Please try again.");
  }
  if (!row || normalizeName(row.last_name) !== normalizeName(lastName)) return null;

  return {
    id: row.id,
    reference: row.reference,
    status: row.status as "confirmed" | "cancelled",
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    phone: row.phone,
    passengers: row.passengers,
    departureDate: row.departure_date,
    returnDate: row.return_date,
    total: row.total_price_eur,
    seatFee: row.seat_fee_eur,
    outboundSeats: row.outbound_seats,
    returnSeats: row.return_seats,
    outbound: toFlight(row.outbound),
    inbound: row.inbound ? toFlight(row.inbound) : null,
  };
}

export type Booking = NonNullable<Awaited<ReturnType<typeof loadBooking>>>;

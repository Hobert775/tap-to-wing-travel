import { supabasePublic } from "@/integrations/supabase/client.server";

import { sampleOccupiedSeats, seatsBeyond } from "./seats";

/** Seats that can't be chosen on one flight and date. */
export async function loadOccupiedSeats(flightId: string, date: string): Promise<Set<string>> {
  const [booked, flight] = await Promise.all([
    supabasePublic
      .from("booked_seats")
      .select("seat")
      .eq("flight_id", flightId)
      .eq("flight_date", date),
    supabasePublic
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

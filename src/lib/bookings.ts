/**
 * Booking reads and writes, sent from the browser with the public key. The database decides
 * what each visitor may see or change, and works out every price.
 */
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

import { generateReference, quoteBooking, type Flight } from "./booking-rules";
import { sendBookingConfirmationEmail } from "./bookings.functions";
import { fetchAll } from "./fetch-all";
import { toFlight } from "./flight-row";
import { getLang } from "./i18n/lang";
import type { Passenger } from "./schemas";
import { seatsFee } from "./seats";

const BOOKING_SELECT =
  "*, outbound:flights!bookings_outbound_flight_id_fkey(*), inbound:flights!bookings_return_flight_id_fkey(*)";

type BookingRow = Tables<"bookings"> & {
  outbound: Tables<"flights">;
  inbound: Tables<"flights"> | null;
};

function toBooking(row: BookingRow) {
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

function toFlightEmailSummary(
  flight: Pick<
    Flight,
    | "flightNumber"
    | "airline"
    | "aircraft"
    | "originCode"
    | "originCity"
    | "destinationCode"
    | "destinationCity"
    | "departureTime"
    | "arrivalTime"
    | "arrivalDayOffset"
    | "durationMinutes"
    | "stops"
    | "stopCities"
  >,
) {
  return {
    flightNumber: flight.flightNumber,
    airline: flight.airline,
    aircraft: flight.aircraft,
    originCode: flight.originCode,
    originCity: flight.originCity,
    destinationCode: flight.destinationCode,
    destinationCity: flight.destinationCity,
    departureTime: flight.departureTime,
    arrivalTime: flight.arrivalTime,
    arrivalDayOffset: flight.arrivalDayOffset,
    durationMinutes: flight.durationMinutes,
    stops: flight.stops,
    stopCities: flight.stopCities,
  };
}

function notifyBookingEmail(
  kind: "confirmed" | "cancelled",
  booking: {
    reference: string;
    firstName: string;
    lastName: string;
    email: string;
    passengers: number;
    departureDate: string;
    returnDate: string | null;
    outboundSeats: string[];
    returnSeats: string[];
    total: number;
    stopoverNights?: number | undefined;
    outbound: Parameters<typeof toFlightEmailSummary>[0];
    inbound: Parameters<typeof toFlightEmailSummary>[0] | null;
  },
) {
  void sendBookingConfirmationEmail({
    data: {
      kind,
      lang: getLang(),
      reference: booking.reference,
      firstName: booking.firstName,
      lastName: booking.lastName,
      email: booking.email,
      passengers: booking.passengers,
      departureDate: booking.departureDate,
      returnDate: booking.returnDate,
      outboundSeats: booking.outboundSeats,
      returnSeats: booking.returnSeats,
      total: booking.total,
      ...(booking.stopoverNights ? { stopoverNights: booking.stopoverNights } : {}),
      outbound: toFlightEmailSummary(booking.outbound),
      inbound: booking.inbound ? toFlightEmailSummary(booking.inbound) : null,
    },
  }).catch((err) => console.error(err));
}

export type Booking = ReturnType<typeof toBooking>;

export async function createBooking(input: {
  passenger: Passenger;
  outbound: Flight;
  inbound: Flight | null;
  departureDate: string;
  returnDate: string | null;
  passengers: number;
  outboundSeats: string[];
  returnSeats: string[];
  stopoverNights?: number | undefined;
}): Promise<{ ok: true; reference: string } | { ok: false; error: string }> {
  const { passenger, outbound, inbound, departureDate, passengers, outboundSeats } = input;
  const returnDate = inbound ? input.returnDate : null;
  const returnSeats = inbound ? input.returnSeats : [];

  const quote = quoteBooking({ outbound, inbound, departureDate, returnDate, passengers });
  if (!quote.ok) return quote;
  const seatFee = seatsFee(outboundSeats) + seatsFee(returnSeats);
  const failed = { ok: false as const, error: "We couldn't save your booking. Please try again." };

  // Retry on the rare clash with an existing reference.
  for (let attempt = 0; attempt < 5; attempt++) {
    const reference = generateReference();
    // No owner is sent: a signed-in traveller is filled in by the database, a guest has none.
    const { error } = await supabase.from("bookings").insert({
      reference,
      outbound_flight_id: outbound.id,
      return_flight_id: inbound?.id ?? null,
      departure_date: departureDate,
      return_date: returnDate,
      passengers,
      first_name: passenger.firstName,
      last_name: passenger.lastName,
      email: passenger.email,
      phone: passenger.phone,
      outbound_seats: outboundSeats,
      return_seats: returnSeats,
      // The database replaces both amounts with its own calculation.
      seat_fee_eur: seatFee,
      total_price_eur: quote.total + seatFee,
    });
    if (!error) {
      notifyBookingEmail("confirmed", {
        reference,
        firstName: passenger.firstName,
        lastName: passenger.lastName,
        email: passenger.email,
        passengers,
        departureDate,
        returnDate,
        outboundSeats,
        returnSeats,
        total: quote.total + seatFee,
        stopoverNights: input.stopoverNights,
        outbound,
        inbound,
      });
      return { ok: true, reference };
    }
    if (error.code === "P0001") return { ok: false, error: error.message };
    // Someone else booked one of these seats first.
    if (error.code === "23505" && error.message.includes("booked_seats")) {
      return { ok: false, error: "One of your seats was just taken. Please choose again." };
    }
    if (error.code !== "23505") {
      console.error(error);
      return failed;
    }
  }
  return failed;
}

/**
 * Finds a booking by reference and last name: guest bookings, and your own when signed in.
 * The same null answer for either mistake avoids revealing which references exist.
 */
export async function findBooking(reference: string, lastName: string): Promise<Booking | null> {
  const { data, error } = await supabase
    .rpc("lookup_booking", { _reference: reference, _last_name: lastName })
    .select(BOOKING_SELECT)
    .maybeSingle();
  if (error) {
    console.error(error);
    throw new Error("We couldn't look up your booking. Please try again.");
  }
  return data ? toBooking(data as unknown as BookingRow) : null;
}

export async function cancelBooking(reference: string, lastName: string): Promise<Booking | null> {
  const { error } = await supabase.rpc("cancel_booking", {
    _reference: reference,
    _last_name: lastName,
  });
  if (error) {
    console.error(error);
    throw new Error("We couldn't cancel your booking. Please try again.");
  }
  const cancelled = await findBooking(reference, lastName);
  if (cancelled) {
    notifyBookingEmail("cancelled", cancelled);
  }
  return cancelled;
}

export async function listMyBookings(userId: string): Promise<Booking[]> {
  const rows = await fetchAll((from, to) =>
    supabase
      .from("bookings")
      .select(BOOKING_SELECT)
      // Admins may read every booking, so ask for this account's only.
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, to),
  );
  return (rows as unknown as BookingRow[]).map(toBooking);
}

export async function cancelMyBooking(id: string): Promise<void> {
  const { data, error } = await supabase
    .from("bookings")
    .update({ status: "cancelled" })
    .eq("id", id)
    .select(BOOKING_SELECT);
  if (error || !data.length) {
    console.error(error);
    throw new Error("We couldn't cancel your booking. Please try again.");
  }
  const cancelled = toBooking(data[0] as unknown as BookingRow);
  notifyBookingEmail("cancelled", cancelled);
}

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { generateReference, quoteBooking } from "./booking-rules";
import { loadBooking, loadOccupiedSeats } from "./bookings.server";
import { toFlight } from "./flights.server";
import { bookingInputSchema, lookupSchema } from "./schemas";
import { checkSeats, seatsFee } from "./seats";

/** Taken seat numbers only, never who booked them. */
export const getOccupiedSeats = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ flightId: z.uuid(), date: z.iso.date() }).parse(d))
  .handler(async ({ data }) => [...(await loadOccupiedSeats(data.flightId, data.date))]);

export const createBooking = createServerFn({ method: "POST" })
  .inputValidator((d) => bookingInputSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Fares come from the database, never from the browser.
    const ids = [data.outboundId, ...(data.returnId ? [data.returnId] : [])];
    const { data: rows, error } = await supabaseAdmin.from("flights")
      .select("*")
      .eq("active", true)
      .in("id", ids);
    if (error) {
      console.error(error);
      return { ok: false as const, error: "We couldn't save your booking. Please try again." };
    }
    const flights = rows.map(toFlight);
    const outbound = flights.find((f) => f.id === data.outboundId);
    const inbound = data.returnId ? flights.find((f) => f.id === data.returnId) : null;
    if (!outbound || inbound === undefined) {
      return { ok: false as const, error: "That flight is no longer available." };
    }

    const returnDate = inbound ? data.returnDate : null;
    const quote = quoteBooking({
      outbound,
      inbound,
      departureDate: data.departureDate,
      returnDate,
      passengers: data.passengers,
    });
    if (!quote.ok) return quote;

    const returnSeats = inbound ? data.returnSeats : [];
    const seatProblem =
      checkSeats(
        data.outboundSeats,
        data.passengers,
        await loadOccupiedSeats(outbound.id, data.departureDate),
      ) ??
      (inbound && returnDate
        ? checkSeats(returnSeats, data.passengers, await loadOccupiedSeats(inbound.id, returnDate))
        : null);
    if (seatProblem) return { ok: false as const, error: seatProblem };

    const seatFee = seatsFee(data.outboundSeats) + seatsFee(returnSeats);
    const total = quote.total + seatFee;

    // Retry on the rare clash with an existing reference.
    for (let attempt = 0; attempt < 5; attempt++) {
      const reference = generateReference();
      const { error: insertError } = await supabaseAdmin.from("bookings").insert({
        reference,
        outbound_flight_id: outbound.id,
        return_flight_id: inbound?.id ?? null,
        departure_date: data.departureDate,
        return_date: returnDate,
        passengers: data.passengers,
        first_name: data.firstName,
        last_name: data.lastName,
        email: data.email,
        phone: data.phone,
        outbound_seats: data.outboundSeats,
        return_seats: returnSeats,
        seat_fee_eur: seatFee,
        total_price_eur: total,
      });
      if (!insertError) return { ok: true as const, reference, total };
      // Someone else booked one of these seats between the check and the save.
      if (insertError.code === "23505" && insertError.message.includes("booked_seats")) {
        return {
          ok: false as const,
          error: "One of your seats was just taken. Please choose again.",
        };
      }
      if (insertError.code !== "23505") {
        console.error(insertError);
        break;
      }
    }
    return { ok: false as const, error: "We couldn't save your booking. Please try again." };
  });

export const findBooking = createServerFn({ method: "POST" })
  .inputValidator((d) => lookupSchema.parse(d))
  .handler(async ({ data }) => loadBooking(data.reference, data.lastName));

export const cancelBooking = createServerFn({ method: "POST" })
  .inputValidator((d) => lookupSchema.parse(d))
  .handler(async ({ data }) => {
    const booking = await loadBooking(data.reference, data.lastName);
    if (!booking) return null;
    if (booking.status === "cancelled") return booking;

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("bookings")
      .update({ status: "cancelled", cancelled_at: new Date().toISOString() })
      .eq("id", booking.id);
    if (error) {
      console.error(error);
      throw new Error("We couldn't cancel your booking. Please try again.");
    }
    return { ...booking, status: "cancelled" as const };
  });

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { loadOccupiedSeats } from "./bookings.server";
import { sendBookingStatusEmail } from "./email.server";

/** Taken seat numbers only, never who booked them. */
export const getOccupiedSeats = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ flightId: z.uuid(), date: z.iso.date() }).parse(d))
  .handler(async ({ data }) => [...(await loadOccupiedSeats(data.flightId, data.date))]);

const flightSummarySchema = z.object({
  flightNumber: z.string(),
  airline: z.string(),
  aircraft: z.string(),
  originCode: z.string(),
  originCity: z.string(),
  destinationCode: z.string(),
  destinationCity: z.string(),
  departureTime: z.string(),
  arrivalTime: z.string(),
  arrivalDayOffset: z.number().int(),
  durationMinutes: z.number().int(),
  stops: z.number().int(),
  stopCities: z.string().nullable(),
});

const bookingEmailSchema = z.object({
  kind: z.enum(["confirmed", "cancelled"]),
  lang: z.enum(["en", "pt"]),
  reference: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.email(),
  passengers: z.number().int().min(1),
  departureDate: z.string(),
  returnDate: z.string().nullable(),
  outboundSeats: z.array(z.string()),
  returnSeats: z.array(z.string()),
  total: z.number(),
  stopoverNights: z.number().int().min(1).max(5).optional(),
  outbound: flightSummarySchema,
  inbound: flightSummarySchema.nullable(),
});

export const sendBookingConfirmationEmail = createServerFn({ method: "POST" })
  .inputValidator((d) => bookingEmailSchema.parse(d))
  .handler(async ({ data }) => sendBookingStatusEmail(data));

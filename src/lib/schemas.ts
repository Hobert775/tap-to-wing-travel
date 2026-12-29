import { z } from "zod";

import { MAX_PASSENGERS } from "./booking-rules";

const name = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `Enter your ${label}.`)
    .max(60, `Your ${label} can be up to 60 characters.`)
    .regex(/^[\p{L}\p{M}' .-]+$/u, `Use letters only in your ${label}.`);

export const passengerSchema = z.object({
  firstName: name("first name"),
  lastName: name("last name"),
  email: z
    .string()
    .trim()
    .max(255, "That email address is too long.")
    .pipe(z.email("Enter a valid email address.")),
  phone: z
    .string()
    .trim()
    .max(30, "That phone number is too long.")
    .regex(/^\+?[0-9 ()-]+$/, "Use digits, spaces and an optional + at the start.")
    .refine((v) => v.replace(/\D/g, "").length >= 7, "Enter a phone number with at least 7 digits."),
});

export type Passenger = z.infer<typeof passengerSchema>;

export const bookingInputSchema = passengerSchema.extend({
  outboundId: z.uuid(),
  returnId: z.uuid().nullable(),
  departureDate: z.iso.date(),
  returnDate: z.iso.date().nullable(),
  passengers: z.number().int().min(1).max(MAX_PASSENGERS),
  outboundSeats: z.array(z.string().max(3)).max(MAX_PASSENGERS),
  returnSeats: z.array(z.string().max(3)).max(MAX_PASSENGERS),
});

export const lookupSchema = z.object({
  reference: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^TS[A-Z0-9]{6}$/, "A booking reference is TS followed by 6 characters."),
  lastName: z.string().trim().min(1, "Enter the passenger's last name.").max(60),
});

export const adminSignInSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter your admin email.")),
  password: z.string().min(1, "Enter your password.").max(200),
});

export const flightInputSchema = z.object({
  id: z.uuid().optional(),
  originCode: z.string().regex(/^[A-Z]{3}$/, "Choose a departure airport."),
  destinationCode: z.string().regex(/^[A-Z]{3}$/, "Choose a destination."),
  date: z.iso.date().nullable(),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Enter a departure time."),
  price: z.number("Enter a price.").int("Use whole euros.").min(1, "Enter a price.").max(100000),
  totalSeats: z
    .number("Enter the number of seats.")
    .int()
    .min(6, "At least 6 seats.")
    .max(180, "This cabin holds up to 180 seats."),
});

export type FlightInput = z.output<typeof flightInputSchema>;

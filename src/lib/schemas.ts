import { z } from "zod";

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

export const lookupSchema = z.object({
  reference: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^TS[A-Z0-9]{6}$/, "A booking reference is TS followed by 6 characters."),
  lastName: z.string().trim().min(1, "Enter the passenger's last name.").max(60),
});

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Enter a valid email address."));
const newPassword = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(72, "Use up to 72 characters.");

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password.").max(200),
});
export const signUpSchema = z.object({ email, password: newPassword });
/** The reset form has no password box, so whatever is there is accepted. */
export const forgotPasswordSchema = z.object({ email, password: z.string() });
export const newPasswordSchema = z.object({ password: newPassword });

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

export const contactEnquirySchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(100),
  email,
  reference: z
    .string()
    .trim()
    .toUpperCase()
    .refine(
      (v) => v === "" || /^TS[A-Z0-9]{6}$/.test(v),
      "A booking reference is TS followed by 6 characters.",
    ),
  subject: z.string().trim().min(2, "Enter a subject.").max(140),
  message: z.string().trim().min(5, "Enter your message.").max(2000),
});

export type ContactEnquiry = z.output<typeof contactEnquirySchema>;

export const loyaltySignupSchema = z.object({
  firstName: name("first name"),
  lastName: name("last name"),
  email,
  homeAirport: z.enum(["LIS", "OPO", "FAO"]),
});

export type LoyaltySignup = z.output<typeof loyaltySignupSchema>;

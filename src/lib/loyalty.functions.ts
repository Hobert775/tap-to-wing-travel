import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { sendLoyaltyWelcomeEmail } from "./email.server";
import { loyaltySignupSchema } from "./schemas";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateMemberId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return `TSM${Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("")}`;
}

export const joinLoyaltyProgram = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    loyaltySignupSchema.extend({ lang: z.enum(["en", "pt"]) }).parse(d),
  )
  .handler(async ({ data }) => {
    const memberId = generateMemberId();
    await sendLoyaltyWelcomeEmail({
      lang: data.lang,
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      memberId,
      homeAirport: data.homeAirport,
    });
    return { ok: true as const, memberId, welcomeMiles: 1000 };
  });

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { askPolicyHelper } from "./assistant.server";

const helperInputSchema = z.object({
  question: z.string().trim().min(2, "Ask a question first.").max(600),
  lang: z.enum(["en", "pt"]),
  routeContext: z.string().trim().max(200).optional(),
});

export const askFlightHelper = createServerFn({ method: "POST" })
  .inputValidator((d) => helperInputSchema.parse(d))
  .handler(async ({ data }) => askPolicyHelper(data));

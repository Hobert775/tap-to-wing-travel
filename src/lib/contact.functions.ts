import { createServerFn } from "@tanstack/react-start";

import { sendContactEnquiryEmail } from "./email.server";
import { contactEnquirySchema } from "./schemas";

export const submitContactEnquiry = createServerFn({ method: "POST" })
  .inputValidator((d) => contactEnquirySchema.parse(d))
  .handler(async ({ data }) => {
    await sendContactEnquiryEmail({
      name: data.name,
      email: data.email,
      ...(data.reference ? { reference: data.reference } : {}),
      subject: data.subject,
      message: data.message,
    });
    return { ok: true as const };
  });

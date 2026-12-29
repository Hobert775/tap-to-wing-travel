import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";

import { removeFlight, saveFlightRecord } from "./admin-flights.server";
import { requireAdmin } from "./admin-middleware";
import { loadDashboard } from "./admin.server";
import { flightInputSchema } from "./schemas";

export const getDashboard = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    return loadDashboard(context.supabase);
  });

export const saveFlight = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) => flightInputSchema.parse(d))
  .handler(async ({ data, context }) => saveFlightRecord(context.supabase, data));

export const deleteFlight = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) => z.object({ id: z.uuid() }).parse(d))
  .handler(async ({ data, context }) => removeFlight(context.supabase, data.id));

export const setRefund = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) => z.object({ bookingId: z.uuid(), processed: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("bookings")
      .update({ refund_processed: data.processed })
      .eq("id", data.bookingId)
      .eq("status", "cancelled");
    if (error) {
      console.error(error);
      throw new Error("We couldn't update that refund.");
    }
  });

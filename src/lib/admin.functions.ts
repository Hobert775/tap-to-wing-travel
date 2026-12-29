import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";

import { removeFlight, saveFlightRecord } from "./admin-flights.server";
import {
  currentAdmin,
  loadDashboard,
  requireAdmin,
  signInAdmin,
  signOutAdmin,
} from "./admin.server";
import { adminSignInSchema, flightInputSchema } from "./schemas";

export const getAdmin = createServerFn({ method: "GET" }).handler(async () => {
  setResponseHeader("Cache-Control", "private, no-store");
  return currentAdmin();
});

export const signIn = createServerFn({ method: "POST" })
  .inputValidator((d) => adminSignInSchema.parse(d))
  .handler(async ({ data }) => signInAdmin(data.email, data.password));

export const signOut = createServerFn({ method: "POST" }).handler(async () => {
  await signOutAdmin();
});

export const getDashboard = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  setResponseHeader("Cache-Control", "private, no-store");
  return loadDashboard();
});

export const saveFlight = createServerFn({ method: "POST" })
  .inputValidator((d) => flightInputSchema.parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    return saveFlightRecord(data);
  });

export const deleteFlight = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ id: z.uuid() }).parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    return removeFlight(data.id);
  });

export const setRefund = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ bookingId: z.uuid(), processed: z.boolean() }).parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("bookings")
      .update({ refund_processed: data.processed })
      .eq("id", data.bookingId)
      .eq("status", "cancelled");
    if (error) {
      console.error(error);
      throw new Error("We couldn't update that refund.");
    }
  });

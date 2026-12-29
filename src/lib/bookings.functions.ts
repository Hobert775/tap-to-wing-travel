import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { loadOccupiedSeats } from "./bookings.server";

/** Taken seat numbers only, never who booked them. */
export const getOccupiedSeats = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ flightId: z.uuid(), date: z.iso.date() }).parse(d))
  .handler(async ({ data }) => [...(await loadOccupiedSeats(data.flightId, data.date))]);

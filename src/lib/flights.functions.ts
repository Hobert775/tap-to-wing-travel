import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { AIRPORTS } from "./airports";
import { todayInPortugal } from "./booking-rules";
import { toFlight } from "./flight-row";

/** Flights in both directions between two airports. */
export const getRouteFlights = createServerFn({ method: "GET" })
  .inputValidator((d) =>
    z.object({ from: z.string().regex(/^[A-Z]{3}$/), to: z.string().regex(/^[A-Z]{3}$/) }).parse(d),
  )
  .handler(async ({ data }) => {
    const { supabasePublic } = await import("@/integrations/supabase/client.server");
    // A route nobody has searched before gets its daily flights now.
    const made = await Promise.all([
      supabasePublic.rpc("ensure_route_flights", { _from: data.from, _to: data.to }),
      supabasePublic.rpc("ensure_route_flights", { _from: data.to, _to: data.from }),
    ]);
    for (const result of made) if (result.error) console.error(result.error);

    const { data: rows, error } = await supabasePublic
      .from("flights")
      .select("*")
      .eq("active", true)
      .in("origin_code", [data.from, data.to])
      .in("destination_code", [data.from, data.to]);
    if (error) {
      console.error(error);
      throw new Error("We couldn't load flights. Please try again.");
    }
    return rows.map(toFlight);
  });

export const getFlightsByIds = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ ids: z.array(z.string()).max(2) }).parse(d))
  .handler(async ({ data }) => {
    const ids = data.ids.filter((id) => z.uuid().safeParse(id).success);
    if (!ids.length) return [];
    const { supabasePublic } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabasePublic.from("flights").select("*").eq("active", true).in("id", ids);
    if (error) {
      console.error(error);
      throw new Error("We couldn't load your flights. Please try again.");
    }
    return rows.map(toFlight);
  });

export interface Deal {
  destinationCode: string;
  originCode: string;
  price: number;
}

/** Cheapest one-way fare to each destination from any Portuguese airport. */
export const getDeals = createServerFn({ method: "GET" }).handler(async (): Promise<Deal[]> => {
  const { supabasePublic } = await import("@/integrations/supabase/client.server");
  const { data: rows, error } = await supabasePublic
    .from("flights")
    .select("origin_code, destination_code, price_eur")
    .eq("active", true)
    .or(`departure_date.is.null,departure_date.gte.${todayInPortugal()}`)
    .in(
      "origin_code",
      AIRPORTS.filter((a) => a.home).map((a) => a.code),
    )
    .in(
      "destination_code",
      AIRPORTS.filter((a) => !a.home).map((a) => a.code),
    )
    .order("price_eur")
    .order("id");
  if (error) {
    console.error(error);
    return [];
  }
  const deals = new Map<string, Deal>();
  for (const row of rows) {
    if (!deals.has(row.destination_code)) {
      deals.set(row.destination_code, {
        destinationCode: row.destination_code,
        originCode: row.origin_code,
        price: row.price_eur,
      });
    }
  }
  return [...deals.values()];
});

/** Active flights for the live flight tracker, optionally filtered by flight number or airport. */
export const trackFlights = createServerFn({ method: "GET" })
  .inputValidator((d) =>
    z
      .object({
        query: z.string().trim().max(40).optional(),
      })
      .optional()
      .parse(d),
  )
  .handler(async ({ data }): Promise<import("./booking-rules").Flight[]> => {
    const { supabasePublic } = await import("@/integrations/supabase/client.server");
    const today = todayInPortugal();
    let req = supabasePublic
      .from("flights")
      .select("*")
      .eq("active", true)
      .or(`departure_date.is.null,departure_date.eq.${today}`)
      .order("departure_time")
      .limit(60);

    const q = data?.query?.trim().toUpperCase();
    if (q) {
      req = req.or(
        `flight_number.ilike.%${q}%,origin_code.ilike.%${q}%,destination_code.ilike.%${q}%,origin_city.ilike.%${q}%,destination_city.ilike.%${q}%`,
      );
    }

    const { data: rows, error } = await req;
    if (error) {
      console.error(error);
      throw new Error("We couldn't load live flights. Please try again.");
    }
    return rows.map(toFlight);
  });

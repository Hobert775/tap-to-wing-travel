import { keepPreviousData, queryOptions, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";

import { supabase } from "@/integrations/supabase/client";

import { getDashboard } from "./admin.functions";
import { normalizeName } from "./booking-rules";
import { fetchAll } from "./fetch-all";

export function useDashboard() {
  const load = useServerFn(getDashboard);
  return useQuery({ queryKey: ["admin", "dashboard"], queryFn: () => load() });
}

export interface BookingFilters {
  search: string;
  status: string;
  sort: "date" | "price";
  ascending: boolean;
}

const ADMIN_BOOKING_SELECT =
  "id, reference, first_name, last_name, passengers, departure_date, return_date, outbound_seats, return_seats, total_price_eur, status, outbound:flights!bookings_outbound_flight_id_fkey(origin_code, destination_code)";

/** Searching, filtering and sorting all happen in the database, under its access rules. */
export const adminBookingsQuery = ({ search, status, sort, ascending }: BookingFilters) => {
  // Characters with a special meaning in a pattern are matched literally.
  const term = normalizeName(search).replace(/[\\%_]/g, "\\$&");
  return queryOptions({
    queryKey: ["admin", "bookings", term, status, sort, ascending],
    queryFn: () =>
      fetchAll((from, to) => {
        let query = supabase.from("bookings").select(ADMIN_BOOKING_SELECT);
        if (status !== "all") query = query.eq("status", status);
        if (term) query = query.ilike("search_text", `%${term}%`);
        return query
          .order(sort === "price" ? "total_price_eur" : "departure_date", { ascending })
          .order("id")
          .range(from, to);
      }),
    placeholderData: keepPreviousData,
  });
};

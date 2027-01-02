import { keepPreviousData, queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export interface AirportOption {
  code: string;
  name: string;
  city: string;
  country: string;
  cityPt: string | null;
  countryPt: string | null;
}

const toOption = (row: Tables<"airports">): AirportOption => ({
  code: row.iata_code,
  name: row.name,
  city: row.city,
  country: row.country,
  cityPt: row.city_pt,
  countryPt: row.country_pt,
});

/** Fewer letters than this match too much to be useful. */
export const MIN_SEARCH = 2;
export const AIRPORTS_PAGE_SIZE = 100;

export async function fetchAirportsPage(offset: number): Promise<AirportOption[]> {
  const { data, error } = await supabase
    .from("airports")
    .select("*")
    .order("city")
    .order("iata_code")
    .range(offset, offset + AIRPORTS_PAGE_SIZE - 1);
  if (error) throw error;
  return data.map(toOption);
}

/** Every airport in the world, by city, name, country or code. Close spellings count. */
export const airportSearchQuery = (term: string) =>
  queryOptions({
    queryKey: ["airports", "search", term],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("search_airports", { _query: term });
      if (error) throw error;
      return data.map(toOption);
    },
    enabled: term.length >= MIN_SEARCH,
    staleTime: 10 * 60_000,
    placeholderData: keepPreviousData,
  });

export const airportQuery = (code: string) =>
  queryOptions({
    queryKey: ["airports", "code", code],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("airports")
        .select("*")
        .eq("iata_code", code)
        .maybeSingle();
      if (error) throw error;
      return data ? toOption(data) : null;
    },
    staleTime: Infinity,
  });

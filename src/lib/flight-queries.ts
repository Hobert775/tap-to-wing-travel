import { queryOptions } from "@tanstack/react-query";

import { getDeals, getFlightsByIds, getRouteFlights } from "./flights.functions";

export const dealsQuery = queryOptions({ queryKey: ["deals"], queryFn: () => getDeals() });

export const routeFlightsQuery = (from: string, to: string) =>
  queryOptions({
    queryKey: ["flights", from, to],
    queryFn: () => getRouteFlights({ data: { from, to } }),
  });

export const flightsByIdsQuery = (ids: string[]) =>
  queryOptions({
    queryKey: ["flights-by-id", ...ids],
    queryFn: () => getFlightsByIds({ data: { ids } }),
  });

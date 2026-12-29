import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import type { z } from "zod";

import { Button } from "@/components/ui/button";
import { quoteBooking, type Flight } from "@/lib/booking-rules";
import { flightsByIdsQuery } from "@/lib/flight-queries";
import { useI18n } from "@/lib/i18n";
import type { tripSearchSchema } from "@/lib/trip";

export interface Trip {
  outbound: Flight;
  inbound: Flight | null;
  total: number;
}

/** Loads the flights named in the URL and only shows the step when they can still be booked. */
export function TripGuard({
  search,
  children,
}: {
  search: z.output<typeof tripSearchSchema>;
  children: (trip: Trip) => ReactNode;
}) {
  const ids = [search.out, ...(search.back ? [search.back] : [])];
  const { data, isPending, isError } = useQuery(flightsByIdsQuery(ids));
  const { t, tx } = useI18n();

  if (isPending) {
    return <p className="py-16 text-center text-muted-foreground">{t("Loading your flights…")}</p>;
  }

  const outbound = data?.find((f) => f.id === search.out);
  const inbound = search.back ? data?.find((f) => f.id === search.back) : null;
  let problem = isError ? "We couldn't load your flights. Please try again." : "";

  if (!problem && (!outbound || inbound === undefined)) {
    problem = "We couldn't find those flights. Please search again.";
  }
  if (!problem && outbound && inbound !== undefined) {
    const quote = quoteBooking({
      outbound,
      inbound,
      departureDate: search.depart,
      returnDate: search.ret ?? null,
      passengers: search.pax,
    });
    if (quote.ok) return <>{children({ outbound, inbound, total: quote.total })}</>;
    problem = quote.error;
  }

  return (
    <div className="rounded-3xl border border-border p-8 text-center shadow-soft">
      <p className="font-semibold">{tx(problem)}</p>
      <Button asChild className="mt-5 rounded-full">
        <Link to="/">{t("Search flights")}</Link>
      </Button>
    </div>
  );
}

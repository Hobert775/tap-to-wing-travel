import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, type ErrorComponentProps } from "@tanstack/react-router";
import { SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import { FlightFiltersPanel } from "@/components/flight-filters";
import { FlightRoute } from "@/components/flight-route";
import { SearchForm } from "@/components/search-form";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { isRoute } from "@/lib/airports";
import {
  MAX_PASSENGERS,
  filterAndSort,
  fliesOn,
  formatDate,
  formatPrice,
  hasDeparted,
  isIsoDate,
  returnsAfterArrival,
  type Flight,
  type FlightFilters,
  type SortKey,
} from "@/lib/booking-rules";
import { routeFlightsQuery } from "@/lib/flight-queries";

const searchSchema = z.object({
  from: z.string().default("").catch(""),
  to: z.string().default("").catch(""),
  depart: z.string().default("").catch(""),
  ret: z.string().optional().catch(undefined),
  pax: z.number().default(1).catch(1),
  out: z.string().optional().catch(undefined),
  stops: z.array(z.number()).optional().catch(undefined),
  time: z.array(z.string()).optional().catch(undefined),
  max: z.number().optional().catch(undefined),
  sort: z.string().optional().catch(undefined),
});

export const Route = createFileRoute("/search")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({ from: search.from, to: search.to }),
  loader: async ({ context, deps }) => {
    if (isRoute(deps.from, deps.to)) {
      await context.queryClient.ensureQueryData(routeFlightsQuery(deps.from, deps.to));
    }
  },
  head: () => ({
    meta: [
      { title: "Choose your flight | TAPSKY Airlines" },
      { name: "description", content: "Compare TAPSKY flight times, stops and fares." },
      { property: "og:title", content: "Choose your flight | TAPSKY Airlines" },
      { property: "og:description", content: "Compare TAPSKY flight times, stops and fares." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SearchPage,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <p className="p-16 text-center">
      {error instanceof Error ? error.message : "Something went wrong. Please try again."}
    </p>
  ),
  notFoundComponent: () => <p className="p-16 text-center">Page not found.</p>,
});

function SearchPage() {
  const search = Route.useSearch();
  const valid =
    isRoute(search.from, search.to) &&
    isIsoDate(search.depart) &&
    (!search.ret || (isIsoDate(search.ret) && search.ret >= search.depart));

  if (!valid) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h1 className="mb-6 text-3xl font-semibold">Where would you like to go?</h1>
        <SearchForm />
      </div>
    );
  }
  return <Results />;
}

function Results() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [editing, setEditing] = useState(false);
  const { data: flights } = useSuspenseQuery(routeFlightsQuery(search.from, search.to));
  const pax = Math.max(1, Math.min(MAX_PASSENGERS, Math.round(search.pax)));
  const roundTrip = !!search.ret;

  const outboundOptions = flights.filter(
    (f) =>
      f.originCode === search.from && fliesOn(f, search.depart) && !hasDeparted(f, search.depart),
  );
  const chosen = roundTrip ? outboundOptions.find((f) => f.id === search.out) : undefined;
  const choosingReturn = !!chosen;
  const available =
    chosen && search.ret
      ? flights.filter(
          (f) =>
            f.originCode === search.to &&
            fliesOn(f, search.ret ?? "") &&
            returnsAfterArrival(chosen, search.depart, f, search.ret ?? ""),
        )
      : outboundOptions;

  const sort: SortKey = search.sort === "duration" ? "duration" : "price";
  const filters: FlightFilters = {
    stops: search.stops ?? [],
    times: search.time ?? [],
    ...(search.max !== undefined ? { maxPrice: search.max } : {}),
  };
  const results = filterAndSort(available, filters, sort);
  const prices = available.map((f) => f.price);
  const priceRange = prices.length
    ? { min: Math.min(...prices), max: Math.max(...prices) }
    : { min: 0, max: 0 };
  const activeFilters =
    filters.stops.length + filters.times.length + (filters.maxPrice !== undefined ? 1 : 0);

  const date = choosingReturn ? (search.ret ?? search.depart) : search.depart;
  const origin = choosingReturn ? search.to : search.from;
  const destination = choosingReturn ? search.from : search.to;

  const cityOf = (code: string) => flights.find((f) => f.originCode === code)?.originCity ?? code;

  const update = (next: Partial<z.output<typeof searchSchema>>) =>
    navigate({
      search: (prev) => ({ ...prev, ...next }),
      replace: true,
      resetScroll: false,
    });
  const clearFilters = () => update({ stops: undefined, time: undefined, max: undefined });

  function select(flight: Flight) {
    if (roundTrip && !chosen) {
      navigate({
        search: (prev) => ({
          ...prev,
          out: flight.id,
          stops: undefined,
          time: undefined,
          max: undefined,
        }),
      });
      return;
    }
    navigate({
      to: "/book/passengers",
      search: {
        out: chosen?.id ?? flight.id,
        depart: search.depart,
        pax,
        ...(chosen && search.ret ? { back: flight.id, ret: search.ret } : {}),
      },
    });
  }

  const panel = <FlightFiltersPanel filters={filters} priceRange={priceRange} onChange={update} />;

  return (
    <>
      <div className="bg-navy text-navy-foreground">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-semibold">
                {cityOf(origin)} to {cityOf(destination)}
              </h1>
              <p className="mt-1 text-sm text-navy-foreground/75">
                {formatDate(date)} · {pax} {pax === 1 ? "passenger" : "passengers"} ·{" "}
                {roundTrip ? "Round trip" : "One way"}
              </p>
            </div>
            <Button
              variant="secondary"
              className="rounded-full"
              aria-expanded={editing}
              onClick={() => setEditing((v) => !v)}
            >
              {editing ? "Close" : "Edit search"}
            </Button>
          </div>
          {editing ? (
            <div className="mt-6">
              <SearchForm
                key={`${search.from}${search.to}${search.depart}${search.ret}${pax}`}
                initial={{
                  from: search.from,
                  to: search.to,
                  depart: search.depart,
                  ret: search.ret,
                  pax,
                }}
              />
            </div>
          ) : null}
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="hidden h-fit rounded-3xl border border-border p-6 shadow-soft lg:block">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Filters</h2>
            {activeFilters ? (
              <Button variant="link" size="xs" onClick={clearFilters}>
                Clear
              </Button>
            ) : null}
          </div>
          {panel}
        </aside>

        <section aria-label="Flights" className="min-w-0">
          {chosen ? (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-sky-soft p-4">
              <p className="text-sm">
                <span className="font-extrabold">Outbound chosen:</span> {chosen.flightNumber},{" "}
                {formatDate(search.depart)}, {chosen.departureTime} · {formatPrice(chosen.price)}
              </p>
              <Button variant="link" size="sm" onClick={() => update({ out: undefined })}>
                Change
              </Button>
            </div>
          ) : null}

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">
                {roundTrip
                  ? choosingReturn
                    ? "Choose your return"
                    : "Choose your outbound"
                  : "Choose your flight"}
              </h2>
              <p className="text-sm text-muted-foreground" role="status">
                {results.length} of {available.length} flights
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" className="rounded-full lg:hidden">
                    <SlidersHorizontal />
                    Filters{activeFilters ? ` (${activeFilters})` : ""}
                  </Button>
                </SheetTrigger>
                <SheetContent className="overflow-y-auto" aria-describedby={undefined}>
                  <SheetTitle className="mb-6">Filters</SheetTitle>
                  {panel}
                  <Button variant="outline" className="mt-8 w-full" onClick={clearFilters}>
                    Clear filters
                  </Button>
                </SheetContent>
              </Sheet>
              <Select value={sort} onValueChange={(value) => update({ sort: value })}>
                <SelectTrigger aria-label="Sort by" className="w-44 rounded-full font-semibold">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="price">Cheapest first</SelectItem>
                  <SelectItem value="duration">Shortest first</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {results.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border p-10 text-center">
              <p className="font-semibold">
                {available.length
                  ? "No flights match these filters."
                  : "No flights left for these dates. Try another date."}
              </p>
              <Button
                className="mt-4 rounded-full"
                onClick={available.length ? clearFilters : () => setEditing(true)}
              >
                {available.length ? "Clear filters" : "Change dates"}
              </Button>
            </div>
          ) : (
            <ul className="space-y-4">
              {results.map((flight) => (
                <li
                  key={flight.id}
                  data-testid="flight-card"
                  className="grid rounded-3xl border border-border bg-card shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-ring hover:shadow-lift md:grid-cols-[minmax(0,1fr)_12rem]"
                >
                  <div className="p-5 sm:p-6">
                    <p className="mb-4 text-xs font-bold text-muted-foreground">
                      {flight.airline} · {flight.flightNumber} · {flight.aircraft}
                    </p>
                    <FlightRoute flight={flight} />
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-dashed border-border p-5 md:flex-col md:justify-center md:border-t-0 md:border-l">
                    <div className="md:text-center">
                      <p className="text-2xl font-extrabold">{formatPrice(flight.price)}</p>
                      <p className="text-xs text-muted-foreground">
                        {pax > 1 ? `${formatPrice(flight.price * pax)} for ${pax}` : "per person"}
                      </p>
                    </div>
                    <Button
                      className="rounded-full px-6"
                      onClick={() => select(flight)}
                      aria-label={`Select flight ${flight.flightNumber}`}
                    >
                      Select
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

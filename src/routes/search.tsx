import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import { FlightFiltersPanel } from "@/components/flight-filters";
import { FlightHelper } from "@/components/flight-helper";
import { FlightRoute } from "@/components/flight-route";
import { RouteError, RouteNotFound } from "@/components/route-messages";
import { SearchForm } from "@/components/search-form";
import { Badge } from "@/components/ui/badge";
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
  hasDeparted,
  isIsoDate,
  returnsAfterArrival,
  type Flight,
  type FlightFilters,
  type SortKey,
} from "@/lib/booking-rules";
import { routeFlightsQuery } from "@/lib/flight-queries";
import { getT, useI18n } from "@/lib/i18n";
import { STOPOVER_HUB, isStopoverEligible, nightsLabel } from "@/lib/stopover";
import { TRAVEL_CLASSES, classFare, getTravelClass, type TravelClass } from "@/lib/travel-classes";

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
  stopover: z.number().int().min(1).max(5).optional().catch(undefined),
  cabin: z.enum(["economy", "premium", "business", "first"]).default("economy").catch("economy"),
});

export const Route = createFileRoute("/search")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({ from: search.from, to: search.to }),
  loader: async ({ context, deps }) => {
    if (isRoute(deps.from, deps.to)) {
      await context.queryClient.ensureQueryData(routeFlightsQuery(deps.from, deps.to));
    }
  },
  head: () => {
    const t = getT();
    const title = `${t("Choose your flight")} | TAPSKY Airlines`;
    const description = t("Compare TAPSKY flight times, stops and fares.");
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  component: SearchPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function SearchPage() {
  const search = Route.useSearch();
  const { t } = useI18n();
  const valid =
    isRoute(search.from, search.to) &&
    isIsoDate(search.depart) &&
    (!search.ret || (isIsoDate(search.ret) && search.ret >= search.depart));

  if (!valid) {
    return (
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-12 sm:px-6">
        <div>
          <h1 className="mb-6 text-3xl font-semibold">{t("Where would you like to go?")}</h1>
          <SearchForm />
        </div>
        <div className="max-w-xl">
          <FlightHelper />
        </div>
      </div>
    );
  }
  return <Results />;
}

function Results() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [editing, setEditing] = useState(false);
  const { lang, t, price, date: formatted, city } = useI18n();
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

  const cityOf = (code: string) =>
    city(flights.find((f) => f.originCode === code)?.originCity ?? code);

  const update = (next: Partial<z.output<typeof searchSchema>>) =>
    navigate({
      search: (prev) => ({ ...prev, ...next }),
      replace: true,
      resetScroll: false,
    });
  const clearFilters = () => update({ stops: undefined, time: undefined, max: undefined });

  const cabin: TravelClass = search.cabin ?? "economy";
  const cabinInfo = getTravelClass(cabin);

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
        cabin,
        ...(chosen && search.ret ? { back: flight.id, ret: search.ret } : {}),
        ...(search.stopover ? { stopover: search.stopover } : {}),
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
                {t("{from} to {to}", { from: cityOf(origin), to: cityOf(destination) })}
              </h1>
              <p className="mt-1 text-sm text-navy-foreground/75">
                {formatted(date)} · {t(pax === 1 ? "{n} passenger" : "{n} passengers", { n: pax })}{" "}
                · {roundTrip ? t("Round trip") : t("One way")}
              </p>
            </div>
            <Button
              variant="secondary"
              className="rounded-full"
              aria-expanded={editing}
              onClick={() => setEditing((v) => !v)}
            >
              {editing ? t("Close") : t("Edit search")}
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
                  stopover: search.stopover,
                  cabin,
                }}
              />
            </div>
          ) : null}
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <div className="order-2 space-y-6 lg:order-1">
          <aside className="hidden h-fit rounded-3xl border border-border p-6 shadow-soft lg:block">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-semibold">{t("Filters")}</h2>
              {activeFilters ? (
                <Button variant="link" size="xs" onClick={clearFilters}>
                  {t("Clear")}
                </Button>
              ) : null}
            </div>
            {panel}
          </aside>
          <FlightHelper
            routeContext={`${origin} -> ${destination}, ${formatted(date)}, ${pax} pax`}
          />
        </div>

        <section aria-label={t("Flights")} className="order-1 min-w-0 lg:order-2">
          <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label={lang === "pt" ? "Classe de viagem" : "Travel class"}>
            {TRAVEL_CLASSES.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={cabin === item.id}
                onClick={() => update({ cabin: item.id })}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  cabin === item.id
                    ? "border-navy bg-navy text-navy-foreground"
                    : "border-border bg-card text-foreground hover:border-ring"
                }`}
              >
                {item.name[lang]}
              </button>
            ))}
          </div>

          {search.stopover ? (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ring/30 bg-sky-soft/60 p-4">
              <p className="text-sm font-semibold">
                {lang === "pt"
                  ? `Escala prolongada ativa: ${nightsLabel(search.stopover, lang)} em ${STOPOVER_HUB.cityPt} sem custo extra na tarifa`
                  : `Stopover active: ${nightsLabel(search.stopover, lang)} in ${STOPOVER_HUB.city} at no extra airfare`}
              </p>
              <Button variant="link" size="sm" onClick={() => update({ stopover: undefined })}>
                {lang === "pt" ? "Remover" : "Remove"}
              </Button>
            </div>
          ) : null}

          {chosen ? (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-sky-soft p-4">
              <p className="text-sm">
                <span className="font-extrabold">{t("Outbound chosen:")}</span>{" "}
                {chosen.flightNumber}, {formatted(search.depart)}, {chosen.departureTime} ·{" "}
                {price(chosen.price)}
              </p>
              <Button variant="link" size="sm" onClick={() => update({ out: undefined })}>
                {t("Change")}
              </Button>
            </div>
          ) : null}

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">
                {roundTrip
                  ? choosingReturn
                    ? t("Choose your return")
                    : t("Choose your outbound")
                  : t("Choose your flight")}
              </h2>
              <p className="text-sm text-muted-foreground" role="status">
                {t("{shown} of {total} flights", {
                  shown: results.length,
                  total: available.length,
                })}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" className="rounded-full lg:hidden">
                    <SlidersHorizontal />
                    {t("Filters")}
                    {activeFilters ? ` (${activeFilters})` : ""}
                  </Button>
                </SheetTrigger>
                <SheetContent className="overflow-y-auto" aria-describedby={undefined}>
                  <SheetTitle className="mb-6">{t("Filters")}</SheetTitle>
                  {panel}
                  <Button variant="outline" className="mt-8 w-full" onClick={clearFilters}>
                    {t("Clear filters")}
                  </Button>
                </SheetContent>
              </Sheet>
              <Select value={sort} onValueChange={(value) => update({ sort: value })}>
                <SelectTrigger
                  aria-label={t("Sort by")}
                  className="w-56 rounded-full font-semibold"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="price">{t("Cheapest first")}</SelectItem>
                  <SelectItem value="duration">{t("Shortest first")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {results.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border p-10 text-center">
              <p className="font-semibold">
                {available.length
                  ? t("No flights match these filters.")
                  : t("No flights left for these dates. Try another date.")}
              </p>
              <Button
                className="mt-4 rounded-full"
                onClick={available.length ? clearFilters : () => setEditing(true)}
              >
                {available.length ? t("Clear filters") : t("Change dates")}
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
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-bold text-muted-foreground">
                        {flight.airline} · {flight.flightNumber} · {flight.aircraft}
                      </p>
                      {isStopoverEligible(flight) ? (
                        <Badge variant="secondary" className="rounded-full text-xs font-bold">
                          {lang === "pt" ? "Elegível para stopover" : "Stopover eligible"}
                        </Badge>
                      ) : null}
                    </div>
                    <FlightRoute flight={flight} stopoverNights={search.stopover} />
                    <p className="mt-3 text-xs text-muted-foreground">
                      <span className="font-bold text-foreground">{cabinInfo.name[lang]}</span> ·{" "}
                      {cabinInfo.summary[lang]}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-dashed border-border p-5 md:flex-col md:justify-center md:border-t-0 md:border-l">
                    <div className="md:text-center">
                      <p className="text-2xl font-extrabold">
                        {price(classFare(flight.price, cabin))}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {pax > 1
                          ? t("{price} for {n}", {
                              price: price(classFare(flight.price, cabin) * pax),
                              n: pax,
                            })
                          : t("per person")}
                      </p>
                    </div>
                    <Button
                      className="rounded-full px-6"
                      onClick={() => select(flight)}
                      aria-label={t("Select flight {flight}", { flight: flight.flightNumber })}
                    >
                      {t("Select")}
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

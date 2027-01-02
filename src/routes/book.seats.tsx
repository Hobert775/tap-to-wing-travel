import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";

import { BookingSteps } from "@/components/booking-steps";
import { FlightHelper } from "@/components/flight-helper";
import { SeatLegend, SeatMap } from "@/components/seat-map";
import { TripGuard, type Trip } from "@/components/trip-guard";
import { Button } from "@/components/ui/button";
import { getOccupiedSeats } from "@/lib/bookings.functions";
import { getT, useI18n } from "@/lib/i18n";
import { seatFee, seatsFee } from "@/lib/seats";
import { seatDraft, tripSearchSchema, type SeatChoice } from "@/lib/trip";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/book/seats")({
  validateSearch: tripSearchSchema,
  head: () => {
    const t = getT();
    const title = `${t("Choose your seats")} | TAPSKY Airlines`;
    const description = t("Pick your seats on the cabin map.");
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
  component: SeatsPage,
});

function SeatsPage() {
  const search = Route.useSearch();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <BookingSteps current={2} />
      <TripGuard search={search}>{(trip) => <SeatPicker trip={trip} />}</TripGuard>
    </div>
  );
}

type Leg = keyof SeatChoice;

function SeatPicker({ trip }: { trip: Trip }) {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const pax = search.pax;
  const { t, price, city } = useI18n();
  const feeOf = (seat: string) => (seatFee(seat) ? `+${price(seatFee(seat))}` : t("Free"));
  const [leg, setLeg] = useState<Leg>("outbound");
  const [seats, setSeats] = useState<SeatChoice>({ outbound: [], inbound: [] });
  const [notice, setNotice] = useState("");
  useEffect(() => setSeats(seatDraft.read(search)), [search]);

  const legs = [
    { id: "outbound" as Leg, label: t("Outbound"), flight: trip.outbound, date: search.depart },
    ...(trip.inbound && search.ret
      ? [{ id: "inbound" as Leg, label: t("Return"), flight: trip.inbound, date: search.ret }]
      : []),
  ];
  const active = legs.find((l) => l.id === leg) ?? legs[0]!;

  const lookup = useServerFn(getOccupiedSeats);
  const occupancy = useQuery({
    queryKey: ["occupied-seats", active.flight.id, active.date],
    queryFn: () => lookup({ data: { flightId: active.flight.id, date: active.date } }),
    staleTime: 0,
  });
  const occupied = new Set(occupancy.data ?? []);

  function save(next: SeatChoice) {
    setSeats(next);
    seatDraft.write(search, next);
  }

  // Drop any remembered seat that has since been taken.
  useEffect(() => {
    if (!occupancy.data) return;
    const free = seats[active.id].filter((seat) => !occupancy.data.includes(seat));
    if (free.length !== seats[active.id].length) {
      save({ ...seats, [active.id]: free });
      setNotice(t("A seat you had chosen has been taken. Please pick another."));
    }
  });

  function toggle(seat: string) {
    const current = seats[active.id];
    setNotice("");
    if (current.includes(seat)) {
      save({ ...seats, [active.id]: current.filter((s) => s !== seat) });
    } else if (current.length < pax) {
      save({ ...seats, [active.id]: [...current, seat] });
    } else if (pax === 1) {
      save({ ...seats, [active.id]: [seat] });
    } else {
      setNotice(t("You've chosen all {n} seats. Deselect one to pick another.", { n: pax }));
    }
  }

  const selected = seats[active.id];
  const incomplete = legs.find((l) => seats[l.id].length !== pax);
  const missing = pax - selected.length;
  const fees = seatsFee(seats.outbound) + (trip.inbound ? seatsFee(seats.inbound) : 0);

  const action = !incomplete ? (
    <Button
      className="h-12 w-full rounded-xl text-base"
      onClick={() => navigate({ to: "/book/review", search })}
    >
      {t("Continue to summary")}
    </Button>
  ) : missing === 0 ? (
    <Button
      className="h-12 w-full rounded-xl text-base"
      onClick={() => {
        setLeg(incomplete.id);
        setNotice("");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
    >
      {incomplete.id === "outbound" ? t("Choose outbound seats") : t("Choose return seats")}
    </Button>
  ) : (
    <Button className="h-12 w-full rounded-xl text-base" disabled>
      {t(missing === 1 ? "Choose {n} more seat" : "Choose {n} more seats", { n: missing })}
    </Button>
  );

  return (
    <div>
      <h1 className="text-2xl font-semibold sm:text-3xl">{t("Choose your seats")}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {t(
          legs.length > 1
            ? pax === 1
              ? "Pick {n} seat for each flight."
              : "Pick {n} seats for each flight."
            : pax === 1
              ? "Pick {n} seat."
              : "Pick {n} seats.",
          { n: pax },
        )}{" "}
        {t("Seat fees are per seat and per flight.")}
      </p>

      {legs.length > 1 ? (
        <div role="group" aria-label={t("Flight")} className="mt-5 flex flex-wrap gap-2">
          {legs.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === active.id}
              onClick={() => {
                setLeg(item.id);
                setNotice("");
              }}
              className={cn(
                "cursor-pointer rounded-full border px-4 py-2 text-sm font-bold transition-colors",
                item.id === active.id
                  ? "border-navy bg-navy text-navy-foreground"
                  : "border-border hover:border-ring",
              )}
            >
              {item.label} · {seats[item.id].length}/{pax}
            </button>
          ))}
        </div>
      ) : null}

      <div className="mt-6 grid items-start gap-6 pb-28 lg:grid-cols-[minmax(0,1fr)_22rem] lg:pb-0">
        <aside className="space-y-6 rounded-3xl border border-border p-5 shadow-soft lg:sticky lg:top-24 lg:order-2">
          <SeatLegend />
          <div className="border-t border-border pt-5">
            <p className="text-sm font-extrabold">
              {active.label}:{" "}
              {t("{from} to {to}", {
                from: city(active.flight.originCity),
                to: city(active.flight.destinationCity),
              })}
            </p>
            <p className="text-xs text-muted-foreground">
              {active.flight.flightNumber} ·{" "}
              {t("{n} of {total} chosen", { n: selected.length, total: pax })}
            </p>
            {selected.length ? (
              <ul className="mt-3 space-y-2" aria-label={t("Selected seats")}>
                {selected.map((seat) => (
                  <li
                    key={seat}
                    className="flex items-center justify-between rounded-xl bg-sky-soft px-3 py-2 text-sm"
                  >
                    <span className="font-extrabold">{t("Seat {seat}", { seat })}</span>
                    <span className="font-bold">{feeOf(seat)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">{t("Tap a seat on the map.")}</p>
            )}
            <div className="mt-4 flex justify-between text-sm">
              <span>{t("Seat fees, all flights")}</span>
              <span className="font-extrabold">{price(fees)}</span>
            </div>
          </div>
          <p role="status" className="text-sm font-semibold text-destructive empty:hidden">
            {notice}
          </p>
          <div className="hidden lg:block">{action}</div>
          <Button asChild variant="link" className="px-0">
            <Link to="/book/passengers" search={search}>
              {t("Back to passenger details")}
            </Link>
          </Button>
          <FlightHelper
            routeContext={`${trip.outbound.originCode} -> ${trip.outbound.destinationCode}, ${search.depart}, ${search.pax} pax`}
          />
        </aside>

        <div className="min-w-0 lg:order-1">
          {occupancy.isPending ? (
            <p className="py-16 text-center text-muted-foreground">{t("Loading the seat map…")}</p>
          ) : occupancy.isError ? (
            <div className="py-16 text-center">
              <p className="font-semibold">{t("We couldn't load the seat map.")}</p>
              <Button className="mt-4 rounded-full" onClick={() => occupancy.refetch()}>
                {t("Try again")}
              </Button>
            </div>
          ) : (
            <SeatMap occupied={occupied} selected={selected} onToggle={toggle} />
          )}
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background p-3 shadow-lift lg:hidden">
        <p className="mb-2 truncate text-center text-xs font-bold">
          {notice ||
            (selected.length
              ? selected.map((s) => `${s} ${feeOf(s)}`).join(" · ")
              : t("No seats chosen yet"))}
        </p>
        {action}
      </div>
    </div>
  );
}

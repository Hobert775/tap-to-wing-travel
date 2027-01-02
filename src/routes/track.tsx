import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Clock, Gauge, MapPin, Plane, Radio, RefreshCw, Search } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDuration } from "@/lib/booking-rules";
import { getLiveFlightInfo, statusLabel, type FlightStatus } from "@/lib/flight-tracker";
import { trackFlights } from "@/lib/flights.functions";
import { useI18n } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/lang";

const COPY = {
  en: {
    headTitle: "Live Flight Tracker | TAPSKY Airlines",
    description: "Track TAPSKY flights in real time by flight number, airport, or city.",
    title: "Live flight tracker",
    intro: "Real-time departure, arrival, gate, and in-flight progress updates.",
    placeholder: "Flight number, airport or city (e.g. TS101, LIS, Paris)",
    search: "Track",
    refresh: "Refresh",
    live: "Auto-updates every 30s",
    all: "All",
    terminalGate: "Terminal {terminal} · Gate {gate}",
    belt: "Baggage belt {belt}",
    remaining: "{time} remaining",
    altitude: "{alt} ft",
    speed: "{speed} km/h",
    empty: "No active flights matched your search today.",
    error: "We couldn't load live flights right now.",
    tryAgain: "Try again",
  },
  pt: {
    headTitle: "Rastreio de Voos | TAPSKY Airlines",
    description: "Acompanhe os voos TAPSKY em tempo real por número de voo, aeroporto ou cidade.",
    title: "Rastreio de voos em tempo real",
    intro: "Estado de partida, chegada, porta de embarque e progresso em voo.",
    placeholder: "Número de voo, aeroporto ou cidade (ex.: TS101, LIS, Paris)",
    search: "Rastrear",
    refresh: "Atualizar",
    live: "Atualização automática a cada 30s",
    all: "Todos",
    terminalGate: "Terminal {terminal} · Porta {gate}",
    belt: "Tapete de bagagem {belt}",
    remaining: "Faltam {time}",
    altitude: "{alt} pés",
    speed: "{speed} km/h",
    empty: "Nenhum voo ativo correspondeu à sua pesquisa hoje.",
    error: "Não foi possível carregar os voos em tempo real.",
    tryAgain: "Tentar novamente",
  },
} as const;

const STATUS_BADGE: Record<FlightStatus, string> = {
  in_flight: "bg-navy text-navy-foreground",
  boarding: "bg-sky text-sky-foreground",
  scheduled: "bg-secondary text-secondary-foreground",
  landed: "bg-muted text-muted-foreground",
};

export const Route = createFileRoute("/track")({
  head: () => {
    const { headTitle: title, description } = COPY[getLang()];
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: TrackPage,
});

function TrackPage() {
  const { lang, city } = useI18n();
  const copy = COPY[lang];
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<FlightStatus | "all">("all");
  const [now, setNow] = useState(() => new Date());

  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ["track-flights", query],
    queryFn: () => trackFlights({ data: query ? { query } : undefined }),
    refetchInterval: 30_000,
  });

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    setQuery(input.trim());
  }

  const enriched = (data ?? []).map((flight) => ({
    flight,
    live: getLiveFlightInfo(flight, now),
  }));
  const filtered =
    statusFilter === "all"
      ? enriched
      : enriched.filter((item) => item.live.status === statusFilter);

  const statuses: Array<FlightStatus | "all"> = [
    "all",
    "in_flight",
    "boarding",
    "scheduled",
    "landed",
  ];

  return (
    <>
      <PageHeader title={copy.title} intro={copy.intro} />
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6">
        <div className="rounded-3xl border border-border bg-card p-4 shadow-soft sm:p-6">
          <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={copy.placeholder}
                className="h-12 rounded-xl pl-10"
              />
            </div>
            <Button
              type="submit"
              className="h-12 rounded-xl bg-sky px-6 font-extrabold text-sky-foreground hover:bg-sky/85"
            >
              {copy.search}
            </Button>
          </form>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2" role="group">
              {statuses.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={statusFilter === s}
                  onClick={() => setStatusFilter(s)}
                  className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    statusFilter === s
                      ? "border-navy bg-navy text-navy-foreground"
                      : "border-border bg-background text-foreground hover:border-ring"
                  }`}
                >
                  {s === "all" ? copy.all : statusLabel(s, lang)}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Radio className="size-3.5 text-ring" aria-hidden="true" />
                {copy.live}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-full"
                disabled={isFetching}
                onClick={() => {
                  setNow(new Date());
                  void refetch();
                }}
              >
                <RefreshCw className={`mr-1.5 size-3.5 ${isFetching ? "animate-spin" : ""}`} />
                {copy.refresh}
              </Button>
            </div>
          </div>
        </div>

        {isPending ? (
          <p className="py-12 text-center text-muted-foreground">...</p>
        ) : isError ? (
          <div className="rounded-3xl border border-border p-8 text-center">
            <p className="font-semibold">{copy.error}</p>
            <Button className="mt-4 rounded-full" onClick={() => void refetch()}>
              {copy.tryAgain}
            </Button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border p-10 text-center">
            <p className="font-semibold">{copy.empty}</p>
          </div>
        ) : (
          <ul className="space-y-4">
            {filtered.map(({ flight, live }) => (
              <li
                key={flight.id}
                className="rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-base font-extrabold">{flight.flightNumber}</span>
                    <span className="text-xs font-semibold text-muted-foreground">
                      {flight.airline} · {flight.aircraft}
                    </span>
                  </div>
                  <Badge className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_BADGE[live.status]}`}>
                    {statusLabel(live.status, lang)}
                  </Badge>
                </div>

                <div className="mt-5 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4">
                  <div>
                    <p className="text-2xl font-extrabold tabular-nums">{flight.departureTime}</p>
                    <p className="text-sm font-bold">{flight.originCode}</p>
                    <p className="text-xs text-muted-foreground">{city(flight.originCity)}</p>
                  </div>

                  <div className="min-w-0">
                    <div className="relative my-2 h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-sky transition-all duration-500"
                        style={{ width: `${live.progress}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{formatDuration(flight.durationMinutes)}</span>
                      {live.status === "in_flight" ? (
                        <span className="flex items-center gap-1 font-bold text-foreground">
                          <Plane className="size-3.5 text-ring" aria-hidden="true" />
                          {live.progress}% ·{" "}
                          {copy.remaining.replace(
                            "{time}",
                            formatDuration(live.remainingMinutes),
                          )}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-2xl font-extrabold tabular-nums">{flight.arrivalTime}</p>
                    <p className="text-sm font-bold">{flight.destinationCode}</p>
                    <p className="text-xs text-muted-foreground">{city(flight.destinationCity)}</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border/70 pt-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5 font-semibold text-foreground">
                    <MapPin className="size-3.5 text-ring" aria-hidden="true" />
                    {copy.terminalGate
                      .replace("{terminal}", live.terminal)
                      .replace("{gate}", live.gate)}
                  </span>
                  {live.altitudeFt && live.speedKmh ? (
                    <span className="flex items-center gap-1.5">
                      <Gauge className="size-3.5 text-ring" aria-hidden="true" />
                      {copy.altitude.replace(
                        "{alt}",
                        live.altitudeFt.toLocaleString(lang === "pt" ? "pt-PT" : "en-IE"),
                      )}{" "}
                      · {copy.speed.replace("{speed}", String(live.speedKmh))}
                    </span>
                  ) : null}
                  {live.baggageBelt ? (
                    <span className="flex items-center gap-1.5 font-semibold text-foreground">
                      <Clock className="size-3.5 text-ring" aria-hidden="true" />
                      {copy.belt.replace("{belt}", live.baggageBelt)}
                    </span>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

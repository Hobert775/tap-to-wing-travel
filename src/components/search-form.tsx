import { useNavigate } from "@tanstack/react-router";
import { ArrowRightLeft, MapPin, Minus, Plus, Search } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { isRoute } from "@/lib/airports";
import { MAX_PASSENGERS, addDays, todayInPortugal } from "@/lib/booking-rules";
import { useI18n, type TKey } from "@/lib/i18n";
import {
  MAX_STOPOVER_NIGHTS,
  MIN_STOPOVER_NIGHTS,
  STOPOVER_HUB,
  diffDays,
  nightsLabel,
} from "@/lib/stopover";
import { TRAVEL_CLASSES, type TravelClass } from "@/lib/travel-classes";
import { cn } from "@/lib/utils";

import { AirportField } from "./airport-field";
import { DateField } from "./date-field";

const TRIGGER = "h-12 rounded-xl bg-background text-sm font-semibold shadow-none";

export interface SearchValues {
  from?: string;
  to?: string;
  depart?: string;
  ret?: string | undefined;
  pax?: number;
  stopover?: number | undefined;
  cabin?: TravelClass | undefined;
}

function Field({
  label,
  htmlFor,
  className,
  children,
}: {
  label: string;
  htmlFor: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-bold text-muted-foreground">
        {label}
      </label>
      {children}
    </div>
  );
}

export function SearchForm({ initial = {} }: { initial?: SearchValues }) {
  const navigate = useNavigate();
  const { lang, t, tx } = useI18n();
  const today = todayInPortugal();
  const [roundTrip, setRoundTrip] = useState(initial.depart ? !!initial.ret : true);
  const [from, setFrom] = useState(initial.from || "LIS");
  const [to, setTo] = useState(initial.to || "");
  const [depart, setDepart] = useState(
    initial.depart && initial.depart >= today ? initial.depart : addDays(today, 14),
  );
  const [ret, setRet] = useState(initial.ret || addDays(depart, 7));
  const [pax, setPax] = useState(String(initial.pax || 1));
  const [cabin, setCabin] = useState<TravelClass>(initial.cabin ?? "economy");
  const [stopoverEnabled, setStopoverEnabled] = useState(!!initial.stopover);
  const [stopoverNights, setStopoverNights] = useState(initial.stopover ?? 3);
  const [error, setError] = useState<TKey | "">("");

  const hubCity = lang === "pt" ? STOPOVER_HUB.cityPt : STOPOVER_HUB.city;
  const baseTripDays = roundTrip ? diffDays(depart, ret) : 0;
  const totalTripDays = baseTripDays + (stopoverEnabled ? stopoverNights : 0);

  function changeDepart(value: string) {
    setDepart(value);
    if (ret < value) setRet(addDays(value, 7));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!isRoute(from, to)) {
      setError(to ? "Choose two different airports." : "Choose where you're flying to.");
      return;
    }
    setError("");
    navigate({
      to: "/search",
      search: {
        from,
        to,
        depart,
        pax: Number(pax),
        cabin,
        ...(roundTrip ? { ret } : {}),
        ...(stopoverEnabled ? { stopover: stopoverNights } : {}),
      },
    });
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-3xl border border-border bg-card p-4 text-card-foreground shadow-lift sm:p-6"
    >
      <div
        role="group"
        aria-label={t("Trip type")}
        className="mb-4 inline-flex rounded-full bg-muted p-1"
      >
        {[
          { label: "Round trip" as const, value: true },
          { label: "One way" as const, value: false },
        ].map((option) => (
          <button
            key={option.label}
            type="button"
            aria-pressed={roundTrip === option.value}
            onClick={() => setRoundTrip(option.value)}
            className={cn(
              "cursor-pointer rounded-full px-4 py-1.5 text-sm font-bold transition-colors",
              roundTrip === option.value
                ? "bg-navy text-navy-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t(option.label)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-12">
        <div className="col-span-2 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-end lg:col-span-12 xl:col-span-5">
          <Field label={t("From")} htmlFor="from">
            <AirportField
              id="from"
              label={t("From")}
              value={from}
              placeholder={t("Departure")}
              onChange={(value) => {
                setFrom(value);
                setError("");
              }}
            />
          </Field>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="justify-self-end rounded-full sm:mb-1.5 sm:justify-self-auto"
            aria-label={t("Swap departure and destination")}
            disabled={!to}
            onClick={() => {
              setFrom(to);
              setTo(from);
            }}
          >
            <ArrowRightLeft className="rotate-90 sm:rotate-0" />
          </Button>
          <Field label={t("To")} htmlFor="to">
            <AirportField
              id="to"
              label={t("To")}
              value={to}
              placeholder={t("Where to?")}
              onChange={(value) => {
                setTo(value);
                setError("");
              }}
            />
          </Field>
        </div>
        <Field label={t("Departure")} htmlFor="depart" className="lg:col-span-4 xl:col-span-2">
          <DateField id="depart" value={depart} min={today} onChange={changeDepart} />
        </Field>
        <Field label={t("Return")} htmlFor="return" className="lg:col-span-4 xl:col-span-2">
          <DateField id="return" value={ret} min={depart} onChange={setRet} disabled={!roundTrip} />
        </Field>
        <Field label={t("Passengers")} htmlFor="passengers" className="lg:col-span-2 xl:col-span-1">
          <Select value={pax} onValueChange={setPax}>
            <SelectTrigger id="passengers" className={TRIGGER}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: MAX_PASSENGERS }, (_, i) => String(i + 1)).map((n) => (
                <SelectItem key={n} value={n}>
                  {n}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field
          label={lang === "pt" ? "Classe" : "Class"}
          htmlFor="cabin-class"
          className="col-span-2 lg:col-span-4 xl:col-span-2"
        >
          <Select value={cabin} onValueChange={(val) => setCabin(val as TravelClass)}>
            <SelectTrigger id="cabin-class" className={TRIGGER}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TRAVEL_CLASSES.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.name[lang]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <div className="col-span-2 flex items-end lg:col-span-2 xl:col-span-12">
          <Button
            type="submit"
            className="h-12 w-full rounded-xl bg-sky text-base font-extrabold text-sky-foreground hover:bg-sky/85"
          >
            <Search />
            {t("Search")}
          </Button>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-border bg-muted/40 p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label
            htmlFor="stopover-toggle"
            className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold"
          >
            <MapPin className="size-4 text-ring" aria-hidden="true" />
            <span>
              {lang === "pt"
                ? `Adicionar escala prolongada em ${hubCity}`
                : `Add a stopover in ${hubCity}`}
            </span>
          </label>
          <Switch
            id="stopover-toggle"
            checked={stopoverEnabled}
            onCheckedChange={setStopoverEnabled}
          />
        </div>

        {stopoverEnabled ? (
          <div className="mt-3.5 flex flex-col gap-3 border-t border-border/70 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 items-center gap-3">
              <span className="shrink-0 text-xs font-bold text-muted-foreground">
                {lang === "pt" ? "Duração da escala" : "Stopover length"}
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="size-7 rounded-full"
                  aria-label={lang === "pt" ? "Menos noites" : "Fewer nights"}
                  disabled={stopoverNights <= MIN_STOPOVER_NIGHTS}
                  onClick={() =>
                    setStopoverNights((n) => Math.max(MIN_STOPOVER_NIGHTS, n - 1))
                  }
                >
                  <Minus className="size-3.5" />
                </Button>
                <span className="min-w-20 text-center text-sm font-extrabold">
                  {nightsLabel(stopoverNights, lang)}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="size-7 rounded-full"
                  aria-label={lang === "pt" ? "Mais noites" : "More nights"}
                  disabled={stopoverNights >= MAX_STOPOVER_NIGHTS}
                  onClick={() =>
                    setStopoverNights((n) => Math.min(MAX_STOPOVER_NIGHTS, n + 1))
                  }
                >
                  <Plus className="size-3.5" />
                </Button>
              </div>
              <Slider
                aria-label={lang === "pt" ? "Noites de escala" : "Stopover nights"}
                min={MIN_STOPOVER_NIGHTS}
                max={MAX_STOPOVER_NIGHTS}
                step={1}
                value={[stopoverNights]}
                onValueChange={([val]) => {
                  if (val !== undefined) setStopoverNights(val);
                }}
                className="hidden max-w-40 sm:flex"
              />
            </div>
            <p className="text-xs font-semibold text-ring" role="status">
              {roundTrip
                ? lang === "pt"
                  ? `Duração total da viagem: ${nightsLabel(totalTripDays, lang)} (inclui ${nightsLabel(stopoverNights, lang)} em ${hubCity})`
                  : `Total trip duration: ${nightsLabel(totalTripDays, lang)} (includes ${nightsLabel(stopoverNights, lang)} in ${hubCity})`
                : lang === "pt"
                  ? `Inclui escala de ${nightsLabel(stopoverNights, lang)} em ${hubCity} sem custo adicional`
                  : `Includes ${nightsLabel(stopoverNights, lang)} in ${hubCity} at no extra airfare`}
            </p>
          </div>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="mt-3 text-sm font-semibold text-destructive">
          {tx(error)}
        </p>
      ) : null}
    </form>
  );
}

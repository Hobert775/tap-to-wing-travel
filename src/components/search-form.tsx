import { useNavigate } from "@tanstack/react-router";
import { ArrowRightLeft, Search } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AIRPORTS, getAirport, isServedRoute } from "@/lib/airports";
import { MAX_PASSENGERS, addDays, todayInPortugal } from "@/lib/booking-rules";
import { cn } from "@/lib/utils";

import { DateField } from "./date-field";

const TRIGGER = "h-12 rounded-xl bg-background text-sm font-semibold shadow-none";

export interface SearchValues {
  from?: string;
  to?: string;
  depart?: string;
  ret?: string | undefined;
  pax?: number;
}

function AirportSelect({
  id,
  value,
  placeholder,
  options,
  onChange,
}: {
  id: string;
  value: string;
  placeholder: string;
  options: typeof AIRPORTS;
  onChange: (value: string) => void;
}) {
  const groups = [
    { label: "Portugal", airports: options.filter((a) => a.home) },
    { label: "Worldwide", airports: options.filter((a) => !a.home) },
  ].filter((g) => g.airports.length);

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} className={TRIGGER}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {groups.map((group) => (
          <SelectGroup key={group.label}>
            <SelectLabel>{group.label}</SelectLabel>
            {group.airports.map((a) => (
              <SelectItem key={a.code} value={a.code}>
                {a.city} ({a.code})
              </SelectItem>
            ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  );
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
  const today = todayInPortugal();
  const [roundTrip, setRoundTrip] = useState(initial.depart ? !!initial.ret : true);
  const [from, setFrom] = useState(initial.from || "LIS");
  const [to, setTo] = useState(initial.to || "");
  const [depart, setDepart] = useState(
    initial.depart && initial.depart >= today ? initial.depart : addDays(today, 14),
  );
  const [ret, setRet] = useState(initial.ret || addDays(depart, 7));
  const [pax, setPax] = useState(String(initial.pax || 1));
  const [error, setError] = useState("");

  const fromIsHome = getAirport(from)?.home ?? true;
  const destinations = AIRPORTS.filter((a) => a.home !== fromIsHome);

  function changeFrom(value: string) {
    setFrom(value);
    if (to && !isServedRoute(value, to)) setTo("");
    setError("");
  }

  function changeDepart(value: string) {
    setDepart(value);
    if (ret < value) setRet(addDays(value, 7));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!isServedRoute(from, to)) {
      setError("Choose where you're flying to.");
      return;
    }
    setError("");
    navigate({
      to: "/search",
      search: { from, to, depart, pax: Number(pax), ...(roundTrip ? { ret } : {}) },
    });
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-3xl border border-border bg-card p-4 text-card-foreground shadow-lift sm:p-6"
    >
      <div role="group" aria-label="Trip type" className="mb-4 inline-flex rounded-full bg-muted p-1">
        {[
          { label: "Round trip", value: true },
          { label: "One way", value: false },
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
            {option.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-12">
        <div className="col-span-2 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-2 lg:col-span-12 xl:col-span-5">
          <Field label="From" htmlFor="from">
            <AirportSelect
              id="from"
              value={from}
              placeholder="Departure"
              options={AIRPORTS}
              onChange={changeFrom}
            />
          </Field>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="mb-1.5 rounded-full"
            aria-label="Swap departure and destination"
            disabled={!to}
            onClick={() => {
              setFrom(to);
              setTo(from);
            }}
          >
            <ArrowRightLeft />
          </Button>
          <Field label="To" htmlFor="to">
            <AirportSelect
              id="to"
              value={to}
              placeholder="Where to?"
              options={destinations}
              onChange={(value) => {
                setTo(value);
                setError("");
              }}
            />
          </Field>
        </div>
        <Field label="Departure" htmlFor="depart" className="lg:col-span-4 xl:col-span-2">
          <DateField id="depart" value={depart} min={today} onChange={changeDepart} />
        </Field>
        <Field label="Return" htmlFor="return" className="lg:col-span-4 xl:col-span-2">
          <DateField
            id="return"
            value={ret}
            min={depart}
            onChange={setRet}
            disabled={!roundTrip}
          />
        </Field>
        <Field label="Passengers" htmlFor="passengers" className="lg:col-span-2 xl:col-span-1">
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
        <div className="flex items-end lg:col-span-2">
          <Button
            type="submit"
            className="h-12 w-full rounded-xl bg-sky text-base font-extrabold text-sky-foreground hover:bg-sky/85"
          >
            <Search />
            Search
          </Button>
        </div>
      </div>
      {error ? (
        <p role="alert" className="mt-3 text-sm font-semibold text-destructive">
          {error}
        </p>
      ) : null}
    </form>
  );
}

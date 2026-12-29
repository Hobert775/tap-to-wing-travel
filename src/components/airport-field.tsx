import { useQuery } from "@tanstack/react-query";
import { MapPin } from "lucide-react";
import { useEffect, useState } from "react";

import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { MIN_SEARCH, airportQuery, airportSearchQuery } from "@/lib/airport-search";
import { AIRPORTS, getAirport } from "@/lib/airports";
import { useI18n } from "@/lib/i18n";

/**
 * Picks any airport in the world by typing. It fills the screen on a phone, so the list stays
 * above the keyboard and each result is easy to tap.
 */
export function AirportField({
  id,
  label,
  value,
  placeholder,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  onChange: (code: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [term, setTerm] = useState("");
  const { lang, t, city: cityName, country: countryName } = useI18n();
  // Search results carry their own Portuguese names; the featured list is translated here.
  const cityOf = (airport: { city: string; cityPt?: string | null }) =>
    lang === "pt" ? (airport.cityPt ?? cityName(airport.city)) : airport.city;
  const countryOf = (airport: { country: string; countryPt?: string | null }) =>
    lang === "pt" ? (airport.countryPt ?? countryName(airport.country)) : airport.country;

  // Wait for a pause in typing before asking.
  useEffect(() => {
    const timer = setTimeout(() => setTerm(text.trim()), 200);
    return () => clearTimeout(timer);
  }, [text]);

  const featured = getAirport(value);
  const chosen = useQuery({ ...airportQuery(value), enabled: !!value && !featured });
  const known = featured ?? chosen.data;
  const city = known ? cityOf(known) : undefined;

  const searching = text.trim().length >= MIN_SEARCH;
  const search = useQuery(airportSearchQuery(term));
  const waiting = searching && (term !== text.trim() || search.isFetching);
  const results = searching ? (search.data ?? []) : AIRPORTS;

  function close(next: boolean) {
    setOpen(next);
    if (!next) {
      setText("");
      setTerm("");
    }
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogTrigger
        id={id}
        aria-label={value ? `${label}: ${city ?? value} (${value})` : `${label}: ${placeholder}`}
        className="flex h-12 w-full min-w-0 cursor-pointer items-center gap-2 rounded-xl border border-input bg-background px-3 text-left text-sm font-semibold transition-colors hover:border-ring focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
      >
        <MapPin className="size-4 shrink-0 text-ring" />
        {value ? (
          <>
            <span className="min-w-0 flex-1 truncate">{city ?? value}</span>
            <span className="shrink-0 text-xs font-extrabold text-muted-foreground">{value}</span>
          </>
        ) : (
          <span className="truncate text-muted-foreground">{placeholder}</span>
        )}
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        className="top-0 flex h-dvh max-w-none translate-y-0 flex-col gap-0 p-0 sm:top-[10vh] sm:h-[32rem] sm:max-h-[80vh] sm:max-w-lg sm:overflow-hidden"
      >
        <DialogTitle className="px-4 pt-5 pb-3">{label}</DialogTitle>
        <Command shouldFilter={false} label={label} className="min-h-0 flex-1 bg-background">
          <CommandInput
            value={text}
            onValueChange={setText}
            placeholder={t("City, airport, country or code")}
            className="h-12 text-base"
          />
          <p role="status" className="px-4 pt-3 text-xs font-bold text-muted-foreground">
            {!searching
              ? t("Popular airports. Type to search them all.")
              : waiting
                ? t("Searching…")
                : search.isError
                  ? t("Search isn't working right now. Please try again.")
                  : results.length
                    ? t("Best matches")
                    : t("No airport matches that spelling.")}
          </p>
          <CommandList className="max-h-none flex-1">
            <CommandGroup>
              {results.map((airport) => (
                <CommandItem
                  key={airport.code}
                  value={airport.code}
                  onSelect={() => {
                    onChange(airport.code);
                    close(false);
                  }}
                  className="min-h-14 cursor-pointer gap-3 px-3"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">
                      {cityOf(airport)}, {countryOf(airport)}
                    </span>
                    {"name" in airport ? (
                      <span className="block truncate text-xs opacity-70">{airport.name}</span>
                    ) : null}
                  </span>
                  <span className="shrink-0 text-sm font-extrabold">{airport.code}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}

import { Plane } from "lucide-react";

import { formatDuration, stopsLabel, type Flight } from "@/lib/booking-rules";
import { useI18n } from "@/lib/i18n";
import { isStopoverEligible, nightsLabel, stopoverHubLabel } from "@/lib/stopover";

/** Departure → arrival line, shared by result cards and itineraries. */
export function FlightRoute({
  flight,
  stopoverNights,
}: {
  flight: Flight;
  stopoverNights?: number | undefined;
}) {
  const { lang, t, city } = useI18n();
  const hasStopover = !!stopoverNights && isStopoverEligible(flight);
  const durationText = hasStopover
    ? `${formatDuration(flight.durationMinutes)} + ${nightsLabel(stopoverNights, lang)}`
    : formatDuration(flight.durationMinutes);
  const stopText = hasStopover
    ? lang === "pt"
      ? `${nightsLabel(stopoverNights, lang)} em ${stopoverHubLabel(flight, lang)}`
      : `${nightsLabel(stopoverNights, lang)} in ${stopoverHubLabel(flight, lang)}`
    : stopsLabel(flight, lang);

  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 sm:gap-5">
      <div>
        <p className="text-2xl font-extrabold tabular-nums">{flight.departureTime}</p>
        <p className="text-xs font-bold text-muted-foreground">{flight.originCode}</p>
        <p className="sr-only">{city(flight.originCity)}</p>
      </div>
      <div className="min-w-0 text-center">
        <p className="text-xs font-semibold text-muted-foreground">{durationText}</p>
        <div className="my-1 flex items-center gap-1 text-ring" aria-hidden="true">
          <span className="size-1.5 rounded-full bg-current" />
          <span className="h-px flex-1 border-t border-dashed border-current" />
          {Array.from({ length: flight.stops }, (_, i) => (
            <span key={i} className="contents">
              <span className="size-2 rounded-full border-2 border-current bg-background" />
              <span className="h-px flex-1 border-t border-dashed border-current" />
            </span>
          ))}
          <Plane className="size-4 rotate-45 fill-current" />
        </div>
        <p className="text-xs font-bold text-balance">{stopText}</p>
      </div>
      <div className="text-right">
        <p className="text-2xl font-extrabold tabular-nums">
          {flight.arrivalTime}
          {flight.arrivalDayOffset !== 0 ? (
            <sup
              className="ml-0.5 text-xs text-ring"
              title={t(
                flight.arrivalDayOffset > 0
                  ? "Arrives {n} day(s) later"
                  : "Arrives {n} day(s) earlier",
                { n: Math.abs(flight.arrivalDayOffset) },
              )}
            >
              {flight.arrivalDayOffset > 0 ? "+" : "−"}
              {Math.abs(flight.arrivalDayOffset)}
            </sup>
          ) : null}
        </p>
        <p className="text-xs font-bold text-muted-foreground">{flight.destinationCode}</p>
        <p className="sr-only">{city(flight.destinationCity)}</p>
      </div>
    </div>
  );
}

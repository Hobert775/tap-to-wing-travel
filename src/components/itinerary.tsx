import type { Flight } from "@/lib/booking-rules";
import { useI18n } from "@/lib/i18n";
import { seatFee } from "@/lib/seats";

import { FlightRoute } from "./flight-route";

export function ItineraryLeg({
  label,
  flight,
  date,
  seats,
  stopoverNights,
}: {
  label: string;
  flight: Flight;
  date: string;
  seats?: string[] | undefined;
  stopoverNights?: number | undefined;
}) {
  const { t, price, date: formatted, city } = useI18n();
  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm font-extrabold">
          {label}:{" "}
          {t("{from} to {to}", {
            from: city(flight.originCity),
            to: city(flight.destinationCity),
          })}
        </p>
        <p className="text-xs text-muted-foreground">
          {formatted(date)} · {flight.airline} {flight.flightNumber} · {flight.aircraft}
        </p>
      </div>
      <FlightRoute flight={flight} stopoverNights={stopoverNights} />
      {seats?.length ? (
        <div className="flex flex-wrap items-center gap-2" data-testid="seat-list">
          <span className="text-xs font-bold text-muted-foreground">
            {seats.length === 1 ? t("Seat") : t("Seats")}
          </span>
          {seats.map((seat) => (
            <span key={seat} className="rounded-lg bg-navy px-2 py-1 text-xs text-navy-foreground">
              <strong>{seat}</strong> {seatFee(seat) ? `+${price(seatFee(seat))}` : t("Free")}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

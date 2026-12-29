import { cityName } from "@/lib/airports";
import { formatDate, formatPrice, type Flight } from "@/lib/booking-rules";
import { seatFee } from "@/lib/seats";

import { FlightRoute } from "./flight-route";

export function ItineraryLeg({
  label,
  flight,
  date,
  seats,
}: {
  label: string;
  flight: Flight;
  date: string;
  seats?: string[] | undefined;
}) {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm font-extrabold">
          {label}: {cityName(flight.originCode)} to {cityName(flight.destinationCode)}
        </p>
        <p className="text-xs text-muted-foreground">
          {formatDate(date)} · {flight.airline} {flight.flightNumber} · {flight.aircraft}
        </p>
      </div>
      <FlightRoute flight={flight} />
      {seats?.length ? (
        <div className="flex flex-wrap items-center gap-2" data-testid="seat-list">
          <span className="text-xs font-bold text-muted-foreground">
            {seats.length === 1 ? "Seat" : "Seats"}
          </span>
          {seats.map((seat) => (
            <span key={seat} className="rounded-lg bg-navy px-2 py-1 text-xs text-navy-foreground">
              <strong>{seat}</strong>{" "}
              {seatFee(seat) ? `+${formatPrice(seatFee(seat))}` : "Free"}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

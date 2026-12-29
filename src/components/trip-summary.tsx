import { formatPrice } from "@/lib/booking-rules";
import { seatsFee } from "@/lib/seats";
import type { SeatChoice } from "@/lib/trip";

import { ItineraryLeg } from "./itinerary";
import type { Trip } from "./trip-guard";

export function TripSummary({
  trip,
  departureDate,
  returnDate,
  passengers,
  seats,
}: {
  trip: Trip;
  departureDate: string;
  returnDate: string | undefined;
  passengers: number;
  seats?: SeatChoice;
}) {
  const seatTotal = seats ? seatsFee(seats.outbound) + seatsFee(seats.inbound) : 0;

  return (
    <aside className="rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-6">
      <h2 className="mb-5 text-xl font-semibold">Your trip</h2>
      <div className="space-y-6">
        <ItineraryLeg
          label="Outbound"
          flight={trip.outbound}
          date={departureDate}
          seats={seats?.outbound}
        />
        {trip.inbound && returnDate ? (
          <div className="border-t border-dashed border-border pt-6">
            <ItineraryLeg
              label="Return"
              flight={trip.inbound}
              date={returnDate}
              seats={seats?.inbound}
            />
          </div>
        ) : null}
      </div>
      <div className="mt-6 rounded-2xl bg-sky-soft p-4">
        {seats ? (
          <dl className="mb-3 space-y-1 border-b border-navy/10 pb-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt>Fares</dt>
              <dd className="font-bold">{formatPrice(trip.total)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>Seat fees</dt>
              <dd className="font-bold">{formatPrice(seatTotal)}</dd>
            </div>
          </dl>
        ) : null}
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-sm font-bold">
            Total for {passengers} {passengers === 1 ? "passenger" : "passengers"}
          </p>
          <p className="text-2xl font-extrabold">{formatPrice(trip.total + seatTotal)}</p>
        </div>
      </div>
    </aside>
  );
}

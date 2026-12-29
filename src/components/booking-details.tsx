import type { Booking } from "@/lib/bookings.server";
import { formatPrice } from "@/lib/booking-rules";
import { cn } from "@/lib/utils";

import { ItineraryLeg } from "./itinerary";

export function BookingDetails({ booking }: { booking: Booking }) {
  const cancelled = booking.status === "cancelled";
  const rows = [
    ["Lead passenger", `${booking.firstName} ${booking.lastName}`],
    ["Passengers", String(booking.passengers)],
    ["Email", booking.email],
    ["Phone", booking.phone],
    ["Seat fees", formatPrice(booking.seatFee)],
    ["Total", formatPrice(booking.total)],
  ];

  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-navy p-5 text-navy-foreground sm:px-6">
        <div>
          <p className="text-xs font-semibold text-navy-foreground/70">Booking reference</p>
          <p className="text-2xl font-extrabold tracking-[0.12em]">{booking.reference}</p>
        </div>
        <span
          className={cn(
            "rounded-full px-3 py-1 text-xs font-extrabold",
            cancelled
              ? "bg-destructive text-destructive-foreground"
              : "bg-sky text-sky-foreground",
          )}
        >
          {cancelled ? "Cancelled" : "Confirmed"}
        </span>
      </div>
      <div className="space-y-6 p-5 sm:p-6">
        <ItineraryLeg
          label="Outbound"
          flight={booking.outbound}
          date={booking.departureDate}
          seats={booking.outboundSeats}
        />
        {booking.inbound && booking.returnDate ? (
          <div className="border-t border-dashed border-border pt-6">
            <ItineraryLeg
              label="Return"
              flight={booking.inbound}
              date={booking.returnDate}
              seats={booking.returnSeats}
            />
          </div>
        ) : null}
        <dl className="grid gap-4 border-t border-border pt-6 sm:grid-cols-2">
          {rows.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-xs font-bold text-muted-foreground">{label}</dt>
              <dd className="font-semibold break-words">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

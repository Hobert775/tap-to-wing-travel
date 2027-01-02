import { useMutation, useQuery } from "@tanstack/react-query";
import { Link, createFileRoute, useLocation } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { BookingSteps } from "@/components/booking-steps";
import { FlightHelper } from "@/components/flight-helper";
import { TripGuard, type Trip } from "@/components/trip-guard";
import { TripSummary } from "@/components/trip-summary";
import { Button } from "@/components/ui/button";
import { accountQuery } from "@/lib/account";
import { createBooking } from "@/lib/bookings";
import { getT, useI18n } from "@/lib/i18n";
import type { Passenger } from "@/lib/schemas";
import {
  confirmedBooking,
  passengerDraft,
  seatDraft,
  tripSearchSchema,
  type SeatChoice,
} from "@/lib/trip";

export const Route = createFileRoute("/book/review")({
  validateSearch: tripSearchSchema,
  head: () => {
    const t = getT();
    const title = `${t("Review your booking")} | TAPSKY Airlines`;
    const description = t("Check your flights and details, then confirm.");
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
  component: ReviewPage,
});

function ReviewPage() {
  const search = Route.useSearch();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <BookingSteps current={3} />
      <TripGuard search={search}>{(trip) => <Review trip={trip} />}</TripGuard>
    </div>
  );
}

function Review({ trip }: { trip: Trip }) {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [passenger, setPassenger] = useState<Passenger | null>();
  const [seats, setSeats] = useState<SeatChoice>({ outbound: [], inbound: [] });
  useEffect(() => {
    setSeats(seatDraft.read(search));
    setPassenger(passengerDraft.read());
  }, [search]);

  const { data: account } = useQuery(accountQuery);
  const { lang, t, tx } = useI18n();
  const here = useLocation({ select: (location) => location.href });
  const mutation = useMutation({
    mutationFn: (details: Passenger) =>
      createBooking({
        passenger: details,
        outbound: trip.outbound,
        inbound: trip.inbound ?? null,
        departureDate: search.depart,
        returnDate: trip.inbound ? (search.ret ?? null) : null,
        passengers: search.pax,
        outboundSeats: seats.outbound,
        returnSeats: trip.inbound ? seats.inbound : [],
        stopoverNights: search.stopover,
      }),
    onSuccess: (result, details) => {
      if (!result.ok) {
        toast.error(tx(result.error));
        return;
      }
      confirmedBooking.write({ reference: result.reference, lastName: details.lastName });
      passengerDraft.write(null);
      seatDraft.write(search, null);
      navigate({ to: "/book/confirmation", replace: true });
    },
    onError: () => toast.error(t("We couldn't confirm your booking. Please try again.")),
  });

  if (passenger === undefined) return null;
  if (passenger === null) {
    return (
      <div className="rounded-3xl border border-border p-8 text-center shadow-soft">
        <p className="font-semibold">{t("We need the passenger's details first.")}</p>
        <Button asChild className="mt-5 rounded-full">
          <Link to="/book/passengers" search={search}>
            {t("Add passenger details")}
          </Link>
        </Button>
      </div>
    );
  }

  const seatsChosen =
    seats.outbound.length === search.pax && (!trip.inbound || seats.inbound.length === search.pax);
  if (!seatsChosen && !mutation.data?.ok) {
    return (
      <div className="rounded-3xl border border-border p-8 text-center shadow-soft">
        <p className="font-semibold">{t("Choose your seats before reviewing the booking.")}</p>
        <Button asChild className="mt-5 rounded-full">
          <Link to="/book/seats" search={search}>
            {t("Choose seats")}
          </Link>
        </Button>
      </div>
    );
  }

  const busy = mutation.isPending || mutation.data?.ok === true;

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_26rem]">
      <div className="rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-8">
        <h1 className="text-2xl font-semibold sm:text-3xl">{t("Review your booking")}</h1>
        <dl className="mt-6 grid gap-5 sm:grid-cols-2">
          {[
            [t("Lead passenger"), `${passenger.firstName} ${passenger.lastName}`],
            [t("Passengers"), String(search.pax)],
            [t("Email"), passenger.email],
            [t("Phone"), passenger.phone],
          ].map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-xs font-bold text-muted-foreground">{label}</dt>
              <dd className="font-semibold break-words">{value}</dd>
            </div>
          ))}
        </dl>
        <Button asChild variant="link" className="mt-4 px-0">
          <Link to="/book/passengers" search={search}>
            {t("Edit details")}
          </Link>
        </Button>
        <Button asChild variant="link" className="mt-4 ml-5 px-0">
          <Link to="/book/seats" search={search}>
            {t("Change seats")}
          </Link>
        </Button>
        <p className="mt-4 rounded-2xl bg-sky-soft p-4 text-sm">
          {t(
            "No payment is taken now. Confirming saves your booking and gives you a reference code.",
          )}{" "}
          <Link to="/legal/terms" className="font-bold underline underline-offset-4">
            {t("Terms and Conditions")}
          </Link>{" "}
          ({lang === "pt"
            ? "sem reembolso após a reserva do voo"
            : "no refund once flight has been booked"}
          ).
        </p>
        {account ? (
          <p className="mt-3 text-sm text-muted-foreground">
            {t("This booking will appear under My bookings.")}
          </p>
        ) : account === null ? (
          <p className="mt-3 text-sm text-muted-foreground">
            {t("Booking as a guest.")}{" "}
            <Link
              to="/auth"
              search={{ redirect: here }}
              className="font-semibold text-foreground underline"
            >
              {t("Sign in")}
            </Link>{" "}
            {t("first to keep it under My bookings.")}
          </p>
        ) : null}
        <Button
          className="mt-6 h-12 w-full rounded-xl bg-sky text-base font-extrabold text-sky-foreground hover:bg-sky/85"
          disabled={busy}
          onClick={() => mutation.mutate(passenger)}
        >
          {busy ? t("Confirming…") : t("Confirm Booking")}
        </Button>
      </div>
      <div className="space-y-6">
        <TripSummary
          trip={trip}
          departureDate={search.depart}
          returnDate={search.ret}
          passengers={search.pax}
          seats={seats}
          stopoverNights={search.stopover}
          cabin={search.cabin}
        />
        <FlightHelper
          routeContext={`${trip.outbound.originCode} -> ${trip.outbound.destinationCode}, ${search.depart}, ${search.pax} pax`}
        />
      </div>
    </div>
  );
}

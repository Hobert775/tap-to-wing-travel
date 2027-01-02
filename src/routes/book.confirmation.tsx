import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { CircleCheck, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { BookingDetails } from "@/components/booking-details";
import { BookingSteps } from "@/components/booking-steps";
import { FlightHelper } from "@/components/flight-helper";
import { Button } from "@/components/ui/button";
import { accountQuery } from "@/lib/account";
import { findBooking } from "@/lib/bookings";
import { getT, useI18n } from "@/lib/i18n";
import { confirmedBooking } from "@/lib/trip";

export const Route = createFileRoute("/book/confirmation")({
  head: () => {
    const t = getT();
    const title = `${t("Booking confirmed")} | TAPSKY Airlines`;
    const description = t("Your TAPSKY booking reference and trip details.");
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
  component: ConfirmationPage,
});

function ConfirmationPage() {
  const [saved, setSaved] = useState<{ reference: string; lastName: string } | null>();
  useEffect(() => setSaved(confirmedBooking.read()), []);

  const { data: account } = useQuery(accountQuery);
  const { t } = useI18n();
  const { data: booking } = useQuery({
    queryKey: ["booking", saved?.reference],
    queryFn: () => findBooking(saved?.reference ?? "", saved?.lastName ?? ""),
    enabled: !!saved,
  });

  if (saved === undefined) return null;

  if (saved === null) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-3xl font-semibold">{t("No recent booking")}</h1>
        <p className="mt-3 text-muted-foreground">
          {t("Already booked? Find it with your reference and last name.")}
        </p>
        <Button asChild className="mt-6 rounded-full">
          <Link to="/manage">{t("Manage booking")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <BookingSteps current={4} />
      <div className="mb-8 rounded-3xl bg-sky-soft p-6 text-center sm:p-10">
        <CircleCheck className="mx-auto size-12 text-navy" />
        <h1 className="mt-3 text-3xl font-semibold">{t("Your booking is confirmed")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("Keep this reference code safe.")}</p>
        <p
          data-testid="booking-reference"
          className="mt-4 text-4xl font-extrabold tracking-[0.18em] sm:text-5xl"
        >
          {saved.reference}
        </p>
        <Button
          variant="outline"
          className="mt-5 rounded-full"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(saved.reference);
              toast.success(t("Reference copied"));
            } catch {
              toast.error(t("Couldn't copy. Please write the code down."));
            }
          }}
        >
          <Copy />
          {t("Copy code")}
        </Button>
      </div>
      {booking ? <BookingDetails booking={booking} /> : null}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild className="rounded-full">
          <Link to="/manage" search={{ ref: saved.reference }}>
            {t("Manage booking")}
          </Link>
        </Button>
        {account ? (
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/account">{t("My bookings")}</Link>
          </Button>
        ) : null}
        <Button asChild variant="outline" className="rounded-full">
          <Link to="/">{t("Book another flight")}</Link>
        </Button>
      </div>
      <div className="mt-8">
        <FlightHelper
          routeContext={
            booking
              ? `${booking.reference} · ${booking.outbound.originCode} -> ${booking.outbound.destinationCode}, ${booking.departureDate}`
              : saved.reference
          }
        />
      </div>
    </div>
  );
}

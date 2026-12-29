import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";

import { BookingDetails } from "@/components/booking-details";
import { CancelBookingButton } from "@/components/cancel-booking-button";
import { PageHeader } from "@/components/page-header";
import { ProtectedRoute } from "@/components/protected-route";
import { Button } from "@/components/ui/button";
import type { Account } from "@/lib/account";
import { cancelMyBooking, listMyBookings } from "@/lib/bookings";
import { getT, useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/account")({
  // The server has no session, so it never renders this page's content.
  ssr: false,
  head: () => {
    const t = getT();
    const title = `${t("My bookings")} | TAPSKY Airlines`;
    const description = t("Your TAPSKY trips.");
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
  component: AccountPage,
});

function AccountPage() {
  return (
    <ProtectedRoute from="/account">{(account) => <MyBookings account={account} />}</ProtectedRoute>
  );
}

function MyBookings({ account }: { account: Account }) {
  const queryClient = useQueryClient();
  const { t } = useI18n();
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["my-bookings", account.id],
    queryFn: () => listMyBookings(account.id),
  });
  const cancellation = useMutation({
    mutationFn: cancelMyBooking,
    onSuccess: () => toast.success(t("Your booking has been cancelled.")),
    onError: () => toast.error(t("We couldn't cancel your booking. Please try again.")),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["my-bookings"] }),
  });

  return (
    <>
      <PageHeader
        title={t("My bookings")}
        intro={t("Signed in as {email}", { email: account.email })}
      />
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        {isPending ? (
          <p className="text-center text-muted-foreground">{t("Loading…")}</p>
        ) : isError ? (
          <div className="text-center">
            <p className="font-semibold">{t("We couldn't load your bookings.")}</p>
            <Button className="mt-4 rounded-full" onClick={() => refetch()}>
              {t("Try again")}
            </Button>
          </div>
        ) : data.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border p-8 text-center">
            <p className="font-semibold">{t("You have no bookings yet.")}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {t("Booked without signing in? Find it under Manage booking with your reference.")}
            </p>
            <Button asChild className="mt-5 rounded-full">
              <Link to="/">{t("Search flights")}</Link>
            </Button>
          </div>
        ) : (
          <ul className="space-y-10">
            {data.map((booking) => (
              <li key={booking.id}>
                <BookingDetails booking={booking} />
                {booking.status === "confirmed" ? (
                  <CancelBookingButton
                    reference={booking.reference}
                    busy={cancellation.isPending && cancellation.variables === booking.id}
                    disabled={cancellation.isPending}
                    onConfirm={() => cancellation.mutate(booking.id)}
                  />
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

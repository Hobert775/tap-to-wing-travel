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

export const Route = createFileRoute("/account")({
  // The server has no session, so it never renders this page's content.
  ssr: false,
  head: () => ({
    meta: [
      { title: "My bookings | TAPSKY Airlines" },
      { name: "description", content: "Your TAPSKY trips." },
      { property: "og:title", content: "My bookings | TAPSKY Airlines" },
      { property: "og:description", content: "Your TAPSKY trips." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AccountPage,
});

function AccountPage() {
  return (
    <ProtectedRoute from="/account">{(account) => <MyBookings account={account} />}</ProtectedRoute>
  );
}

function MyBookings({ account }: { account: Account }) {
  const queryClient = useQueryClient();
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["my-bookings", account.id],
    queryFn: () => listMyBookings(account.id),
  });
  const cancellation = useMutation({
    mutationFn: cancelMyBooking,
    onSuccess: () => toast.success("Your booking has been cancelled."),
    onError: () => toast.error("We couldn't cancel your booking. Please try again."),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["my-bookings"] }),
  });

  return (
    <>
      <PageHeader title="My bookings" intro={`Signed in as ${account.email}`} />
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        {isPending ? (
          <p className="text-center text-muted-foreground">Loading…</p>
        ) : isError ? (
          <div className="text-center">
            <p className="font-semibold">We couldn't load your bookings.</p>
            <Button className="mt-4 rounded-full" onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        ) : data.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border p-8 text-center">
            <p className="font-semibold">You have no bookings yet.</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Booked without signing in? Find it under Manage booking with your reference.
            </p>
            <Button asChild className="mt-5 rounded-full">
              <Link to="/">Search flights</Link>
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

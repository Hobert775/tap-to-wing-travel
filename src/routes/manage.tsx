import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { BookingDetails } from "@/components/booking-details";
import { CancelBookingButton } from "@/components/cancel-booking-button";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { accountQuery } from "@/lib/account";
import { cancelBooking, findBooking } from "@/lib/bookings";
import { getT, useI18n } from "@/lib/i18n";
import { lookupSchema } from "@/lib/schemas";

type Lookup = z.output<typeof lookupSchema>;

export const Route = createFileRoute("/manage")({
  validateSearch: z.object({ ref: z.string().optional().catch(undefined) }),
  head: () => {
    const t = getT();
    const title = `${t("Manage booking")} | TAPSKY Airlines`;
    const description = t("View or cancel your TAPSKY booking.");
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ManagePage,
});

function ManagePage() {
  const { ref } = Route.useSearch();
  const { data: account } = useQuery(accountQuery);
  const { t } = useI18n();
  const form = useForm<Lookup>({
    resolver: zodResolver(lookupSchema),
    defaultValues: { reference: ref ?? "", lastName: "" },
  });

  const lookup = useMutation({
    mutationFn: (values: Lookup) => findBooking(values.reference, values.lastName),
    onMutate: () => cancellation.reset(),
  });
  const cancellation = useMutation({
    mutationFn: (values: Lookup) => cancelBooking(values.reference, values.lastName),
    onSuccess: (result) => {
      if (result) toast.success(t("Your booking has been cancelled."));
      else toast.error(t("We couldn't find that booking."));
    },
    onError: () => toast.error(t("We couldn't cancel your booking. Please try again.")),
  });

  const booking = cancellation.data ?? lookup.data;

  return (
    <>
      <PageHeader
        title={t("Manage booking")}
        intro={t("Enter your booking reference and the lead passenger's last name.")}
      />
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((values) => lookup.mutate(values))}
            noValidate
            className="grid items-start gap-4 rounded-3xl border border-border p-5 shadow-soft sm:grid-cols-[1fr_1fr_auto] sm:p-6"
          >
            <FormField
              control={form.control}
              name="reference"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("Booking reference")}</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="TS7K4M2P"
                      autoComplete="off"
                      className="h-12 rounded-xl uppercase"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="lastName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("Last name")}</FormLabel>
                  <FormControl>
                    <Input {...field} autoComplete="family-name" className="h-12 rounded-xl" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              type="submit"
              className="h-12 rounded-xl px-6 sm:mt-[1.375rem]"
              disabled={lookup.isPending}
            >
              {lookup.isPending ? t("Searching…") : t("Find booking")}
            </Button>
          </form>
        </Form>

        <div className="mt-8" aria-live="polite">
          {lookup.isError ? (
            <p className="text-center font-semibold text-destructive">
              {t("We couldn't look up your booking. Please try again.")}
            </p>
          ) : null}
          {lookup.isSuccess && !booking ? (
            <div className="rounded-3xl border border-dashed border-border p-8 text-center">
              <p className="font-semibold">
                {t("We couldn't find a booking with that reference and last name.")}
              </p>
              {account === null ? (
                <p className="mt-2 text-sm text-muted-foreground">
                  {t("Booked while signed in?")}{" "}
                  <Link to="/auth" className="font-semibold text-foreground underline">
                    {t("Sign in")}
                  </Link>{" "}
                  {t("to see it under My bookings.")}
                </p>
              ) : null}
            </div>
          ) : null}
          {booking && !lookup.isPending ? (
            <>
              <BookingDetails booking={booking} />
              {booking.status === "confirmed" ? (
                <CancelBookingButton
                  reference={booking.reference}
                  busy={cancellation.isPending}
                  onConfirm={() =>
                    cancellation.mutate({
                      reference: booking.reference,
                      lastName: booking.lastName,
                    })
                  }
                />
              ) : null}
            </>
          ) : null}
        </div>
      </div>
    </>
  );
}

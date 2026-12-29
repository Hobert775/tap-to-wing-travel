import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { BookingDetails } from "@/components/booking-details";
import { PageHeader } from "@/components/page-header";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { cancelBooking, findBooking } from "@/lib/bookings.functions";
import { lookupSchema } from "@/lib/schemas";

type Lookup = z.output<typeof lookupSchema>;

export const Route = createFileRoute("/manage")({
  validateSearch: z.object({ ref: z.string().optional().catch(undefined) }),
  head: () => ({
    meta: [
      { title: "Manage booking | TAPSKY Airlines" },
      { name: "description", content: "View or cancel your TAPSKY booking." },
      { property: "og:title", content: "Manage booking | TAPSKY Airlines" },
      { property: "og:description", content: "View or cancel your TAPSKY booking." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ManagePage,
});

function ManagePage() {
  const { ref } = Route.useSearch();
  const find = useServerFn(findBooking);
  const cancel = useServerFn(cancelBooking);
  const form = useForm<Lookup>({
    resolver: zodResolver(lookupSchema),
    defaultValues: { reference: ref ?? "", lastName: "" },
  });

  const lookup = useMutation({
    mutationFn: (values: Lookup) => find({ data: values }),
    onMutate: () => cancellation.reset(),
  });
  const cancellation = useMutation({
    mutationFn: (values: Lookup) => cancel({ data: values }),
    onSuccess: (result) => {
      if (result) toast.success("Your booking has been cancelled.");
      else toast.error("We couldn't find that booking.");
    },
    onError: () => toast.error("We couldn't cancel your booking. Please try again."),
  });

  const booking = cancellation.data ?? lookup.data;

  return (
    <>
      <PageHeader
        title="Manage booking"
        intro="Enter your booking reference and the lead passenger's last name."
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
                  <FormLabel>Booking reference</FormLabel>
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
                  <FormLabel>Last name</FormLabel>
                  <FormControl>
                    <Input {...field} autoComplete="family-name" className="h-12 rounded-xl" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="h-12 rounded-xl px-6 sm:mt-[1.375rem]" disabled={lookup.isPending}>
              {lookup.isPending ? "Searching…" : "Find booking"}
            </Button>
          </form>
        </Form>

        <div className="mt-8" aria-live="polite">
          {lookup.isError ? (
            <p className="text-center font-semibold text-destructive">
              We couldn't look up your booking. Please try again.
            </p>
          ) : null}
          {lookup.isSuccess && !booking ? (
            <p className="rounded-3xl border border-dashed border-border p-8 text-center font-semibold">
              We couldn't find a booking with that reference and last name.
            </p>
          ) : null}
          {booking && !lookup.isPending ? (
            <>
              <BookingDetails booking={booking} />
              {booking.status === "confirmed" ? (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      className="mt-5 rounded-full text-destructive"
                      disabled={cancellation.isPending}
                    >
                      {cancellation.isPending ? "Cancelling…" : "Cancel booking"}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Cancel booking {booking.reference}?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This cancels every flight and passenger on the booking. It can't be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Keep booking</AlertDialogCancel>
                      <AlertDialogAction
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        onClick={() =>
                          cancellation.mutate({
                            reference: booking.reference,
                            lastName: booking.lastName,
                          })
                        }
                      >
                        Yes, cancel it
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              ) : null}
            </>
          ) : null}
        </div>
      </div>
    </>
  );
}

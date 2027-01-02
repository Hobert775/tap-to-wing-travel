import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

import { BookingSteps } from "@/components/booking-steps";
import { FlightHelper } from "@/components/flight-helper";
import { TripGuard } from "@/components/trip-guard";
import { TripSummary } from "@/components/trip-summary";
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
import { getT, useI18n } from "@/lib/i18n";
import { passengerSchema, type Passenger } from "@/lib/schemas";
import { passengerDraft, tripSearchSchema } from "@/lib/trip";

export const Route = createFileRoute("/book/passengers")({
  validateSearch: tripSearchSchema,
  head: () => {
    const t = getT();
    const title = `${t("Passenger details")} | TAPSKY Airlines`;
    const description = t("Enter the lead passenger's details for your booking.");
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
  component: PassengersPage,
});

const FIELDS = [
  { name: "firstName", label: "First name", type: "text", autoComplete: "given-name" },
  { name: "lastName", label: "Last name", type: "text", autoComplete: "family-name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "phone", label: "Phone", type: "tel", autoComplete: "tel" },
] as const;

function PassengersPage() {
  const search = Route.useSearch();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <BookingSteps current={1} />
      <TripGuard search={search}>
        {(trip) => (
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_26rem]">
            <PassengerForm />
            <div className="space-y-6">
              <TripSummary
                trip={trip}
                departureDate={search.depart}
                returnDate={search.ret}
                passengers={search.pax}
                stopoverNights={search.stopover}
                cabin={search.cabin}
              />
              <FlightHelper
                routeContext={`${trip.outbound.originCode} -> ${trip.outbound.destinationCode}, ${search.depart}, ${search.pax} pax`}
              />
            </div>
          </div>
        )}
      </TripGuard>
    </div>
  );
}

function PassengerForm() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { t } = useI18n();
  const form = useForm<Passenger>({
    resolver: zodResolver(passengerSchema),
    defaultValues: { firstName: "", lastName: "", email: "", phone: "" },
  });

  useEffect(() => {
    const draft = passengerDraft.read();
    if (draft) form.reset(draft);
  }, [form]);

  function submit(values: Passenger) {
    passengerDraft.write(values);
    navigate({ to: "/book/seats", search });
  }

  return (
    <div className="rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-8">
      <h1 className="text-2xl font-semibold sm:text-3xl">{t("Passenger details")}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {t("Enter the lead passenger exactly as written on their passport.")}
      </p>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(submit)} noValidate className="mt-6 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            {FIELDS.map((item) => (
              <FormField
                key={item.name}
                control={form.control}
                name={item.name}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t(item.label)}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type={item.type}
                        autoComplete={item.autoComplete}
                        className="h-12 rounded-xl"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ))}
          </div>
          <Button type="submit" className="h-12 w-full rounded-xl text-base sm:w-auto sm:px-10">
            {t("Choose seats")}
          </Button>
        </form>
      </Form>
    </div>
  );
}

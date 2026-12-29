import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { saveFlight } from "@/lib/admin.functions";
import type { AdminFlight } from "@/lib/admin.server";
import { AIRPORTS, isServedRoute } from "@/lib/airports";
import { todayInPortugal } from "@/lib/booking-rules";
import { flightInputSchema, type FlightInput } from "@/lib/schemas";

function initialValues(flight?: AdminFlight) {
  return {
    originCode: flight?.originCode ?? "LIS",
    destinationCode: flight?.destinationCode ?? "",
    date: flight?.departureDate ?? "",
    time: flight?.departureTime ?? "",
    price: flight ? String(flight.price) : "",
    totalSeats: String(flight?.totalSeats ?? 180),
  };
}

export function FlightDialog({ flight, trigger }: { flight?: AdminFlight; trigger: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{flight ? `Edit flight ${flight.flightNumber}` : "Add flight"}</DialogTitle>
          <DialogDescription>
            Flight time, stops and arrival are worked out from the route.
          </DialogDescription>
        </DialogHeader>
        <FlightForm flight={flight} onSaved={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function FlightForm({ flight, onSaved }: { flight: AdminFlight | undefined; onSaved: () => void }) {
  const queryClient = useQueryClient();
  const save = useServerFn(saveFlight);
  const [values, setValues] = useState(() => initialValues(flight));
  const [error, setError] = useState("");
  const daily = !!flight && flight.departureDate === null;

  const mutation = useMutation({
    mutationFn: (data: FlightInput) => save({ data }),
    onSuccess: async (result) => {
      if (!result.ok) {
        setError(result.error);
        return;
      }
      toast.success(result.message);
      // Public search results and deals read the same flights.
      await queryClient.invalidateQueries();
      onSaved();
    },
    onError: () => setError("We couldn't save that flight. Please try again."),
  });

  const set = (key: keyof typeof values, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setError("");
  };

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!isServedRoute(values.originCode, values.destinationCode)) {
      setError("Choose a route between Portugal and a destination.");
      return;
    }
    if (!daily && !values.date) {
      setError("Choose a date.");
      return;
    }
    const parsed = flightInputSchema.safeParse({
      ...(flight ? { id: flight.id } : {}),
      originCode: values.originCode,
      destinationCode: values.destinationCode,
      date: values.date || null,
      time: values.time,
      price: values.price ? Number(values.price) : undefined,
      totalSeats: values.totalSeats ? Number(values.totalSeats) : undefined,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the form.");
      return;
    }
    mutation.mutate(parsed.data);
  }

  return (
    <form onSubmit={submit} noValidate className="grid grid-cols-2 gap-4">
      {(
        [
          { key: "originCode", label: "From" },
          { key: "destinationCode", label: "To" },
        ] as const
      ).map(({ key, label }) => (
        <div key={key} className="space-y-1.5">
          <Label htmlFor={key}>{label}</Label>
          <Select value={values[key]} onValueChange={(v) => set(key, v)}>
            <SelectTrigger id={key}>
              <SelectValue placeholder="Airport" />
            </SelectTrigger>
            <SelectContent>
              {AIRPORTS.map((a) => (
                <SelectItem key={a.code} value={a.code}>
                  {a.city} ({a.code})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ))}
      <div className="space-y-1.5">
        <Label htmlFor="date">Date</Label>
        <Input
          id="date"
          type="date"
          min={todayInPortugal()}
          value={values.date}
          onChange={(e) => set("date", e.target.value)}
        />
        {daily ? <p className="text-xs text-muted-foreground">Empty means every day.</p> : null}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="time">Departure time</Label>
        <Input
          id="time"
          type="time"
          value={values.time}
          onChange={(e) => set("time", e.target.value)}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="price">Price (€)</Label>
        <Input
          id="price"
          type="number"
          min={1}
          value={values.price}
          onChange={(e) => set("price", e.target.value)}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="totalSeats">Total seats</Label>
        <Input
          id="totalSeats"
          type="number"
          min={6}
          max={180}
          value={values.totalSeats}
          onChange={(e) => set("totalSeats", e.target.value)}
        />
      </div>
      {error ? (
        <p role="alert" className="col-span-2 text-sm font-semibold text-destructive">
          {error}
        </p>
      ) : null}
      <Button type="submit" className="col-span-2" disabled={mutation.isPending}>
        {mutation.isPending ? "Saving…" : flight ? "Save changes" : "Add flight"}
      </Button>
    </form>
  );
}

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { AdminSection, TableCard } from "@/components/admin/admin-section";
import { FlightDialog } from "@/components/admin/flight-dialog";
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
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { deleteFlight } from "@/lib/admin.functions";
import { formatDate, formatPrice } from "@/lib/booking-rules";

export const Route = createFileRoute("/admin/flights")({
  component: FlightsPage,
});

/** Searched routes add flights, so the table draws only this many at once. */
const SHOWN = 200;

function FlightsPage() {
  const [query, setQuery] = useState("");
  const queryClient = useQueryClient();
  const remove = useServerFn(deleteFlight);
  const deletion = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: async (result) => {
      if (result.ok) toast.success(result.message);
      else toast.error(result.error);
      await queryClient.invalidateQueries();
    },
    onError: () => toast.error("We couldn't delete that flight."),
  });

  return (
    <AdminSection
      title="Flight management"
      actions={() => (
        <FlightDialog
          trigger={
            <Button>
              <Plus />
              Add flight
            </Button>
          }
        />
      )}
    >
      {(data) => {
        const needle = query.trim().toLowerCase();
        const rows = data.flights.filter((f) =>
          `${f.flightNumber} ${f.originCode} ${f.originCity} ${f.destinationCode} ${f.destinationCity}`
            .toLowerCase()
            .includes(needle),
        );
        return (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <Input
                aria-label="Search flights"
                placeholder="Search flight, city or airport"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="max-w-xs bg-card"
              />
              <p className="text-sm text-muted-foreground" role="status">
                {rows.length} of {data.flights.length}
                {rows.length > SHOWN ? ` · showing the first ${SHOWN}, search to narrow` : ""}
              </p>
            </div>
            <TableCard>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Flight</TableHead>
                    <TableHead>Route</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Seats</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.slice(0, SHOWN).map((f) => (
                    <TableRow key={f.id}>
                      <TableCell data-label="Flight" className="py-1.5 font-extrabold">
                        {f.flightNumber}
                      </TableCell>
                      <TableCell data-label="Route" className="py-1.5 whitespace-nowrap">
                        {f.originCity} → {f.destinationCity}
                        {f.auto ? (
                          <span className="ml-2 rounded-full bg-sky-soft px-2 py-0.5 text-xs font-bold">
                            Auto
                          </span>
                        ) : null}
                      </TableCell>
                      <TableCell data-label="Date" className="py-1.5 whitespace-nowrap">
                        {f.departureDate ? formatDate(f.departureDate) : "Daily"}
                      </TableCell>
                      <TableCell data-label="Time" className="py-1.5 tabular-nums">
                        {f.departureTime}
                      </TableCell>
                      <TableCell data-label="Price" className="py-1.5 font-bold">
                        {formatPrice(f.price)}
                      </TableCell>
                      <TableCell data-label="Seats" className="py-1.5">
                        {f.totalSeats}
                      </TableCell>
                      <TableCell
                        data-label="Actions"
                        className="py-1.5 text-right whitespace-nowrap"
                      >
                        <FlightDialog
                          flight={f}
                          trigger={
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Edit flight ${f.flightNumber}`}
                            >
                              <Pencil />
                            </Button>
                          }
                        />
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="text-destructive"
                              aria-label={`Delete flight ${f.flightNumber}`}
                            >
                              <Trash2 />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete flight {f.flightNumber}?</AlertDialogTitle>
                              <AlertDialogDescription>
                                It will no longer be on sale. Existing bookings keep their details.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Keep flight</AlertDialogCancel>
                              <AlertDialogAction
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                onClick={() => deletion.mutate(f.id)}
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    </TableRow>
                  ))}
                  {rows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                        No flights match.
                      </TableCell>
                    </TableRow>
                  ) : null}
                </TableBody>
              </Table>
            </TableCard>
          </>
        );
      }}
    </AdminSection>
  );
}

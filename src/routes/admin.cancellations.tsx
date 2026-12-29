import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { AdminSection, TableCard } from "@/components/admin/admin-section";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { setRefund } from "@/lib/admin.functions";
import { formatDate, formatPrice } from "@/lib/booking-rules";

export const Route = createFileRoute("/admin/cancellations")({
  component: CancellationsPage,
});

function CancellationsPage() {
  const queryClient = useQueryClient();
  const update = useServerFn(setRefund);
  const refund = useMutation({
    mutationFn: (data: { bookingId: string; processed: boolean }) => update({ data }),
    onError: () => toast.error("We couldn't update that refund."),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] }),
  });

  return (
    <AdminSection title="Cancellation handling">
      {(data) => {
        const rows = data.bookings.filter((b) => b.status === "cancelled");
        return (
          <>
            <p className="text-sm text-muted-foreground">
              The switch records that a refund was handled. It doesn't send any money.
            </p>
            <TableCard>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Reference</TableHead>
                    <TableHead>Passenger</TableHead>
                    <TableHead>Route</TableHead>
                    <TableHead>Cancelled on</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Refund processed</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell data-label="Reference" className="font-extrabold tracking-wide">
                        {b.reference}
                      </TableCell>
                      <TableCell data-label="Passenger">
                        {b.name}
                        <span className="block text-xs text-muted-foreground">{b.email}</span>
                      </TableCell>
                      <TableCell data-label="Route" className="whitespace-nowrap">
                        {b.originCode} {b.returnDate ? "⇄" : "→"} {b.destinationCode}
                      </TableCell>
                      <TableCell data-label="Cancelled on" className="whitespace-nowrap">
                        {b.cancelledAt ? formatDate(b.cancelledAt.slice(0, 10)) : "—"}
                      </TableCell>
                      <TableCell data-label="Amount" className="font-bold">
                        {formatPrice(b.total)}
                      </TableCell>
                      <TableCell data-label="Refunded">
                        <Switch
                          aria-label={`Refund processed for ${b.reference}`}
                          checked={
                            refund.isPending && refund.variables.bookingId === b.id
                              ? refund.variables.processed
                              : b.refundProcessed
                          }
                          disabled={refund.isPending}
                          onCheckedChange={(processed) =>
                            refund.mutate({ bookingId: b.id, processed })
                          }
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                  {rows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                        No cancelled bookings.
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

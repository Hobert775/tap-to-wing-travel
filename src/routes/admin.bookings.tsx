import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useState } from "react";

import { StatusBadge, TableCard } from "@/components/admin/admin-section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { adminBookingsQuery, type BookingFilters } from "@/lib/admin-queries";
import { formatDate, formatPrice } from "@/lib/booking-rules";

export const Route = createFileRoute("/admin/bookings")({
  component: BookingsPage,
});

type Sort = { key: BookingFilters["sort"]; ascending: boolean };

function BookingsPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState<Sort>({ key: "date", ascending: true });

  const bookings = useQuery(
    adminBookingsQuery({ search: query, status, sort: sort.key, ascending: sort.ascending }),
  );
  const rows = bookings.data ?? [];

  const sortHeader = (key: Sort["key"], label: string) => {
    const active = sort.key === key;
    const Icon = !active ? ArrowUpDown : sort.ascending ? ArrowUp : ArrowDown;
    return (
      <TableHead aria-sort={active ? (sort.ascending ? "ascending" : "descending") : "none"}>
        <button
          type="button"
          className="flex cursor-pointer items-center gap-1 font-medium hover:text-foreground"
          onClick={() => setSort({ key, ascending: active ? !sort.ascending : true })}
        >
          {label}
          <Icon className="size-3.5" />
        </button>
      </TableHead>
    );
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold">Bookings</h1>
      <div className="flex flex-wrap items-center gap-3">
        <Input
          aria-label="Search bookings"
          placeholder="Search reference or name"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="max-w-xs bg-card"
        />
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger aria-label="Status" className="w-44 bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        {bookings.data ? (
          <p className="text-sm text-muted-foreground" role="status">
            {rows.length} {rows.length === 1 ? "booking" : "bookings"}
          </p>
        ) : null}
      </div>
      {bookings.isError ? (
        <div>
          <p className="font-semibold">We couldn't load the bookings.</p>
          <Button className="mt-3" onClick={() => bookings.refetch()}>
            Try again
          </Button>
        </div>
      ) : bookings.isPending ? (
        <p className="text-muted-foreground">Loading…</p>
      ) : (
        <TableCard>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reference</TableHead>
                <TableHead>Passenger</TableHead>
                <TableHead>Route</TableHead>
                {sortHeader("date", "Date")}
                <TableHead>Seats</TableHead>
                {sortHeader("price", "Price")}
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((b) => (
                <TableRow key={b.id}>
                  <TableCell data-label="Reference" className="font-extrabold tracking-wide">
                    {b.reference}
                  </TableCell>
                  <TableCell data-label="Passenger">
                    {b.first_name} {b.last_name}
                    {b.passengers > 1 ? (
                      <span className="text-muted-foreground"> +{b.passengers - 1}</span>
                    ) : null}
                  </TableCell>
                  <TableCell data-label="Route" className="whitespace-nowrap">
                    {b.outbound.origin_code} {b.return_date ? "⇄" : "→"}{" "}
                    {b.outbound.destination_code}
                  </TableCell>
                  <TableCell data-label="Date" className="whitespace-nowrap">
                    {formatDate(b.departure_date)}
                    {b.return_date ? (
                      <span className="block text-xs text-muted-foreground">
                        Return {formatDate(b.return_date)}
                      </span>
                    ) : null}
                  </TableCell>
                  <TableCell data-label="Seats" className="whitespace-nowrap">
                    {b.outbound_seats.join(", ") || "—"}
                    {b.return_seats.length ? (
                      <span className="block text-xs text-muted-foreground">
                        Return {b.return_seats.join(", ")}
                      </span>
                    ) : null}
                  </TableCell>
                  <TableCell data-label="Price" className="font-bold">
                    {formatPrice(b.total_price_eur)}
                  </TableCell>
                  <TableCell data-label="Status">
                    <StatusBadge status={b.status} />
                  </TableCell>
                </TableRow>
              ))}
              {rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                    No bookings to show.
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        </TableCard>
      )}
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useState } from "react";

import { AdminSection, StatusBadge, TableCard } from "@/components/admin/admin-section";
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
import type { AdminBooking } from "@/lib/admin.server";
import { formatDate, formatPrice, normalizeName } from "@/lib/booking-rules";

export const Route = createFileRoute("/admin/bookings")({
  component: BookingsPage,
});

type Sort = { key: "date" | "price"; ascending: boolean };

function BookingsPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState<Sort>({ key: "date", ascending: true });

  function visible(bookings: AdminBooking[]) {
    const needle = normalizeName(query);
    return bookings
      .filter((b) => status === "all" || b.status === status)
      .filter(
        (b) =>
          !needle ||
          normalizeName(b.reference).includes(needle) ||
          normalizeName(b.name).includes(needle),
      )
      .sort((a, b) => {
        const order =
          sort.key === "price" ? a.total - b.total : a.departureDate.localeCompare(b.departureDate);
        return sort.ascending ? order : -order;
      });
  }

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
    <AdminSection title="Bookings">
      {(data) => {
        const rows = visible(data.bookings);
        return (
          <>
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
              <p className="text-sm text-muted-foreground" role="status">
                {rows.length} of {data.bookings.length}
              </p>
            </div>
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
                      <TableCell className="font-extrabold tracking-wide">{b.reference}</TableCell>
                      <TableCell>
                        {b.name}
                        {b.passengers > 1 ? (
                          <span className="text-muted-foreground"> +{b.passengers - 1}</span>
                        ) : null}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {b.originCode} {b.returnDate ? "⇄" : "→"} {b.destinationCode}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {formatDate(b.departureDate)}
                        {b.returnDate ? (
                          <span className="block text-xs text-muted-foreground">
                            Return {formatDate(b.returnDate)}
                          </span>
                        ) : null}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {b.outboundSeats.join(", ") || "—"}
                        {b.returnSeats.length ? (
                          <span className="block text-xs text-muted-foreground">
                            Return {b.returnSeats.join(", ")}
                          </span>
                        ) : null}
                      </TableCell>
                      <TableCell className="font-bold">{formatPrice(b.total)}</TableCell>
                      <TableCell>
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
          </>
        );
      }}
    </AdminSection>
  );
}

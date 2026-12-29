import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";

import { AdminSection } from "@/components/admin/admin-section";
import { computeStats, type Stat } from "@/lib/admin-rules";
import { formatPrice } from "@/lib/booking-rules";

export const Route = createFileRoute("/admin/")({
  component: OverviewPage,
});

function StatCard({
  label,
  stat,
  period,
  format = String,
}: {
  label: string;
  stat: Stat;
  period: string;
  format?: (value: number) => string;
}) {
  const Icon = stat.change > 0 ? ArrowUpRight : stat.change < 0 ? ArrowDownRight : ArrowRight;
  const sign = stat.change > 0 ? "+" : stat.change < 0 ? "−" : "±";

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <p className="text-sm font-bold text-muted-foreground">{label}</p>
      <p className="mt-2 text-3xl font-extrabold">{format(stat.value)}</p>
      <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
        <span
          className={`flex items-center gap-0.5 rounded-full px-2 py-0.5 text-foreground ${
            stat.change < 0 ? "bg-destructive/15" : "bg-sky-soft"
          }`}
        >
          <Icon className="size-3.5" />
          {sign}
          {format(Math.abs(stat.change))}
        </span>
        {period}
      </p>
    </div>
  );
}

function OverviewPage() {
  return (
    <AdminSection title="Overview">
      {(data) => {
        const stats = computeStats(data.bookings, data.flights);
        return (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label="Total flights" stat={stats.flights} period="added in 7 days" />
              <StatCard label="Total bookings" stat={stats.bookings} period="vs last week" />
              <StatCard
                label="Total revenue"
                stat={stats.revenue}
                period="vs last week"
                format={formatPrice}
              />
              <StatCard label="Bookings today" stat={stats.today} period="vs same day last week" />
            </div>
            <p className="text-xs text-muted-foreground">
              Revenue counts confirmed bookings only. “Last week” compares the latest 7 days with the
              7 days before.
            </p>
          </>
        );
      }}
    </AdminSection>
  );
}

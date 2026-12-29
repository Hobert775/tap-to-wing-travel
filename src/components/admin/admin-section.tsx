import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { useDashboard } from "@/lib/admin-queries";
import type { Dashboard } from "@/lib/admin.server";

/** Title bar plus loading and error states shared by every dashboard section. */
export function AdminSection({
  title,
  actions,
  children,
}: {
  title: string;
  actions?: (data: Dashboard) => ReactNode;
  children: (data: Dashboard) => ReactNode;
}) {
  const { data, isPending, isError, refetch } = useDashboard();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{title}</h1>
        {data ? actions?.(data) : null}
      </div>
      {data ? (
        children(data)
      ) : isPending ? (
        <p className="text-muted-foreground">Loading…</p>
      ) : isError ? (
        <div>
          <p className="font-semibold">We couldn't load this section.</p>
          <Button className="mt-3" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export function TableCard({ children }: { children: ReactNode }) {
  return (
    <div className="table-cards overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
      {children}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={
        status === "cancelled"
          ? "rounded-full bg-destructive px-2.5 py-0.5 text-xs font-bold text-destructive-foreground"
          : "rounded-full bg-sky px-2.5 py-0.5 text-xs font-bold text-sky-foreground"
      }
    >
      {status === "cancelled" ? "Cancelled" : "Confirmed"}
    </span>
  );
}

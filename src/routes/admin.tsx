import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, Outlet, createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { LayoutDashboard, LogOut, Plane, RotateCcw, Ticket } from "lucide-react";

import { AdminLogin } from "@/components/admin/admin-login";
import { signOut } from "@/lib/admin.functions";
import { adminQuery } from "@/lib/admin-queries";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin | TAPSKY Airlines" },
      { name: "description", content: "TAPSKY staff dashboard." },
      { property: "og:title", content: "Admin | TAPSKY Airlines" },
      { property: "og:description", content: "TAPSKY staff dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminLayout,
});

const SECTIONS = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard },
  { to: "/admin/bookings", label: "Bookings", icon: Ticket },
  { to: "/admin/flights", label: "Flights", icon: Plane },
  { to: "/admin/cancellations", label: "Cancellations", icon: RotateCcw },
] as const;

function AdminLayout() {
  const queryClient = useQueryClient();
  const { data: admin, isPending } = useQuery(adminQuery);
  const logout = useServerFn(signOut);
  const leave = useMutation({
    mutationFn: () => logout(),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ["admin", "dashboard"] });
      return queryClient.invalidateQueries({ queryKey: ["admin", "me"] });
    },
  });

  if (isPending) {
    return <p className="p-16 text-center text-muted-foreground">Loading…</p>;
  }
  if (!admin) return <AdminLogin />;

  return (
    <div className="min-h-screen bg-muted md:grid md:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="flex flex-col bg-navy text-navy-foreground md:sticky md:top-0 md:h-screen">
        <div className="flex items-center justify-between gap-3 px-5 py-4">
          <p className="font-extrabold tracking-[0.14em]">
            TAPSKY <span className="text-sky">Admin</span>
          </p>
        </div>
        <nav aria-label="Admin" className="grid grid-cols-2 gap-1 px-3 pb-3 md:flex md:flex-col">
          {SECTIONS.map((section) => (
            <Link
              key={section.to}
              to={section.to}
              activeOptions={{ exact: true }}
              className="flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-navy-foreground/75 transition-colors hover:bg-navy-foreground/10"
              activeProps={{ className: "bg-navy-foreground/10 !text-sky" }}
            >
              <section.icon className="size-4" aria-hidden="true" />
              {section.label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-navy-foreground/10 px-5 py-4 md:mt-auto">
          <p className="truncate text-xs text-navy-foreground/60">{admin.email}</p>
          <button
            type="button"
            onClick={() => leave.mutate()}
            className="mt-2 flex cursor-pointer items-center gap-2 text-sm font-semibold hover:text-sky"
          >
            <LogOut className="size-4" />
            Sign out
          </button>
        </div>
      </aside>
      <main className="min-w-0 p-4 sm:p-7">
        <Outlet />
      </main>
    </div>
  );
}

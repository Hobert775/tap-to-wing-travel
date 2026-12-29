import { Link, Outlet, createFileRoute } from "@tanstack/react-router";
import { LayoutDashboard, LogOut, Plane, RotateCcw, Ticket } from "lucide-react";

import { ProtectedRoute } from "@/components/protected-route";
import { useSignOut } from "@/hooks/use-sign-out";
import { EnglishOnly } from "@/lib/i18n";

export const Route = createFileRoute("/admin")({
  // The session lives in the browser, so the server never renders anything under /admin.
  ssr: false,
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
  component: AdminPage,
});

const SECTIONS = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard },
  { to: "/admin/bookings", label: "Bookings", icon: Ticket },
  { to: "/admin/flights", label: "Flights", icon: Plane },
  { to: "/admin/cancellations", label: "Cancellations", icon: RotateCcw },
] as const;

function AdminPage() {
  return (
    <ProtectedRoute adminOnly from="/admin">
      {(account) => (
        <EnglishOnly>
          <AdminLayout email={account.email} />
        </EnglishOnly>
      )}
    </ProtectedRoute>
  );
}

function AdminLayout({ email }: { email: string }) {
  const signOut = useSignOut();

  return (
    <div className="min-h-screen bg-muted md:grid md:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="flex flex-col bg-navy text-navy-foreground md:sticky md:top-0 md:h-screen">
        <div className="flex items-center justify-between gap-3 px-5 py-4">
          <p className="font-extrabold tracking-[0.14em]">
            TAPSKY <span className="text-sky">Admin</span>
          </p>
          <button
            type="button"
            onClick={() => void signOut()}
            className="flex cursor-pointer items-center gap-2 py-1 text-sm font-semibold hover:text-sky md:hidden"
          >
            <LogOut className="size-4" />
            Sign out
          </button>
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
        <div className="hidden border-t border-navy-foreground/10 px-5 py-4 md:mt-auto md:block">
          <p className="truncate text-xs text-navy-foreground/60">{email}</p>
          <button
            type="button"
            onClick={() => void signOut()}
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

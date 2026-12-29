import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { useState } from "react";

import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useSignOut } from "@/hooks/use-sign-out";
import { accountQuery } from "@/lib/account";

import { Logo } from "./logo";

export const NAV_LINKS = [
  { to: "/", label: "Book a flight" },
  { to: "/manage", label: "Manage booking" },
  { to: "/baggage", label: "Baggage" },
  { to: "/faq", label: "FAQ" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  // Unknown until the browser has read the session, so nothing shows before that.
  const { data: account } = useQuery(accountQuery);
  const signOut = useSignOut();

  return (
    <header className="sticky top-0 z-40 bg-navy text-navy-foreground">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              activeOptions={{ exact: true }}
              className="rounded-full px-4 py-2 text-sm font-semibold text-navy-foreground/75 transition-colors hover:bg-navy-foreground/10 hover:text-navy-foreground"
              activeProps={{ className: "bg-navy-foreground/10 !text-sky" }}
            >
              {link.label}
            </Link>
          ))}
          {account ? (
            <>
              <Link
                to="/account"
                className="rounded-full px-4 py-2 text-sm font-semibold text-navy-foreground/75 transition-colors hover:bg-navy-foreground/10 hover:text-navy-foreground"
                activeProps={{ className: "bg-navy-foreground/10 !text-sky" }}
              >
                My bookings
              </Link>
              <button
                type="button"
                onClick={() => void signOut()}
                className="cursor-pointer rounded-full border border-navy-foreground/25 px-4 py-2 text-sm font-semibold transition-colors hover:bg-navy-foreground/10"
              >
                Sign out
              </button>
            </>
          ) : account === null ? (
            <Link
              to="/auth"
              className="ml-2 rounded-full bg-sky px-4 py-2 text-sm font-bold text-sky-foreground transition-colors hover:bg-sky/85"
            >
              Sign in
            </Link>
          ) : null}
        </nav>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            className="rounded-full p-2 transition-colors hover:bg-navy-foreground/10 lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="size-6" />
          </SheetTrigger>
          <SheetContent className="bg-navy text-navy-foreground" aria-describedby={undefined}>
            <SheetTitle className="text-navy-foreground">Menu</SheetTitle>
            <nav aria-label="Mobile" className="mt-6 flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-4 py-3 text-base font-semibold hover:bg-navy-foreground/10"
                >
                  {link.label}
                </Link>
              ))}
              {account ? (
                <>
                  <Link
                    to="/account"
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-4 py-3 text-base font-semibold hover:bg-navy-foreground/10"
                  >
                    My bookings
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      void signOut();
                    }}
                    className="cursor-pointer rounded-xl px-4 py-3 text-left text-base font-semibold hover:bg-navy-foreground/10"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <Link
                  to="/auth"
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-4 py-3 text-base font-semibold hover:bg-navy-foreground/10"
                >
                  Sign in
                </Link>
              )}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

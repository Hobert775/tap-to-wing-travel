import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ChevronDown, Menu } from "lucide-react";
import { useState } from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useSignOut } from "@/hooks/use-sign-out";
import { accountQuery } from "@/lib/account";
import { useI18n } from "@/lib/i18n";

import { LanguageSwitch } from "./language-switch";
import { Logo } from "./logo";

export const NAV_LINKS = [
  { to: "/", label: "Book a flight" },
  { to: "/manage", label: "Manage booking" },
  { to: "/track", label: "Flight status" },
  { to: "/baggage", label: "Baggage" },
  { to: "/loyalty", label: "Loyalty" },
  { to: "/faq", label: "FAQ" },
  { to: "/contact", label: "Contact" },
] as const;

export const PLAN_LINKS = [{ to: "/stopover", label: "Lisbon Stopover" }] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  // Unknown until the browser has read the session, so nothing shows before that.
  const { data: account } = useQuery(accountQuery);
  const signOut = useSignOut();
  const { t } = useI18n();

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
              {t(link.label)}
            </Link>
          ))}
          <DropdownMenu>
            <DropdownMenuTrigger className="flex cursor-pointer items-center gap-1 rounded-full px-4 py-2 text-sm font-semibold text-navy-foreground/75 transition-colors hover:bg-navy-foreground/10 hover:text-navy-foreground">
              {t("Plan")}
              <ChevronDown className="size-3.5" aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {PLAN_LINKS.map((item) => (
                <DropdownMenuItem key={item.to} asChild>
                  <Link to={item.to}>{t(item.label)}</Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          {account ? (
            <>
              <Link
                to="/account"
                className="rounded-full px-4 py-2 text-sm font-semibold text-navy-foreground/75 transition-colors hover:bg-navy-foreground/10 hover:text-navy-foreground"
                activeProps={{ className: "bg-navy-foreground/10 !text-sky" }}
              >
                {t("My bookings")}
              </Link>
              <button
                type="button"
                onClick={() => void signOut()}
                className="cursor-pointer rounded-full border border-navy-foreground/25 px-4 py-2 text-sm font-semibold transition-colors hover:bg-navy-foreground/10"
              >
                {t("Sign out")}
              </button>
            </>
          ) : account === null ? (
            <Link
              to="/auth"
              className="ml-2 rounded-full bg-sky px-4 py-2 text-sm font-bold text-sky-foreground transition-colors hover:bg-sky/85"
            >
              {t("Sign in")}
            </Link>
          ) : null}
          <LanguageSwitch className="ml-2" />
        </nav>
        <div className="flex items-center gap-2 lg:hidden">
          <LanguageSwitch />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              className="rounded-full p-2 transition-colors hover:bg-navy-foreground/10"
              aria-label={t("Open menu")}
            >
              <Menu className="size-6" />
            </SheetTrigger>
            <SheetContent className="bg-navy text-navy-foreground" aria-describedby={undefined}>
              <SheetTitle className="text-navy-foreground">{t("Menu")}</SheetTitle>
              <nav aria-label="Mobile" className="mt-6 flex flex-col gap-1">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-4 py-3 text-base font-semibold hover:bg-navy-foreground/10"
                  >
                    {t(link.label)}
                  </Link>
                ))}
                <div className="px-4 pt-2 pb-1 text-xs font-bold uppercase tracking-wider text-navy-foreground/50">
                  {t("Plan")}
                </div>
                {PLAN_LINKS.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-4 py-3 text-base font-semibold hover:bg-navy-foreground/10"
                  >
                    {t(item.label)}
                  </Link>
                ))}
                {account ? (
                  <>
                    <Link
                      to="/account"
                      onClick={() => setOpen(false)}
                      className="rounded-xl px-4 py-3 text-base font-semibold hover:bg-navy-foreground/10"
                    >
                      {t("My bookings")}
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        void signOut();
                      }}
                      className="cursor-pointer rounded-xl px-4 py-3 text-left text-base font-semibold hover:bg-navy-foreground/10"
                    >
                      {t("Sign out")}
                    </button>
                  </>
                ) : (
                  <Link
                    to="/auth"
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-4 py-3 text-base font-semibold hover:bg-navy-foreground/10"
                  >
                    {t("Sign in")}
                  </Link>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

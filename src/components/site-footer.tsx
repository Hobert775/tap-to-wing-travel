import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { useI18n } from "@/lib/i18n";

import { CookieSettingsDialog } from "./cookie-settings-dialog";
import { Logo } from "./logo";
import { NAV_LINKS } from "./site-header";

const LEGAL_LINKS = [
  { to: "/legal", label: "Legal Information Hub" },
  { to: "/legal/conditions-of-carriage", label: "Conditions of Carriage" },
  { to: "/legal/privacy", label: "Privacy Policy" },
  { to: "/legal/cookies", label: "Cookies Policy" },
  { to: "/legal/terms", label: "Terms and Conditions" },
  { to: "/legal/accessibility", label: "Accessibility" },
] as const;

export function SiteFooter() {
  const { lang, t } = useI18n();
  const [cookiesOpen, setCookiesOpen] = useState(false);

  return (
    <footer className="bg-navy text-navy-foreground">
      <div className="azulejo h-7" aria-hidden="true" />
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-3">
          <Logo />
          <p className="text-sm text-navy-foreground/70">
            {t("From Lisbon, Porto and Faro to the world.")}
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="text-navy-foreground/75 transition-colors hover:text-sky"
            >
              {t(link.label)}
            </Link>
          ))}
        </nav>
      </div>
      <div className="mx-auto max-w-6xl border-t border-navy-foreground/10 px-4 py-5 sm:px-6">
        <nav
          aria-label={lang === "pt" ? "Informação legal" : "Legal"}
          className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium"
        >
          {LEGAL_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="text-navy-foreground/70 transition-colors hover:text-sky"
            >
              {t(link.label)}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => setCookiesOpen(true)}
            className="cursor-pointer text-navy-foreground/70 transition-colors hover:text-sky"
          >
            {t("Cookies settings")}
          </button>
        </nav>
        <p className="text-xs text-navy-foreground/60">
          © {new Date().getFullYear()} TAPSKY Airlines.{" "}
          {t("Fares shown in euros, per person, one way.")}
        </p>
      </div>
      <CookieSettingsDialog open={cookiesOpen} onOpenChange={setCookiesOpen} />
    </footer>
  );
}

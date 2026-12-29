import { Link } from "@tanstack/react-router";

import { useI18n } from "@/lib/i18n";

import { Logo } from "./logo";
import { NAV_LINKS } from "./site-header";

export function SiteFooter() {
  const { t } = useI18n();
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
      <p className="mx-auto max-w-6xl border-t border-navy-foreground/10 px-4 py-5 text-xs text-navy-foreground/60 sm:px-6">
        © {new Date().getFullYear()} TAPSKY Airlines.{" "}
        {t("Fares shown in euros, per person, one way.")}
      </p>
    </footer>
  );
}

import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { RouteError, RouteNotFound } from "@/components/route-messages";
import { SearchForm } from "@/components/search-form";
import { DESTINATION_PHOTOS, HERO_PHOTO, getAirport, unsplash } from "@/lib/airports";
import { addDays, todayInPortugal } from "@/lib/booking-rules";
import { dealsQuery } from "@/lib/flight-queries";
import { getT, useI18n } from "@/lib/i18n";

const TITLE = "TAPSKY Airlines | Flights worldwide";
const DESCRIPTION =
  "Search any airport in the world and book your flight with TAPSKY, based in Lisbon, Porto and Faro.";

export const Route = createFileRoute("/")({
  head: () => {
    const t = getT();
    const title = t(TITLE);
    const description = t(DESCRIPTION);
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { property: "og:image", content: unsplash(HERO_PHOTO, 1200, 630) },
        { name: "twitter:image", content: unsplash(HERO_PHOTO, 1200, 630) },
      ],
    };
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(dealsQuery),
  component: Index,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function Index() {
  const { data: deals } = useSuspenseQuery(dealsQuery);
  const depart = addDays(todayInPortugal(), 14);
  const { t, price, city, country } = useI18n();

  return (
    <>
      <section className="relative isolate bg-navy text-navy-foreground">
        <img
          src={unsplash(HERO_PHOTO, 1920, 1100)}
          alt={t("Porto and the Dom Luís bridge over the Douro river at sunset")}
          fetchPriority="high"
          width={1920}
          height={1100}
          className="absolute inset-0 -z-20 size-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-navy/90 via-navy/60 to-navy/10" />
        <div className="mx-auto max-w-6xl px-4 pt-16 pb-36 sm:px-6 sm:pt-24 sm:pb-44">
          <p className="mb-4 text-sm font-bold text-sky">
            {t("Based in Portugal · Flying worldwide")}
          </p>
          <h1 className="max-w-2xl text-4xl leading-[1.08] font-semibold text-balance sm:text-6xl">
            {t("The world is a short walk from the Atlantic.")}
          </h1>
          <p className="mt-5 max-w-xl text-base text-navy-foreground/85 sm:text-lg">
            {t("Fly to any airport in the world, with clear fares and no surprises at checkout.")}
          </p>
        </div>
      </section>

      <div className="relative z-10 mx-auto -mt-24 max-w-6xl px-4 sm:-mt-28 sm:px-6">
        <SearchForm />
      </div>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20" aria-labelledby="deals">
        <div className="mb-8">
          <h2 id="deals" className="text-3xl font-semibold sm:text-4xl">
            {t("Deals")}
          </h2>
          <p className="mt-2 text-muted-foreground">{t("Our lowest one-way fares, per person.")}</p>
        </div>
        {deals.length === 0 ? (
          <p className="text-muted-foreground">{t("Deals are unavailable right now.")}</p>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {deals.map((deal, index) => {
              const airport = getAirport(deal.destinationCode);
              return (
                <li
                  key={deal.destinationCode}
                  className={index === 0 ? "sm:col-span-2" : undefined}
                >
                  <Link
                    to="/search"
                    search={{
                      from: deal.originCode,
                      to: deal.destinationCode,
                      depart,
                      pax: 1,
                    }}
                    className="group block h-full overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
                  >
                    <div className="h-52 overflow-hidden bg-muted">
                      <img
                        src={unsplash(
                          DESTINATION_PHOTOS[deal.destinationCode] ?? HERO_PHOTO,
                          index === 0 ? 1100 : 600,
                          420,
                        )}
                        alt={airport ? city(airport.city) : deal.destinationCode}
                        loading="lazy"
                        width={index === 0 ? 1100 : 600}
                        height={420}
                        className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex items-end justify-between gap-3 p-5">
                      <div className="min-w-0">
                        <h3 className="text-2xl font-semibold">
                          {city(airport?.city ?? deal.destinationCode)}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          {country(airport?.country ?? "")} ·{" "}
                          {t("from {city}", {
                            city: city(getAirport(deal.originCode)?.city ?? deal.originCode),
                          })}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-xs text-muted-foreground">{t("from")}</p>
                        <p className="flex items-center gap-1 text-xl font-extrabold">
                          {price(deal.price)}
                          <ArrowUpRight className="size-4 text-ring" />
                        </p>
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}

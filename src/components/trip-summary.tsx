import { Check, MapPin } from "lucide-react";

import { useI18n } from "@/lib/i18n";
import { seatsFee } from "@/lib/seats";
import { STOPOVER_HUB, nightsLabel, stopoverHubLabel } from "@/lib/stopover";
import { classFare, getTravelClass, type TravelClass } from "@/lib/travel-classes";
import type { SeatChoice } from "@/lib/trip";

import { ItineraryLeg } from "./itinerary";
import type { Trip } from "./trip-guard";

export function TripSummary({
  trip,
  departureDate,
  returnDate,
  passengers,
  seats,
  stopoverNights,
  cabin = "economy",
}: {
  trip: Trip;
  departureDate: string;
  returnDate: string | undefined;
  passengers: number;
  seats?: SeatChoice;
  stopoverNights?: number | undefined;
  cabin?: TravelClass | undefined;
}) {
  const { lang, t, price } = useI18n();
  const seatTotal = seats ? seatsFee(seats.outbound) + seatsFee(seats.inbound) : 0;
  const cabinInfo = getTravelClass(cabin);
  const fareTotal =
    (classFare(trip.outbound.price, cabin) +
      (trip.inbound ? classFare(trip.inbound.price, cabin) : 0)) *
    passengers;
  const hubCity = trip.outbound.stops
    ? stopoverHubLabel(trip.outbound, lang)
    : lang === "pt"
      ? STOPOVER_HUB.cityPt
      : STOPOVER_HUB.city;
  const perks =
    lang === "pt"
      ? [
          "Stopover gratuito (até 5 noites)",
          "Descontos em hotéis parceiros (até -20%)",
          "Sem aumento na tarifa aérea",
        ]
      : [
          "Free stopover (up to 5 nights)",
          "Discounted hotel partners (up to -20%)",
          "No fare increase",
        ];

  return (
    <aside className="rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-6">
      <h2 className="mb-5 text-xl font-semibold">{t("Your trip")}</h2>
      <div className="space-y-6">
        <ItineraryLeg
          label={t("Outbound")}
          flight={trip.outbound}
          date={departureDate}
          seats={seats?.outbound}
          stopoverNights={stopoverNights}
        />
        {stopoverNights ? (
          <div className="rounded-2xl border border-ring/30 bg-sky-soft/60 p-4">
            <div className="flex items-center gap-2 text-sm font-extrabold">
              <MapPin className="size-4 text-ring" aria-hidden="true" />
              <span>
                {trip.inbound
                  ? lang === "pt"
                    ? `${trip.outbound.flightNumber} → ${nightsLabel(stopoverNights, lang)} em ${hubCity} → ${trip.inbound.flightNumber}`
                    : `${trip.outbound.flightNumber} → ${nightsLabel(stopoverNights, lang)} in ${hubCity} → ${trip.inbound.flightNumber}`
                  : lang === "pt"
                    ? `Escala de ${nightsLabel(stopoverNights, lang)} em ${hubCity}`
                    : `${nightsLabel(stopoverNights, lang)} stopover in ${hubCity}`}
              </span>
            </div>
            <p className="mt-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              {lang === "pt" ? "Vantagens incluídas" : "Included stopover perks"}
            </p>
            <ul className="mt-1.5 space-y-1 text-xs font-medium">
              {perks.map((perk) => (
                <li key={perk} className="flex items-center gap-1.5">
                  <Check className="size-3.5 shrink-0 text-ring" aria-hidden="true" />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {trip.inbound && returnDate ? (
          <div className="border-t border-dashed border-border pt-6">
            <ItineraryLeg
              label={t("Return")}
              flight={trip.inbound}
              date={returnDate}
              seats={seats?.inbound}
            />
          </div>
        ) : null}
      </div>
      <div className="mt-5 rounded-2xl border border-border bg-muted/40 p-3.5">
        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
          {lang === "pt" ? "Classe de viagem" : "Travel class"}
        </p>
        <p className="mt-1 text-sm font-extrabold">{cabinInfo.name[lang]}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{cabinInfo.summary[lang]}</p>
        <ul className="mt-2 space-y-1 text-xs">
          {cabinInfo.perks[lang].map((perk) => (
            <li key={perk} className="flex items-center gap-1.5">
              <Check className="size-3.5 shrink-0 text-ring" aria-hidden="true" />
              <span>{perk}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-4 rounded-2xl bg-sky-soft p-4">
        {seats ? (
          <dl className="mb-3 space-y-1 border-b border-navy/10 pb-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt>{t("Fares")}</dt>
              <dd className="font-bold">{price(fareTotal)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>{t("Seat fees")}</dt>
              <dd className="font-bold">{price(seatTotal)}</dd>
            </div>
          </dl>
        ) : null}
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-sm font-bold">
            {t(passengers === 1 ? "Total for {n} passenger" : "Total for {n} passengers", {
              n: passengers,
            })}
          </p>
          <p className="text-2xl font-extrabold">{price(fareTotal + seatTotal)}</p>
        </div>
      </div>
    </aside>
  );
}

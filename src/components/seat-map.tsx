import { Check } from "lucide-react";

import {
  BUSINESS_LAST_ROW,
  EXIT_ROWS,
  SEAT_CLASSES,
  SEAT_COLUMNS,
  SEAT_ROWS,
  seatClass,
  type SeatClass,
} from "@/lib/seats";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const CLASS_COLOURS: Record<SeatClass, string> = {
  economy: "bg-sky hover:bg-sky/70",
  legroom: "bg-seat-legroom hover:bg-seat-legroom/70",
  business: "bg-seat-business hover:bg-seat-business/70",
};

const SEAT = "flex size-8 items-center justify-center rounded-lg min-[380px]:size-9";
// Three seats, the aisle with the row number, three seats.
const ROW = "grid grid-cols-[repeat(3,auto)_1.5rem_repeat(3,auto)] justify-center gap-1 sm:gap-2";

export function SeatLegend() {
  const { lang, t, price } = useI18n();
  const items = [
    {
      label: `${lang === "pt" ? "Classe Económica" : "Economy Class"} · ${t("Free")}`,
      className: "bg-sky",
    },
    {
      label: `${lang === "pt" ? "Económica Premium" : "Premium Economy"} · +${price(SEAT_CLASSES.legroom.fee)}`,
      className: "bg-seat-legroom",
    },
    {
      label: `${lang === "pt" ? "Classe Executiva" : "Business Class"} · +${price(SEAT_CLASSES.business.fee)}`,
      className: "bg-seat-business",
    },
    {
      label: `${lang === "pt" ? "Primeira Classe" : "First Class"} · +${price(SEAT_CLASSES.business.fee)}`,
      className: "bg-seat-business ring-2 ring-navy/60",
    },
    { label: t("Occupied"), className: "bg-seat-occupied" },
    { label: t("Your seat"), className: "bg-navy text-navy-foreground", check: true },
  ];

  return (
    <ul aria-label={t("Seat colours")} className="grid grid-cols-2 gap-x-4 gap-y-2 lg:grid-cols-1">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-2 text-xs font-semibold">
          <span
            className={cn(
              "flex size-5 shrink-0 items-center justify-center rounded-md",
              item.className,
            )}
          >
            {item.check ? <Check className="size-3.5" /> : null}
          </span>
          {item.label}
        </li>
      ))}
    </ul>
  );
}

export function SeatMap({
  occupied,
  selected,
  onToggle,
}: {
  occupied: ReadonlySet<string>;
  selected: string[];
  onToggle: (seat: string) => void;
}) {
  const { lang, t, tx, price } = useI18n();
  return (
    <div className="mx-auto w-fit max-w-full rounded-t-[7rem] rounded-b-3xl border-2 border-border bg-card px-2 pt-20 pb-6 sm:px-8">
      <div className={cn(ROW, "mb-2")} aria-hidden="true">
        {SEAT_COLUMNS.map((column, index) => (
          <span key={column} className="contents">
            {index === 3 ? <span /> : null}
            <span className="w-8 text-center text-xs font-extrabold min-[380px]:w-9">{column}</span>
          </span>
        ))}
      </div>

      {Array.from({ length: SEAT_ROWS }, (_, i) => i + 1).map((row) => {
        const exit = EXIT_ROWS.includes(row);
        const section =
          row === 1
            ? lang === "pt"
              ? "Primeira Classe"
              : "First Class"
            : row === 2
              ? lang === "pt"
                ? "Classe Executiva"
                : "Business Class"
              : row === BUSINESS_LAST_ROW + 1
                ? lang === "pt"
                  ? "Classe Económica"
                  : "Economy Class"
                : exit
                  ? lang === "pt"
                    ? "Económica Premium"
                    : "Premium Economy"
                  : null;

        return (
          <div key={row} className={exit ? "mb-4" : undefined}>
            {section ? (
              <p
                className={cn(
                  "mb-2 text-center text-xs font-extrabold text-muted-foreground",
                  row > 1 && "mt-4",
                )}
              >
                {section}
              </p>
            ) : null}
            <div className={cn(ROW, "mb-1 sm:mb-2")}>
              {SEAT_COLUMNS.map((column, index) => {
                const seat = `${row}${column}`;
                const taken = occupied.has(seat);
                const chosen = selected.includes(seat);
                const type = SEAT_CLASSES[seatClass(seat)];
                const state = taken
                  ? t("occupied")
                  : type.fee
                    ? t("plus {price}", { price: price(type.fee) })
                    : t("free");

                return (
                  <span key={column} className="contents">
                    {index === 3 ? (
                      <span className="self-center text-center text-xs font-bold text-muted-foreground">
                        {row}
                      </span>
                    ) : null}
                    <button
                      type="button"
                      disabled={taken}
                      aria-pressed={chosen}
                      aria-label={`${t("Seat {seat}", { seat })}, ${tx(type.label)}, ${state}`}
                      onClick={() => onToggle(seat)}
                      className={cn(
                        SEAT,
                        "cursor-pointer transition-all focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-1",
                        taken
                          ? "cursor-not-allowed bg-seat-occupied"
                          : chosen
                            ? "bg-navy text-navy-foreground shadow-soft"
                            : CLASS_COLOURS[seatClass(seat)],
                      )}
                    >
                      {chosen ? <Check className="size-5" /> : null}
                    </button>
                  </span>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

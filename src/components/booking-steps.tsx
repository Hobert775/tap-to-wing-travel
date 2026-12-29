import { Check } from "lucide-react";

import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const STEPS = ["Flights", "Passenger", "Seats", "Review", "Confirmation"] as const;

export function BookingSteps({ current }: { current: number }) {
  const { t } = useI18n();
  return (
    <ol className="mb-8 flex items-center gap-2 sm:gap-3" aria-label={t("Booking progress")}>
      {STEPS.map((step, index) => (
        <li
          key={step}
          aria-current={index === current ? "step" : undefined}
          className="flex flex-1 items-center gap-2 last:flex-none sm:gap-3"
        >
          <span
            className={cn(
              "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold",
              index < current && "bg-sky text-sky-foreground",
              index === current && "bg-navy text-navy-foreground",
              index > current && "bg-muted text-muted-foreground",
            )}
          >
            {index < current ? <Check className="size-4" /> : index + 1}
          </span>
          <span
            className={cn("text-sm font-bold", index === current ? "inline" : "hidden md:inline")}
          >
            {t(step)}
          </span>
          {index < STEPS.length - 1 ? <span className="h-px flex-1 bg-border" /> : null}
        </li>
      ))}
    </ol>
  );
}

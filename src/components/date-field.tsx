import { format } from "date-fns";
import { CalendarDays } from "lucide-react";
import { useState } from "react";
import { pt } from "react-day-picker/locale";

import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useI18n } from "@/lib/i18n";

function toDate(iso: string): Date {
  const [y = 0, m = 1, d = 1] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function DateField({
  id,
  value,
  min,
  onChange,
  disabled = false,
}: {
  id: string;
  value: string;
  min: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const { lang, t, date: formatted } = useI18n();

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        id={id}
        disabled={disabled}
        className="flex h-12 w-full cursor-pointer items-center gap-2 rounded-xl border border-input bg-background px-3 text-left text-sm font-semibold whitespace-nowrap transition-colors hover:border-ring focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
      >
        <CalendarDays className="size-4 shrink-0 text-ring" />
        {disabled ? (
          t("One way")
        ) : value ? (
          formatted(value, { year: false })
        ) : (
          <span className="text-muted-foreground">{t("Pick a date")}</span>
        )}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          {...(lang === "pt" ? { locale: pt } : {})}
          {...(value ? { selected: toDate(value), defaultMonth: toDate(value) } : {})}
          disabled={{ before: toDate(min) }}
          onSelect={(date) => {
            if (!date) return;
            onChange(format(date, "yyyy-MM-dd"));
            setOpen(false);
          }}
          className="pointer-events-auto p-3"
        />
      </PopoverContent>
    </Popover>
  );
}

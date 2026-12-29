import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { TIME_SLOTS, type FlightFilters } from "@/lib/booking-rules";
import { useI18n } from "@/lib/i18n";

const STOP_OPTIONS = [
  { value: 0, label: "Nonstop" },
  { value: 1, label: "1 stop" },
  { value: 2, label: "2+ stops" },
] as const;

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export function FlightFiltersPanel({
  filters,
  priceRange,
  onChange,
}: {
  filters: FlightFilters;
  priceRange: { min: number; max: number };
  onChange: (next: Partial<{ stops: number[]; max: number | undefined; time: string[] }>) => void;
}) {
  const { t, price } = useI18n();
  const maxPrice = Math.min(
    priceRange.max,
    Math.max(priceRange.min, filters.maxPrice ?? priceRange.max),
  );

  return (
    <div className="space-y-7">
      <fieldset className="space-y-3">
        <legend className="mb-3 text-sm font-extrabold">{t("Stops")}</legend>
        {STOP_OPTIONS.map((option) => (
          <label key={option.value} className="flex cursor-pointer items-center gap-3 text-sm">
            <Checkbox
              checked={filters.stops.includes(option.value)}
              onCheckedChange={() => onChange({ stops: toggle(filters.stops, option.value) })}
            />
            {t(option.label)}
          </label>
        ))}
      </fieldset>

      <div>
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <p className="text-sm font-extrabold">{t("Price")}</p>
          <p className="text-xs font-semibold text-muted-foreground">
            {t("up to {price}", { price: price(maxPrice) })}
          </p>
        </div>
        <Slider
          aria-label={t("Maximum price")}
          min={priceRange.min}
          max={priceRange.max}
          step={1}
          value={[maxPrice]}
          disabled={priceRange.min === priceRange.max}
          onValueChange={([value]) =>
            onChange({ max: value === undefined || value >= priceRange.max ? undefined : value })
          }
        />
        <div className="mt-2 flex justify-between text-xs text-muted-foreground">
          <span>{price(priceRange.min)}</span>
          <span>{price(priceRange.max)}</span>
        </div>
      </div>

      <fieldset className="space-y-3">
        <legend className="mb-3 text-sm font-extrabold">{t("Departure time")}</legend>
        {TIME_SLOTS.map((slot) => (
          <label key={slot.id} className="flex cursor-pointer items-center gap-3 text-sm">
            <Checkbox
              checked={filters.times.includes(slot.id)}
              onCheckedChange={() => onChange({ time: toggle(filters.times, slot.id) })}
            />
            <span className="flex-1">{t(slot.label)}</span>
            <span className="text-xs text-muted-foreground">{slot.range}</span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}

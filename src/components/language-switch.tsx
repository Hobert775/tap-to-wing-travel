import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { lang: "pt", short: "PT", name: "Português" },
  { lang: "en", short: "EN", name: "English" },
] as const;

export function LanguageSwitch({ className }: { className?: string }) {
  const { lang, setLang } = useI18n();

  return (
    <div
      role="group"
      aria-label="Idioma / Language"
      className={cn("flex shrink-0 rounded-full border border-navy-foreground/25 p-0.5", className)}
    >
      {OPTIONS.map((option) => (
        <button
          key={option.lang}
          type="button"
          lang={option.lang}
          aria-label={option.name}
          aria-pressed={lang === option.lang}
          onClick={() => setLang(option.lang)}
          className={cn(
            "cursor-pointer rounded-full px-2.5 py-1.5 text-xs font-extrabold transition-colors",
            lang === option.lang
              ? "bg-sky text-sky-foreground"
              : "text-navy-foreground/75 hover:text-navy-foreground",
          )}
        >
          {option.short}
        </button>
      ))}
    </div>
  );
}

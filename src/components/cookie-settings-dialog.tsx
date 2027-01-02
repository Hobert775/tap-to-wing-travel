import { Cookie, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { useI18n } from "@/lib/i18n";

const COOKIE_KEY = "tapsky-cookie-preferences";

export interface CookiePreferences {
  essential: true;
  preferences: boolean;
  analytics: boolean;
}

const DEFAULT_PREFS: CookiePreferences = {
  essential: true,
  preferences: true,
  analytics: false,
};

function readPreferences(): CookiePreferences {
  try {
    const raw = localStorage.getItem(COOKIE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<CookiePreferences>;
    return {
      essential: true,
      preferences: parsed.preferences ?? true,
      analytics: parsed.analytics ?? false,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function savePreferences(prefs: CookiePreferences) {
  try {
    localStorage.setItem(COOKIE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

const COPY = {
  en: {
    title: "Cookies settings",
    description:
      "Manage how TAPSKY Airlines uses cookies. Essential cookies stay active so booking, language selection, and security work properly.",
    essentialTitle: "Essential cookies",
    essentialText: "Required for flight search, seat selection, booking, and account security.",
    alwaysActive: "Always active",
    preferencesTitle: "Preference cookies",
    preferencesText: "Remembers your chosen language (Portuguese or English) across visits.",
    analyticsTitle: "Analytics cookies",
    analyticsText: "Helps us understand site usage and improve booking performance.",
    rejectNonEssential: "Essential only",
    acceptAll: "Accept all",
    save: "Save preferences",
  },
  pt: {
    title: "Definições de cookies",
    description:
      "Gira a forma como a TAPSKY Airlines utiliza cookies. Os cookies essenciais permanecem ativos para garantir reservas, idioma e segurança.",
    essentialTitle: "Cookies essenciais",
    essentialText: "Necessários para pesquisa de voos, seleção de lugares, reservas e segurança.",
    alwaysActive: "Sempre ativos",
    preferencesTitle: "Cookies de preferências",
    preferencesText: "Memorizam o seu idioma escolhido (Português ou Inglês) entre visitas.",
    analyticsTitle: "Cookies de análise",
    analyticsText: "Ajudam-nos a compreender a utilização do site e a melhorar o desempenho.",
    rejectNonEssential: "Apenas essenciais",
    acceptAll: "Aceitar todos",
    save: "Guardar preferências",
  },
} as const;

export function CookieSettingsDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { lang } = useI18n();
  const copy = COPY[lang];
  const [prefs, setPrefs] = useState<CookiePreferences>(DEFAULT_PREFS);

  useEffect(() => {
    if (open) setPrefs(readPreferences());
  }, [open]);

  function apply(next: CookiePreferences) {
    savePreferences(next);
    setPrefs(next);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Cookie className="size-5 text-ring" aria-hidden="true" />
            {copy.title}
          </DialogTitle>
          <DialogDescription>{copy.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          <div className="flex items-start justify-between gap-4 rounded-2xl border border-border bg-muted/40 p-3.5">
            <div>
              <p className="flex items-center gap-1.5 text-sm font-bold">
                <ShieldCheck className="size-4 text-ring" aria-hidden="true" />
                {copy.essentialTitle}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{copy.essentialText}</p>
            </div>
            <span className="shrink-0 text-xs font-bold text-ring">{copy.alwaysActive}</span>
          </div>

          <div className="flex items-start justify-between gap-4 rounded-2xl border border-border p-3.5">
            <div>
              <label htmlFor="cookie-preferences" className="text-sm font-bold">
                {copy.preferencesTitle}
              </label>
              <p className="mt-1 text-xs text-muted-foreground">{copy.preferencesText}</p>
            </div>
            <Switch
              id="cookie-preferences"
              checked={prefs.preferences}
              onCheckedChange={(checked) => setPrefs((p) => ({ ...p, preferences: checked }))}
            />
          </div>

          <div className="flex items-start justify-between gap-4 rounded-2xl border border-border p-3.5">
            <div>
              <label htmlFor="cookie-analytics" className="text-sm font-bold">
                {copy.analyticsTitle}
              </label>
              <p className="mt-1 text-xs text-muted-foreground">{copy.analyticsText}</p>
            </div>
            <Switch
              id="cookie-analytics"
              checked={prefs.analytics}
              onCheckedChange={(checked) => setPrefs((p) => ({ ...p, analytics: checked }))}
            />
          </div>
        </div>

        <DialogFooter className="flex-wrap gap-2 sm:justify-between">
          <Button
            type="button"
            variant="outline"
            className="rounded-full"
            onClick={() => apply({ essential: true, preferences: false, analytics: false })}
          >
            {copy.rejectNonEssential}
          </Button>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="secondary"
              className="rounded-full"
              onClick={() => apply(prefs)}
            >
              {copy.save}
            </Button>
            <Button
              type="button"
              className="rounded-full bg-sky font-extrabold text-sky-foreground hover:bg-sky/85"
              onClick={() => apply({ essential: true, preferences: true, analytics: true })}
            >
              {copy.acceptAll}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

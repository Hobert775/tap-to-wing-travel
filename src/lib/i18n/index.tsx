import { useRouter } from "@tanstack/react-router";
import { createContext, useContext, useState, type ReactNode } from "react";

import { formatDate, formatPrice } from "@/lib/booking-rules";

import { getLang, saveLang, type Lang } from "./lang";
import { cityName, countryName } from "./places";
import { PT } from "./pt";

export type TKey = keyof typeof PT;
type Vars = Record<string, string | number>;

const LOOKUP: Record<string, string> = PT;

/** English is the key. A message with no Portuguese stays in English. */
export function translate(lang: Lang, message: string, vars?: Vars): string {
  const text = lang === "pt" ? (LOOKUP[message] ?? message) : message;
  return vars
    ? text.replace(/\{(\w+)\}/g, (match, name: string) => String(vars[name] ?? match))
    : text;
}

/** For page titles, which are built outside React components. */
export function getT() {
  const lang = getLang();
  return (key: TKey, vars?: Vars) => translate(lang, key, vars);
}

const LanguageContext = createContext<{ lang: Lang; setLang: (lang: Lang) => void }>({
  lang: "en",
  setLang: () => {},
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [lang, setState] = useState<Lang>(() => getLang());

  function setLang(next: Lang) {
    saveLang(next);
    setState(next);
    // Page titles are worked out by the router.
    void router.invalidate();
  }

  return <LanguageContext.Provider value={{ lang, setLang }}>{children}</LanguageContext.Provider>;
}

/** The staff dashboard is written in English, so its shared controls stay in English too. */
export function EnglishOnly({ children }: { children: ReactNode }) {
  const { setLang } = useContext(LanguageContext);
  return (
    <LanguageContext.Provider value={{ lang: "en", setLang }}>{children}</LanguageContext.Provider>
  );
}

export function useI18n() {
  const { lang, setLang } = useContext(LanguageContext);
  return {
    lang,
    setLang,
    t: (key: TKey, vars?: Vars) => translate(lang, key, vars),
    /** For messages that arrive as text, such as validation and database errors. */
    tx: (message: string) => translate(lang, message),
    price: (amount: number) => formatPrice(amount, lang),
    date: (iso: string, options?: { year?: boolean }) => formatDate(iso, lang, options),
    city: (name: string) => cityName(name, lang),
    country: (name: string) => countryName(name, lang),
  };
}

import { createIsomorphicFn } from "@tanstack/react-start";
import { getCookie, getRequestHeader } from "@tanstack/react-start/server";

export type Lang = "en" | "pt";

const LANG_COOKIE = "tapsky-lang";

/** The traveller's own choice wins; otherwise a Portuguese browser gets Portuguese. */
export function pickLang(chosen: string | undefined, acceptLanguage: string | undefined): Lang {
  if (chosen === "en" || chosen === "pt") return chosen;
  return /^\s*pt\b/i.test(acceptLanguage ?? "") ? "pt" : "en";
}

export const htmlLang = (lang: Lang) => (lang === "pt" ? "pt-PT" : "en");

/** The server reads the request; the browser reads what the server put on the page. */
export const getLang = createIsomorphicFn()
  .server((): Lang => pickLang(getCookie(LANG_COOKIE), getRequestHeader("accept-language")))
  .client((): Lang => (document.documentElement.lang.startsWith("pt") ? "pt" : "en"));

export function saveLang(lang: Lang) {
  // The preview runs in a frame, which only keeps cross-site cookies.
  const scope =
    location.protocol === "https:" ? "SameSite=None; Secure; Partitioned" : "SameSite=Lax";
  document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; ${scope}`;
  document.documentElement.lang = htmlLang(lang);
}

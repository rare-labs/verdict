import type { LocalText } from "../content.config";
import type { Lang } from "./routes";

/** Picks the text for a language. `lang` tells you which language you actually got, for the lang="" attribute. */
export function pick(t: LocalText, lang: Lang): { text: string; lang: Lang } {
  if (lang === "fr" && t.fr) return { text: t.fr, lang: "fr" };
  return { text: t.en, lang: "en" };
}

export const tx = (t: LocalText, lang: Lang) => pick(t, lang).text;

export function formatDate(iso: string, lang: Lang): string {
  return new Intl.DateTimeFormat(lang === "fr" ? "fr-CA" : "en-CA", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T12:00:00Z`));
}

/** French puts a non-breaking space before %. */
export const pct = (n: number, lang: Lang) =>
  lang === "fr" ? `${Math.round(n)}\u00a0%` : `${Math.round(n)}%`;

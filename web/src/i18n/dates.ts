import type { Lang } from "./routes";

const MONTHS: Record<string, string> = {
  Jan: "janv.",
  Feb: "févr.",
  Mar: "mars",
  Apr: "avr.",
  May: "mai",
  Jun: "juin",
  Jul: "juill.",
  Aug: "août",
  Sep: "sept.",
  Oct: "oct.",
  Nov: "nov.",
  Dec: "déc.",
};
const M = Object.keys(MONTHS).join("|");

/** Short English dates from the content ("Nov 25", "Dec 14, 2026", "Jan 2027") in French order. */
export function localDate(s: string, lang: Lang): string {
  if (lang === "en") return s;
  return s
    .replace(
      new RegExp(`\\b(${M})\\s+(\\d{1,2})(?:,\\s*(\\d{4}))?\\b`, "g"),
      (_, m: string, d: string, y?: string) => `${d} ${MONTHS[m]}${y ? ` ${y}` : ""}`.replace(/ /g, " "),
    )
    .replace(new RegExp(`\\b(${M})\\s+(\\d{4})\\b`, "g"), (_, m: string, y: string) => `${MONTHS[m]} ${y}`);
}

/** The French sibling field (whyFr, tFr…) when the page is French and it exists. */
export function localField<T extends Record<string, unknown>>(
  o: T,
  key: keyof T & string,
  lang: Lang,
): string {
  const fr = o[`${key}Fr`];
  return lang === "fr" && typeof fr === "string" ? fr : String(o[key] ?? "");
}

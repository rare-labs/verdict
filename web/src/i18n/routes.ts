export const LANGS = ["fr", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const isLang = (x: unknown): x is Lang => x === "fr" || x === "en";
export const other = (lang: Lang): Lang => (lang === "fr" ? "en" : "fr");

/**
 * Every page type and its URL in each language. Section names are translated
 * where the words differ (who-said-it / qui-l-a-dit). Ids stay the same in both.
 */
const SECTIONS = {
  home: { en: "", fr: "" },
  themes: { en: "themes", fr: "themes" },
  stories: { en: "stories", fr: "dossiers" },
  questions: { en: "questions", fr: "questions" },
  causes: { en: "causes", fr: "causes" },
  who: { en: "who-said-it", fr: "qui-l-a-dit" },
  corrections: { en: "corrections", fr: "corrections" },
  map: { en: "map", fr: "carte" },
  search: { en: "search", fr: "recherche" },
} as const satisfies Record<string, Record<Lang, string>>;

export type RouteKey = keyof typeof SECTIONS;
export type Route = { key: RouteKey; id?: string };

export function href(lang: Lang, key: RouteKey, id?: string): string {
  const parts = [lang, SECTIONS[key][lang], id].filter(Boolean);
  return `/${parts.join("/")}/`;
}

export const section = (key: RouteKey, lang: Lang) => SECTIONS[key][lang];

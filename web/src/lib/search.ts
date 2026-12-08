/**
 * Bilingual question search, shared by the build (to index each question) and the browser
 * (to read the query). French words map to the English index words, so "garderie" finds daycare.
 * Ported from the prototype search.
 */
export const SYN: Record<string, string> = {
  taxe: "tax",
  taxes: "tax",
  impot: "tax",
  impots: "tax",
  fonciere: "tax",
  garderie: "daycare",
  garderies: "daycare",
  cpe: "daycare",
  voiture: "car",
  voitures: "car",
  electrique: "electric",
  electriques: "electric",
  vehicule: "vehicle",
  vehicules: "vehicle",
  ve: "ev",
  velo: "bike",
  velos: "bike",
  cyclable: "bike",
  cyclables: "bike",
  piste: "lane",
  pistes: "lane",
  loyer: "rent",
  loyers: "rent",
  thermopompe: "heat pump",
  thermopompes: "heat pump",
  ges: "emissions",
  emission: "emissions",
  carbone: "carbon",
  familles: "families",
  famille: "families",
  banlieue: "suburbs",
  banlieues: "suburbs",
  commerces: "shops",
  commerce: "shops",
  magasin: "shops",
  magasins: "shops",
  boutiques: "shops",
  meres: "moms",
  mothers: "moms",
  mamans: "moms",
  subvention: "rebate",
  subventions: "rebate",
  rabais: "rebate",
  subsidy: "rebate",
  incentive: "rebate",
  ev: "electric car",
  evs: "electric car",
  prix: "prices",
  maison: "house",
  maisons: "house",
  logement: "housing",
  climat: "climate",
  pandemie: "pandemic",
  covid: "pandemic",
  teletravail: "remote work",
  entretien: "repairs",
  infrastructures: "repairs",
  infrastructure: "repairs",
  bc: "british columbia",
  cb: "british columbia",
  pei: "prince edward island",
  ipe: "prince edward island",
  quebec: "quebec",
  montreal: "montreal",
  emploi: "jobs",
  travail: "work",
};
const STOP = new Set([
  "the",
  "a",
  "an",
  "of",
  "to",
  "in",
  "on",
  "at",
  "for",
  "and",
  "or",
  "is",
  "it",
  "its",
  "did",
  "do",
  "does",
  "will",
  "would",
  "be",
  "was",
  "were",
  "has",
  "have",
  "what",
  "why",
  "how",
  "did",
  "by",
  "with",
  "from",
  "le",
  "la",
  "les",
  "l",
  "d",
  "de",
  "des",
  "du",
  "un",
  "une",
  "et",
  "ou",
  "est",
  "ce",
  "que",
  "qui",
  "au",
  "aux",
  "en",
  "a-t-elle",
  "ont",
  "il",
  "elle",
  "sur",
  "pour",
  "par",
  "plus",
]);

export const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9$ -]/g, " ");

/** Edit distance, but only for words of nearly equal length (one typo allowed). */
export function lev(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 1) return 9;
  let p = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++)
      c[j] = Math.min(
        (p[j] as number) + 1,
        (c[j - 1] as number) + 1,
        (p[j - 1] as number) + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    p = c;
  }
  return p[b.length] as number;
}

export function toks(s: string): string[] {
  return norm(s)
    .split(/[\s-]+/)
    .filter((w) => w && !STOP.has(w))
    .flatMap((w) => norm(SYN[w] ?? w).split(" "));
}

/** Score of one question for the query words, or 0 if too few of them match. */
export function score(query: string[], words: string[]): number {
  if (query.length === 0) return 0;
  let sc = 0;
  let hit = 0;
  for (const t of query) {
    let best = 0;
    for (const w of words) {
      if (w === t) best = Math.max(best, 3);
      else if (t.length >= 3 && w.startsWith(t)) best = Math.max(best, 2);
      else if (t.length >= 4 && lev(t, w) <= 1) best = Math.max(best, 1.5);
    }
    if (best) hit++;
    sc += best;
  }
  return hit >= Math.ceil(query.length * 0.6) ? sc : 0;
}

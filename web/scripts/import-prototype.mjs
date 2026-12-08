// One-time import: turns the Dec 6 prototype (../prototype) into typed content files.
// Run: pnpm import:prototype. Safe to rerun; it overwrites the generated files.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = path.resolve(import.meta.dirname, "..");
const PROTO = path.resolve(ROOT, "../prototype");
const CONTENT = path.join(ROOT, "src/content");
const LEGACY = path.join(ROOT, "src/data/legacy");

const graph = JSON.parse(fs.readFileSync(path.join(PROTO, "graph.json"), "utf8"));
// build.py drops this edge before building
graph.involves = graph.involves.filter(([q, c]) => !(q === "heatpump" && c === "house-prices"));

// data.js is a browser script made of top-level consts; run it in a sandbox to read them.
const src = fs.readFileSync(path.join(PROTO, "assets/data.js"), "utf8").replace(/^(const|let) /gm, "var ");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(src, ctx);

const write = (file, data) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
};
const L = (en, fr) => (fr ? { en, fr } : { en });
const toISO = (s) => {
  const d = new Date(`${s} 12:00 UTC`);
  if (Number.isNaN(d.getTime())) throw new Error(`Bad date: ${s}`);
  return d.toISOString().slice(0, 10);
};
// "p=>`You were with the ${p}% who said ...`" -> "You were with the {pct}% who said ..."
const fnToTemplate = (fn) => {
  if (typeof fn !== "function") return undefined;
  const body = fn.toString();
  if (/=>\s*""$/.test(body)) return undefined;
  const m = body.match(/`([\s\S]*)`/);
  if (!m) throw new Error(`Cannot convert share text: ${body}`);
  return m[1]
    .replace(/\$\{p\}/g, "{pct}")
    .replace(/\$\{l\.toLowerCase\(\)\}/g, "{label}")
    .replace(/\$\{l\}/g, "{label}");
};

write(
  path.join(CONTENT, "themes.json"),
  graph.themes.map((t, i) => ({
    id: t.id,
    order: i,
    name: L(t.name, t.fr),
    blurb: L(t.blurb),
    hub: Boolean(t.hub),
  })),
);

write(
  path.join(CONTENT, "stories.json"),
  graph.stories.map((s) => ({
    id: s.id,
    name: L(s.name, s.fr),
    place: s.place,
    themes: s.themes,
    blurb: L(s.blurb),
  })),
);

write(
  path.join(CONTENT, "causes.json"),
  graph.causes.map((c) => ({ id: c.id, name: L(c.name, c.fr), blurb: L(c.blurb) })),
);

write(
  path.join(CONTENT, "claimants.json"),
  graph.claimants.map((c) => ({ id: c.id, name: c.name, kind: c.kind, role: L(c.role) })),
);

write(
  path.join(CONTENT, "claims.json"),
  graph.claims.map((c) => ({
    id: c.id,
    claimant: c.claimant,
    question: c.question,
    lang: c.lang,
    quote: c.quote,
    translation: c.en ? L(c.en) : undefined,
    source: c.source,
    url: c.url,
    date: toISO(c.date),
    verdict: L(c.verdict),
    outcome: c.outcome,
  })),
);

write(
  path.join(CONTENT, "sources.json"),
  Object.entries(ctx.S).map(([id, s]) => ({ id, title: s.t, url: s.u || undefined })),
);

write(path.join(CONTENT, "corrections.json"), [
  {
    id: "2026-12-06-ev-table",
    date: "2026-12-06",
    text: L(
      "Electric car numbers: Statistics Canada retired table 20-10-0024-01 (it ends in late 2024). We now use its replacement, 20-10-0025-01, which runs to June 2026.",
    ),
  },
  {
    id: "2026-12-06-qc-goal",
    date: "2026-12-06",
    text: L(
      "Québec's climate goal: we first drew the deadline as 2030. Québec moved it to 2035 on January 22, 2026. The chart now uses 2035.",
    ),
    url: "https://www.quebec.ca/nouvelles/actualites/details/cible-de-reduction-des-ges-quebec-maintient-une-cible-ambitieuse-mais-realiste-68116",
  },
]);

// Short labels translated here; longer text waits for an editor.
const FR = {
  "Called: yes": "Tranchée : oui",
  Checked: "Vérifiée",
  "Leaning no": "Penche vers non",
  Open: "Ouverte",
  "Open, not tested yet": "Ouverte, pas encore testée",
  "Unclear, leans a little yes": "Incertaine, penche un peu vers oui",
  "Unclear: too early": "Incertaine : trop tôt",
  "LIKELY CAUSAL": "PROBABLEMENT CAUSAL",
  OPEN: "OUVERTE",
  "UNCLEAR, LEANING NO": "INCERTAINE, PENCHE VERS NON",
};
const Lfr = (en) => L(en, FR[en]);

const Q = Object.fromEntries(ctx.Q.map((q) => [q.id, q]));
const STATUS = { open: "open", leaning: "leaning", checked: "checked", called: "called" };
for (const gq of graph.questions) {
  const q = Q[gq.id];
  if (!q) throw new Error(`No tracker data for question ${gq.id}`);
  const g = q.guess;
  const out = {
    id: gq.id,
    story: gq.story,
    place: gq.place,
    title: L(q.title, gq.fr),
    short: L(q.short),
    keywords: gq.kw,
    status: STATUS[q.status],
    statusText: Lfr(q.statusText),
    estimate: q.now,
    standalone: Boolean(q.std),
    fact: Boolean(q.fact),
    replay: Boolean(q.replay),
    causes: graph.involves.filter(([x]) => x === gq.id).map(([, c]) => c),
    tileWho: q.tileWho ? L(q.tileWho) : undefined,
    whyAsk: q.whyAsk ? { text: L(q.whyAsk), source: q.whyKey } : undefined,
    quote: q.quoteEn
      ? { fr: q.quoteFr || undefined, en: q.quoteEn, source: q.quoteSrc, sourceId: q.quoteKey }
      : undefined,
    ballot: g
      ? {
          ask: L(g.ask),
          options: g.opts.map(([id, label]) => ({ id, label: L(label) })),
          supported: g.data,
          badge: Lfr(g.verdictBadge),
          verdict: L(g.verdict),
          shareYes: fnToTemplate(g.shareYes) ? L(fnToTemplate(g.shareYes)) : undefined,
          shareNo: fnToTemplate(g.shareNo) ? L(fnToTemplate(g.shareNo)) : undefined,
        }
      : undefined,
    // Chart, log and diagram data, kept as-is until the tracker is ported.
    tracker: q.ev && {
      today: q.today,
      ticks: q.ticks,
      events: q.ev,
      future: q.future,
      annotations: q.ann,
      yLabel: q.yLabel,
      axisNote: q.axisNote,
      monthly: q.monthly,
      strip: q.strip,
      diagram: q.diagram,
      follow: q.follow,
      crowdNow: q.crowdNow,
      exampleVotes: g ? Object.fromEntries(g.opts.map(([id, , n]) => [id, n])) : undefined,
    },
  };
  write(path.join(CONTENT, "questions", `${gq.id}.json`), JSON.parse(JSON.stringify(out)));
}

const DATASETS = [
  "ISQ",
  "HIKE_BIG",
  "GAP",
  "QC85",
  "PLACEBO",
  "GHG",
  "TGT",
  "EVS",
  "HP",
  "HPM",
  "PNAME",
  "T0",
  "monthly",
];
write(path.join(LEGACY, "datasets.json"), Object.fromEntries(DATASETS.map((k) => [k, ctx[k]])));
write(path.join(LEGACY, "diagrams.json"), ctx.DIAG);
write(path.join(LEGACY, "geo.json"), ctx.GEO);

console.log(
  `Imported ${graph.themes.length} themes, ${graph.stories.length} stories, ${graph.questions.length} questions, ${graph.causes.length} causes, ${graph.claimants.length} claimants, ${graph.claims.length} claims, ${Object.keys(ctx.S).length} sources.`,
);

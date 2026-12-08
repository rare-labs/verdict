/**
 * "How it all connects": every theme, story, question, cause and claimant as one hand-drawn
 * graph. The layout is a small force simulation run once at build time (seeded, so it is the
 * same on every build). Port of PAGE.map from the prototype's site.js.
 */
import { C, CIRC, el, halo, NUM, type Pt, RECT, rng, rp, shape, txt } from "./core";

export type MapKind = "theme" | "story" | "q" | "cause" | "claimant";
export type MapNode = {
  id: string;
  kind: MapKind;
  label: string;
  title: string;
  href: string;
  /** Questions: the estimate (or "✓" for fact checks) and the status colour. */
  value?: string;
  color?: string;
  /** Stories: their themes. Questions: their story. Causes and claimants: their questions. */
  near: string[];
};
export type MapEdge = [string, string, "belongs" | "involves" | "claimed"];

type Body = MapNode & { x: number; y: number; vx: number; vy: number };

export const MAP_W = 1600;
export const MAP_H = 1180;

/** Theme anchors from the prototype, scaled to the map. */
const ANCHOR: Record<string, Pt> = {
  environment: [260, 300],
  transport: [700, 200],
  money: [760, 560],
  housing: [330, 700],
  family: [1180, 620],
  sports: [1180, 250],
  music: [760, 830],
};

function radius(n: MapNode): number {
  if (n.kind === "theme") return 72;
  if (n.kind === "story") return 78;
  if (n.kind === "cause") return Math.max(46, n.label.length * 3.9 + 20);
  if (n.kind === "claimant") return 58;
  return 34;
}

function layout(nodes: MapNode[], edges: MapEdge[]): Map<string, Body> {
  const W = MAP_W;
  const H = MAP_H;
  const r = rng(7);
  const by = new Map<string, Body>();
  const mean = (ids: string[]): Pt => {
    const ps = ids.map((id) => by.get(id)).filter((b): b is Body => !!b);
    if (ps.length === 0) return [W / 2, H / 2];
    return [ps.reduce((a, p) => a + p.x, 0) / ps.length, ps.reduce((a, p) => a + p.y, 0) / ps.length];
  };
  const place = (n: MapNode, [x, y]: Pt, jitter: number, dx = 0, dy = 0) =>
    by.set(n.id, { ...n, x: x + dx + (r() - 0.5) * jitter, y: y + dy + (r() - 0.5) * jitter, vx: 0, vy: 0 });
  // Seed: themes at their anchors, stories between their themes, questions by their story,
  // causes among their questions, claimants just above the questions they spoke to.
  for (const n of nodes.filter((n) => n.kind === "theme")) {
    const a = ANCHOR[n.id.slice(2)] ?? [W / 2, H / 2];
    place(n, [(a[0] * W) / 1400, (a[1] * H) / 920], 0);
  }
  for (const n of nodes.filter((n) => n.kind === "story")) place(n, mean(n.near), 80);
  for (const n of nodes.filter((n) => n.kind === "q")) place(n, mean(n.near), 120);
  for (const n of nodes.filter((n) => n.kind === "cause")) place(n, mean(n.near), 60);
  for (const n of nodes.filter((n) => n.kind === "claimant")) place(n, mean(n.near), 40, 70, -60);

  const N = [...by.values()];
  for (let it = 0; it < 900; it++) {
    const k = Math.max(0.05, 1 - it / 900);
    for (let i = 0; i < N.length; i++)
      for (let j = i + 1; j < N.length; j++) {
        const a = N[i] as Body;
        const b = N[j] as Body;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        const min = (radius(a) + radius(b) + 18) * 1.6;
        if (d < min) {
          const f = ((min - d) / d) * 0.05;
          a.vx -= dx * f;
          a.vy -= dy * f;
          b.vx += dx * f;
          b.vy += dy * f;
        }
      }
    for (const [ia, ib, t] of edges) {
      const a = by.get(ia);
      const b = by.get(ib);
      if (!a || !b) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 1;
      const L = t === "involves" ? 150 : t === "claimed" ? 105 : a.kind === "q" ? 110 : 170;
      const f = ((d - L) / d) * (t === "involves" ? 0.01 : 0.05);
      const ta = a.kind === "theme" ? 0.2 : 1;
      const tb = b.kind === "theme" ? 0.2 : 1;
      a.vx += dx * f * ta;
      a.vy += dy * f * ta;
      b.vx -= dx * f * tb;
      b.vy -= dy * f * tb;
    }
    for (const n of N) {
      n.vx += (W / 2 - n.x) * 0.0008;
      n.vy += (H / 2 - n.y) * 0.001;
      n.x += n.vx * k;
      n.y += n.vy * k;
      n.vx *= 0.6;
      n.vy *= 0.6;
      const m = radius(n) * 0.8 + 14;
      n.x = Math.max(m, Math.min(W - m, n.x));
      n.y = Math.max(m + 10, Math.min(H - m, n.y));
    }
  }
  return by;
}

/** Splits a label in two at a space near the middle when it is long. */
function lines(label: string, max = 24): string[] {
  if (label.length <= max) return [label];
  const cut = label.lastIndexOf(" ", Math.min(label.length - 1, max - 2));
  return cut > 0 ? [label.slice(0, cut), label.slice(cut + 1)] : [label];
}

export function drawMap(host: Element, nodes: MapNode[], edges: MapEdge[]): SVGElement {
  const by = layout(nodes, edges);
  const s = el("svg", { viewBox: `-70 -30 ${MAP_W + 140} ${MAP_H + 60}`, class: "dd gm" }, host);
  const eg = el("g", { "aria-hidden": "true" }, s);
  const ng = el("g", {}, s);
  for (const [ia, ib, t] of edges) {
    const A = by.get(ia);
    const B = by.get(ib);
    if (!A || !B) continue;
    const mx = (A.x + B.x) / 2 + (A.y - B.y) * 0.08;
    const my = (A.y + B.y) / 2 + (B.x - A.x) * 0.08;
    rp(
      eg,
      [
        [A.x, A.y],
        [mx, my],
        [B.x, B.y],
      ],
      { amp: 0.7, smooth: true },
      {
        stroke: t === "involves" ? C.gold : t === "claimed" ? C.ink : C.grey2,
        "stroke-width": t === "involves" ? 1.6 : t === "claimed" ? 1.5 : 2.2,
        "stroke-dasharray": t === "involves" ? "5 5" : t === "claimed" ? "1 6" : undefined,
        class: `e-${t}`,
        "data-a": ia,
        "data-b": ib,
      },
    );
  }
  const RANK: Record<MapKind, number> = { cause: 0, claimant: 1, story: 2, q: 3, theme: 4 };
  for (const n of [...by.values()].sort((a, b) => RANK[a.kind] - RANK[b.kind])) {
    const a = el("a", { href: n.href, class: `gn gn-${n.kind}`, "data-id": n.id }, ng);
    el("title", {}, a).textContent = n.title;
    if (n.kind === "theme") {
      shape(a, CIRC(n.x, n.y, radius(n), 16), {
        fill: "#E8EEFC",
        hatch: "hB",
        stroke: C.blue,
        sw: 3,
        amp: 1.6,
      });
      halo(
        NUM(a, n.x, n.y + 9, n.label.toUpperCase(), n.label.length > 10 ? 19 : 26, C.blue, {
          "text-anchor": "middle",
          "letter-spacing": ".05em",
        }),
        "#fff",
        5,
      );
    } else if (n.kind === "story") {
      const ls = lines(n.label);
      const h = ls.length > 1 ? 52 : 38;
      const w = Math.max(130, Math.max(...ls.map((l) => l.length)) * 7.6 + 28);
      shape(a, RECT(n.x - w / 2, n.y - h / 2, w, h), {
        fill: "#fff",
        hatch: "hK",
        stroke: C.ink,
        sw: 2,
        amp: 1,
        step: 26,
      });
      ls.forEach((l, i) => {
        halo(
          txt(a, n.x, n.y + 5 + (i - (ls.length - 1) / 2) * 16, l, {
            "text-anchor": "middle",
            "font-size": 13.5,
            "font-weight": 700,
            fill: "#0F1B3D",
          }),
          "#fff",
          4,
        );
      });
    } else if (n.kind === "q") {
      const c = n.color ?? C.grey;
      shape(a, CIRC(n.x, n.y, radius(n), 12), { fill: "#fff", stroke: c, sw: 2.4, amp: 0.6 });
      NUM(a, n.x, n.y + 7, n.value ?? "", n.value === "✓" ? 22 : 17, c, { "text-anchor": "middle" });
      halo(
        txt(a, n.x, n.y + radius(n) + 16, n.label, { "text-anchor": "middle", "font-size": 12.5 }),
        "#fff",
        4,
      );
    } else if (n.kind === "claimant") {
      const w = Math.max(96, n.label.length * 7.2 + 26);
      const h = 34;
      shape(
        a,
        [
          [n.x - w / 2, n.y - h / 2],
          [n.x + w / 2, n.y - h / 2],
          [n.x + w / 2, n.y + h / 2],
          [n.x - w / 2 + 22, n.y + h / 2],
          [n.x - w / 2 + 10, n.y + h / 2 + 11],
          [n.x - w / 2 + 12, n.y + h / 2],
          [n.x - w / 2, n.y + h / 2],
        ],
        { fill: "#FFF3F1", hatch: "hW", stroke: "#B3392F", sw: 1.9, amp: 0.7, step: 22 },
      );
      halo(
        txt(a, n.x, n.y + 5, n.label, {
          "text-anchor": "middle",
          "font-size": 12.5,
          "font-weight": 700,
          fill: "#7B1F18",
        }),
        "#FFF3F1",
        3,
      );
    } else {
      const w = n.label.length * 7.6 + 30;
      shape(
        a,
        [
          [n.x - w / 2, n.y],
          [n.x - w / 2 + 14, n.y - 18],
          [n.x + w / 2 - 14, n.y - 18],
          [n.x + w / 2, n.y],
          [n.x + w / 2 - 14, n.y + 18],
          [n.x - w / 2 + 14, n.y + 18],
        ],
        { fill: "#FFF6E8", stroke: C.gold, sw: 1.8, dash: "6 4", amp: 0.7 },
      );
      halo(
        txt(a, n.x, n.y + 5, n.label, {
          "text-anchor": "middle",
          "font-size": 13,
          "font-weight": 600,
          fill: "#7A4A00",
        }),
        "#FFF6E8",
        3,
      );
    }
  }
  return s;
}

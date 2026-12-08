/**
 * The causal diagram ("What else could have done this?"): boxes for causes, arrows for
 * "this can push that", built step by step. Port of buildDiagram / playDiagram from tracker.js.
 */
import { C, CAP, drawAll, el, halo, type Pt, pop, RECT, rp, shape, txt } from "./core";

export type DNode = {
  id: string;
  type: "outcome" | "tested" | "package" | "tied" | "bg" | "worry" | "prop";
  x: number;
  y: number;
  w: number;
  h: number;
  l: string[];
  sub?: string;
};
export type DEdge = { id: string; f: string; t: string; type: "tested" | "tied" | "other" | "prop" };
export type DStep = { show?: string[]; dim?: string[]; glow?: string; cap: string };
export type Diagram = {
  h: number;
  tray?: { x: number; y: number; w: number; h: number; cap: string };
  nodes: DNode[];
  edges: DEdge[];
  steps: DStep[];
};

type NStyle = { fill: string; hatch?: string; stroke: string; text: string; dash?: string; italic?: boolean };
const NSTYLE: Record<DNode["type"], NStyle> = {
  outcome: { fill: "#12A150", hatch: "hInk", stroke: "#0B6B35", text: "#fff" },
  tested: { fill: "#1F4FD8", hatch: "hInk", stroke: "#14348F", text: "#fff" },
  package: { fill: "#FFF0D6", hatch: "hCard", stroke: "#C07A10", text: "#7A4A00" },
  tied: { fill: "#FFF0D6", hatch: "hCard", stroke: "#C07A10", text: "#7A4A00" },
  bg: { fill: "#FFFFFF", stroke: "#8A94A6", text: "#2C3348" },
  worry: { fill: "#FFF6E8", stroke: "#C07A10", text: "#7A4A00", dash: "6 5" },
  prop: { fill: "#fff", stroke: C.grey, text: "#2C3348", dash: "7 6", italic: true },
};
/** Arrow styles. Exported for the legend under the diagram. */
export const ESTYLE: Record<DEdge["type"], { c: string; w: number; d?: string }> = {
  tested: { c: "#1F4FD8", w: 4.5 },
  tied: { c: "#C07A10", w: 2.6, d: "9 7" },
  other: { c: "#5B6478", w: 2 },
  prop: { c: C.grey, w: 1.8, d: "6 6" },
};

function clipToRect(cx: number, cy: number, tx: number, ty: number, n: DNode): Pt {
  const dx = tx - cx;
  const dy = ty - cy;
  const hw = n.w / 2 + 8;
  const hh = n.h / 2 + 8;
  const s = Math.min(hw / Math.abs(dx || 1e-6), hh / Math.abs(dy || 1e-6));
  return [cx + dx * s, cy + dy * s];
}
function arrowPts(x1: number, y1: number, x2: number, y2: number): Pt[] {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const L = 14;
  return [
    [x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)],
    [x2, y2],
    [x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)],
  ];
}

function drawNode(p: Element, n: DNode): SVGElement {
  const st = NSTYLE[n.type];
  const g = el("g", { class: "dn", "data-id": n.id }, p);
  shape(g, RECT(n.x - n.w / 2, n.y - n.h / 2, n.w, n.h), {
    fill: st.fill,
    hatch: st.hatch ?? null,
    stroke: st.stroke,
    sw: 2.2,
    dash: st.dash ?? null,
    amp: 1.4,
    step: 30,
  });
  const lh = 20;
  const y0 = n.y - ((n.l.length - 1) * lh) / 2 + 6;
  n.l.forEach((t, i) => {
    txt(g, n.x, y0 + i * lh, t, {
      "text-anchor": "middle",
      "font-size": 16,
      "font-weight": st.italic ? 500 : 650,
      "font-style": st.italic ? "italic" : "normal",
      fill: st.text,
    });
  });
  if (n.sub) CAP(g, n.x, n.y + n.h / 2 + 17, n.sub, { "text-anchor": "middle", "font-size": 11.5 });
  return g;
}

function drawEdge(p: Element, a: DNode, b: DNode, e: DEdge, testedLabel: string): SVGElement {
  const st = ESTYLE[e.type];
  const [x1, y1] = clipToRect(a.x, a.y, b.x, b.y, a);
  const [x2, y2] = clipToRect(b.x, b.y, a.x, a.y, b);
  const g = el("g", { class: "de", "data-id": e.id }, p);
  const mx = (x1 + x2) / 2 + (y2 - y1) * 0.04;
  const my = (y1 + y2) / 2 - (x2 - x1) * 0.04;
  const line = rp(
    g,
    [
      [x1, y1],
      [mx, my],
      [x2, y2],
    ],
    { amp: 1, step: 40, pin: true },
    { stroke: st.c, "stroke-width": st.w },
  );
  if (st.d) line.setAttribute("stroke-dasharray", st.d);
  else line.setAttribute("class", "dr");
  rp(
    g,
    arrowPts(mx, my, x2, y2),
    { amp: 0.5, step: 40 },
    { stroke: st.c, "stroke-width": Math.max(2.2, st.w * 0.8) },
  );
  if (e.type === "tested")
    halo(
      txt(g, mx + 10, my - 14, testedLabel, {
        "font-size": 13.5,
        "font-style": "italic",
        "font-weight": 600,
        fill: "#1F4FD8",
      }),
    );
  return g;
}

export type DiagramHandle = {
  svg: SVGElement;
  /** Shows step i (0-based): reveals its items, dims and highlights as the step says. */
  step: (i: number, animate?: boolean) => void;
  /** Hides everything, ready to build again. */
  reset: () => void;
};

export function drawDiagram(host: Element, D: Diagram, testedLabel: string): DiagramHandle {
  const s = el("svg", { viewBox: `0 0 1000 ${D.h}`, class: "dd diagram", "aria-hidden": "true" }, host);
  el("defs", {}, s);
  const gT = el("g", {}, s);
  const gE = el("g", {}, s);
  const gN = el("g", {}, s);
  const map = new Map(D.nodes.map((n) => [n.id, n]));
  const items = new Map<string, SVGElement>();
  if (D.tray) {
    const t = D.tray;
    const g = el("g", { class: "dn", "data-id": "tray" }, gT);
    shape(g, RECT(t.x - t.w / 2, t.y - 20, t.w, t.h + 20), {
      fill: "#F5F7FB",
      hatch: "hK2",
      stroke: C.grey3,
      sw: 1.6,
      dash: "5 6",
    });
    let a = "";
    let b = "";
    for (const w of t.cap.split(" ")) {
      if (`${a} ${w}`.length <= 44 && !b) a = `${a} ${w}`.trim();
      else b = `${b} ${w}`.trim();
    }
    CAP(g, t.x - t.w / 2 + 12, t.y - 4, a, { "font-size": 11.5 });
    if (b) CAP(g, t.x - t.w / 2 + 12, t.y + 10, b, { "font-size": 11.5 });
    items.set("tray", g);
  }
  for (const n of D.nodes) items.set(n.id, drawNode(gN, n));
  for (const e of D.edges) {
    const a = map.get(e.f);
    const b = map.get(e.t);
    if (a && b) items.set(e.id, drawEdge(gE, a, b, e, testedLabel));
  }
  const all = [...items.values()];
  const reset = () => {
    for (const g of all) g.classList.add("hidden");
    for (const g of all) g.classList.remove("dim", "glow");
  };
  const step = (i: number, animate = true) => {
    const st = D.steps[i];
    if (!st) return;
    for (const id of st.show ?? []) {
      const g = items.get(id);
      if (!g) continue;
      g.classList.remove("hidden");
      if (!animate) continue;
      if (g.classList.contains("de")) drawAll(g, 700);
      else pop(g, 0, 420);
    }
    for (const id of st.dim ?? []) items.get(id)?.classList.add("dim");
    for (const g of all) g.classList.remove("glow");
    if (st.glow) items.get(st.glow)?.classList.add("glow");
  };
  return { svg: s, step, reset };
}

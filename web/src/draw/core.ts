/**
 * Hand-inked drawing toolkit, ported from the prototype's doodle.js.
 *
 * Every element goes through `el()`, which uses whatever document `useDocument()` was given:
 * linkedom while the site is built (so pages ship a finished drawing), the real page in the
 * browser (where the same code runs again to animate it). Shapes are seeded, so both runs draw
 * the same wobble as long as `beginFigure()` resets the seed first.
 */

export type Pt = [number, number];
export type Attrs = Record<string, string | number | undefined>;
type Node = Element;

export const NS = "http://www.w3.org/2000/svg";

let doc: Document | null = typeof document === "undefined" ? null : document;
export function useDocument(d: Document): void {
  doc = d;
}
const isBrowser = typeof window !== "undefined" && doc === window.document;

export function el(tag: string, attrs: Attrs = {}, parent?: Node | null): SVGElement {
  if (!doc) throw new Error("draw: no document (call useDocument first)");
  const e = doc.createElementNS(NS, tag) as SVGElement;
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined) e.setAttribute(k, String(v));
  parent?.appendChild(e);
  return e;
}

/** Site palette. Text greys and greens are the darker, AA-contrast versions from tokens.css. */
export const C = {
  ink: "#1B2333",
  grey: "#5f677d",
  grey2: "#AEB5C6",
  grey3: "#D9DDE6",
  soft: "#F3F5F9",
  blue: "#1F4FD8",
  band: "rgba(31,79,216,.10)",
  warm: "#E0362C",
  joy: "#0a7a3c",
  joyFill: "#12A150",
  crowd: "#E0662B",
  gold: "#C07A10",
  no: "#C2410C",
  card: "#E4CFA8",
  coin: "#E6C66E",
} as const;

/** Numbers and labels use the site's sans; condensed caps came from the prototype's display face. */
export const FN = "'Source Sans 3 Variable', 'Source Sans 3', system-ui, sans-serif";
export const FB = FN;

/* ---------- seeded randomness ---------- */
export function rng(seed: number): () => number {
  let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
let seedCounter = 1;

/** Call at the start of each figure, on the server and in the browser, so both draw the same lines. */
export function beginFigure(seed = 1): void {
  seedCounter = seed;
  if (!isBrowser) boilList.length = 0;
}

/* ---------- wobbly paths ---------- */
function densify(pts: Pt[], closed: boolean, step: number): Pt[] {
  const out: Pt[] = [];
  const n = pts.length;
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const a = pts[i] as Pt;
    const b = pts[(i + 1) % n] as Pt;
    const k = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let j = 0; j < k; j++) out.push([a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k]);
  }
  if (!closed) out.push(pts[n - 1] as Pt);
  return out;
}

const f1 = (v: number) => v.toFixed(1);

/** Catmull-Rom spline through the points, as cubic Béziers. */
function crPath(p: Pt[], closed: boolean): string {
  const n = p.length;
  if (n < 2) return "";
  const g = (i: number): Pt => (closed ? (p[(i + n) % n] as Pt) : (p[Math.max(0, Math.min(n - 1, i))] as Pt));
  const first = p[0] as Pt;
  let d = `M${f1(first[0])},${f1(first[1])}`;
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = g(i - 1);
    const p1 = g(i);
    const p2 = g(i + 1);
    const p3 = g(i + 2);
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f1(c1[0])},${f1(c1[1])} ${f1(c2[0])},${f1(c2[1])} ${f1(p2[0])},${f1(p2[1])}`;
  }
  return d + (closed ? "Z" : "");
}

export type RoughOpts = {
  closed?: boolean;
  amp?: number;
  step?: number;
  seed?: number;
  /** Points are already dense (chart lines): skip resampling. */
  dense?: boolean;
  smooth?: boolean;
  /** Keep the end points still (arrows must touch their boxes). */
  pin?: boolean;
  boil?: boolean;
};

/** Three "boil" variants of a hand-drawn path through the points; the browser cycles them. */
export function rough(pts: Pt[], o: RoughOpts = {}): string[] {
  const closed = !!o.closed;
  const amp = o.amp ?? 1.3;
  const step = o.step ?? 26;
  const seed = o.seed ?? seedCounter++;
  const base = o.dense ? pts : densify(pts, closed, step);
  const out: string[] = [];
  for (let v = 0; v < 3; v++) {
    const r = rng(seed * 131 + v * 977);
    const q = base.map(([x, y], i): Pt => {
      const keep = o.pin && (i === 0 || i === base.length - 1);
      return keep ? [x, y] : [x + (r() - 0.5) * 2 * amp, y + (r() - 0.5) * 2 * amp];
    });
    out.push(
      o.dense && !o.smooth
        ? `M${q.map((p) => `${f1(p[0])},${f1(p[1])}`).join("L")}${closed ? "Z" : ""}`
        : crPath(q, closed),
    );
  }
  return out;
}

/* ---------- line boil (browser only) ---------- */
const boilList: [Element, string[]][] = [];
let boilTimer: ReturnType<typeof setInterval> | null = null;
function boil(p: Element, ds: string[]): void {
  boilList.push([p, ds]);
}
/** Starts the slow redraw that makes ink lines shimmer. Not started for reduced motion. */
export function startBoil(): void {
  if (boilTimer || !isBrowser || reducedMotion()) return;
  let i = 0;
  boilTimer = setInterval(() => {
    i = (i + 1) % 3;
    for (let k = boilList.length - 1; k >= 0; k--) {
      const [p, ds] = boilList[k] as [Element, string[]];
      if (!p.isConnected) boilList.splice(k, 1);
      else p.setAttribute("d", ds[i] as string);
    }
  }, 170);
}
export function reducedMotion(): boolean {
  return isBrowser && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* ---------- primitives ---------- */
export function rp(parent: Node, pts: Pt[], o: RoughOpts = {}, attrs: Attrs = {}): SVGElement {
  const ds = rough(pts, o);
  const p = el(
    "path",
    {
      d: ds[0],
      fill: "none",
      stroke: C.ink,
      "stroke-width": 2.2,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      ...attrs,
    },
    parent,
  );
  if (o.boil !== false) boil(p, ds);
  return p;
}

export const RECT = (x: number, y: number, w: number, h: number): Pt[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];
export const CIRC = (cx: number, cy: number, r: number, n = 12, a0 = 0, a1 = 360): Pt[] => {
  const out: Pt[] = [];
  const full = a1 - a0 >= 360;
  const m = full ? n : n + 1;
  for (let i = 0; i < m; i++) {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return out;
};

export type ShapeOpts = {
  fill?: string | null;
  hatch?: string | null;
  stroke?: string | null;
  sw?: number;
  closed?: boolean;
  amp?: number;
  step?: number;
  dash?: string | null;
  op?: number;
};

/** Filled shape: tint, hatching and a rough outline (class "ol", which draw-in animates). */
export function shape(parent: Node, pts: Pt[], o: ShapeOpts = {}): SVGElement {
  const {
    fill = null,
    hatch = null,
    stroke = C.ink,
    sw = 2.2,
    closed = true,
    amp = 1.2,
    step = 22,
    dash = null,
  } = o;
  const g = el("g", {}, parent);
  const ds = rough(pts, { closed, amp, step });
  if (fill) boil(el("path", { d: ds[0], fill, stroke: "none", opacity: o.op ?? 1 }, g), ds);
  if (hatch) boil(el("path", { d: ds[0], fill: `url(#${hatch})`, stroke: "none" }, g), ds);
  if (stroke) {
    const p = el(
      "path",
      {
        d: ds[0],
        fill: "none",
        stroke,
        "stroke-width": sw,
        "stroke-linejoin": "round",
        "stroke-linecap": "round",
        "stroke-dasharray": dash ?? undefined,
        class: "ol",
      },
      g,
    );
    boil(p, ds);
  }
  return g;
}

export function txt(parent: Node, x: number, y: number, s: string, a: Attrs = {}): SVGElement {
  const t = el("text", { x, y, "font-family": FB, "font-size": 14, fill: C.ink, ...a }, parent);
  t.textContent = s;
  return t;
}
export const NUM = (
  parent: Node,
  x: number,
  y: number,
  s: string,
  size: number,
  fill: string,
  a: Attrs = {},
) => txt(parent, x, y, s, { "font-family": FN, "font-weight": 650, "font-size": size, fill, ...a });
export const CAP = (parent: Node, x: number, y: number, s: string, a: Attrs = {}) =>
  txt(parent, x, y, s.toUpperCase(), {
    "font-family": FN,
    "font-weight": 600,
    "font-size": 12,
    fill: C.grey,
    "letter-spacing": "0.06em",
    ...a,
  });

/** White outline behind text so it stays readable over lines. */
export function halo<T extends Element>(t: T, c = "#fff", w = 5): T {
  t.setAttribute("paint-order", "stroke");
  t.setAttribute("stroke", c);
  t.setAttribute("stroke-width", String(w));
  t.setAttribute("stroke-linejoin", "round");
  return t;
}

export function svgBox(host: Node, W: number, H: number, cls = ""): SVGElement {
  return el(
    "svg",
    {
      viewBox: `0 0 ${W} ${H}`,
      class: `dd ${cls}`.trim(),
      preserveAspectRatio: "xMidYMid meet",
      "aria-hidden": "true",
    },
    host,
  );
}

/** Hatch patterns, defined once per page (Base layout) and referenced as url(#id). */
export function defsMarkup(): string {
  const h = (id: string, c: string, w = 1.2, gap = 6, ang = 45, op = 1) =>
    `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(${ang})"><line x1="${gap / 2}" y1="0" x2="${gap / 2}" y2="${gap}" stroke="${c}" stroke-width="${w}" opacity="${op}"/></pattern>`;
  return [
    h("hB", C.blue, 1.1, 6, 45, 0.4),
    h("hBl", C.blue, 1, 7, 45, 0.28),
    h("hJ", C.joyFill, 1.3, 6, 45, 0.6),
    h("hW", C.warm, 1.3, 6, 45, 0.65),
    h("hO", C.crowd, 1.4, 6, 45, 0.7),
    h("hK", C.grey2, 1, 6, 45, 0.8),
    h("hK2", C.grey2, 1, 8, -45, 0.55),
    h("hInk", C.ink, 1, 5, 45, 0.22),
    h("hCard", C.gold, 1, 7, 45, 0.35),
    h("hWhite", "#fff", 1.2, 6, 45, 0.35),
    h("hZoneG", C.joyFill, 1, 9, 45, 0.16),
    h("hZoneP", "#D9541C", 1, 9, 45, 0.14),
    h("hMoney", "#6E8E62", 1, 6, 45, 0.45),
  ].join("");
}

/* ---------- motion ---------- */
/** While the page is built, motion jumps to its last frame, so the drawing ships finished. */
let instantMode = !isBrowser;
export const instant = () => instantMode;
export function setInstant(v: boolean): void {
  instantMode = v;
}
export const sleep = (ms: number) =>
  instantMode ? Promise.resolve() : new Promise<void>((r) => setTimeout(r, ms));
export const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
export const easeOut = (t: number) => 1 - (1 - t) ** 3;
export function tween(ms: number, fn: (t: number) => void, e: (t: number) => number = ease): Promise<void> {
  if (instantMode) {
    fn(e(1));
    return Promise.resolve();
  }
  return new Promise((res) => {
    const t0 = performance.now();
    const f = (now: number) => {
      const t = Math.min(1, (now - t0) / ms);
      fn(e(t));
      if (t < 1) requestAnimationFrame(f);
      else res();
    };
    requestAnimationFrame(f);
  });
}

type Animatable = Element & { style: CSSStyleDeclaration };
const css = (e: Element) => e as Animatable;

export function drawOn(p: Element, dur = 900, delay = 0): Promise<void> {
  if (instantMode) return Promise.resolve();
  p.setAttribute("pathLength", "1");
  const s = css(p).style;
  s.strokeDasharray = "1 1";
  s.strokeDashoffset = "1";
  return p
    .animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
      duration: dur,
      delay,
      easing: "cubic-bezier(.45,.05,.3,1)",
      fill: "both",
    })
    .finished.then(() => {
      s.strokeDasharray = "";
      s.strokeDashoffset = "";
    });
}
export function drawAll(g: Element, dur = 900, delay = 0, stag = 0): Promise<unknown> {
  return Promise.all([...g.querySelectorAll(".ol, .dr")].map((p, i) => drawOn(p, dur, delay + i * stag)));
}
export function pop(e: Element, delay = 0, dur = 460): Promise<unknown> {
  if (instantMode) return Promise.resolve(e.setAttribute("opacity", "1"));
  const s = css(e).style;
  s.transformBox = "fill-box";
  s.transformOrigin = "center";
  e.setAttribute("opacity", "1");
  return e.animate(
    [
      { transform: "scale(0)", opacity: 0 },
      { transform: "scale(1.14)", opacity: 1, offset: 0.68 },
      { transform: "scale(1)", opacity: 1 },
    ],
    { duration: dur, delay, easing: "ease-out", fill: "backwards" },
  ).finished;
}
export function fadeIn(e: Element, delay = 0, dur = 500): Promise<unknown> {
  e.setAttribute("opacity", "1");
  if (instantMode) return Promise.resolve();
  return e.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration: dur,
    delay,
    easing: "ease-out",
    fill: "backwards",
  }).finished;
}
export function stampIn(e: Element, delay = 0): Promise<unknown> {
  if (instantMode) {
    e.setAttribute("opacity", "1");
    e.setAttribute("style", "transform-box:fill-box;transform-origin:center;transform:rotate(-4deg)");
    return Promise.resolve();
  }
  const s = css(e).style;
  s.transformBox = "fill-box";
  s.transformOrigin = "center";
  e.setAttribute("opacity", "1");
  return e.animate(
    [
      { transform: "scale(1.6) rotate(-4deg)", opacity: 0 },
      { transform: "scale(.96) rotate(-4deg)", opacity: 1, offset: 0.7 },
      { transform: "scale(1) rotate(-4deg)", opacity: 1 },
    ],
    { duration: 520, delay, easing: "ease-out", fill: "both" },
  ).finished;
}

let clipN = 0;
export type Sweep = {
  url: string;
  set: (t: number) => void;
  go: (dur?: number, delay?: number) => Promise<void>;
};
/** A clip rectangle that reveals what it clips from left to right (or bottom up). */
export function sweepClip(
  svg: Element,
  x: number,
  y: number,
  w: number,
  h: number,
  dir: "x" | "up" = "x",
  start = 0,
): Sweep {
  const defs = svg.querySelector("defs") ?? el("defs", {}, svg);
  const id = `${isBrowser ? "c" : "s"}w${clipN++}`;
  const cp = el("clipPath", { id }, defs);
  const r = el("rect", { x, y, width: w, height: h }, cp);
  const set = (t: number) => {
    if (dir === "x") r.setAttribute("width", String(w * t));
    else {
      r.setAttribute("y", String(y + h * (1 - t)));
      r.setAttribute("height", String(h * t));
    }
  };
  set(start);
  return { url: `url(#${id})`, set, go: (dur = 900, delay = 0) => sleep(delay).then(() => tween(dur, set)) };
}
export function countUp(t: Element, to: number, dur = 900, fmt = (v: number) => String(Math.round(v))) {
  return tween(dur, (k) => (t.textContent = fmt(to * k)), easeOut);
}

/** Runs fn once when the node is at least `th` visible. */
export function onSeen(node: Element, fn: () => void, th = 0.35): void {
  if (instantMode) {
    fn();
    return;
  }
  const io = new IntersectionObserver(
    (es) => {
      for (const e of es)
        if (e.isIntersecting) {
          io.disconnect();
          fn();
          return;
        }
    },
    { threshold: th },
  );
  io.observe(node);
}

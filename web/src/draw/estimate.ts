/**
 * The estimate chart on question pages: our estimate over time, with the uncertainty band,
 * the 90% / 10% calling zones, one dot per piece of evidence and the dates still to come.
 * Port of buildChart / playChart from the prototype's tracker.js.
 * The prototype's orange "crowd" line and dotted "example future" were made-up data, so they are gone.
 */
import {
  C,
  CAP,
  CIRC,
  el,
  fadeIn,
  halo,
  NUM,
  type Pt,
  pop,
  RECT,
  rp,
  type Sweep,
  shape,
  sleep,
  stampIn,
  sweepClip,
  tween,
  txt,
} from "./core";

export type TrackerEvent = { x: number; when: string; est: number; band?: number; why: string };
export type Tracker = {
  today: number;
  ticks: { x: number; l: string; bracket?: [number, number] }[];
  events: TrackerEvent[];
  future?: { x?: number; when: string; what: string; sure?: string }[];
  annotations?: { i: number; t: string; a: "start" | "end"; y: number }[];
  monthly?: { xs: number[]; what?: string };
  call?: { x: number; text: string };
  yearFrom?: number;
  yearTo?: number;
};
export type ChartLabels = {
  yes: string;
  no: string;
  dontKnow: string;
  today: string;
  ourEstimate: string;
  called: string;
  monthly: string;
};
export type ChartData = { tracker: Tracker; replay: boolean; labels: ChartLabels };

/* ---------- curves ---------- */
/** Monotone cubic interpolation: the line never overshoots between two pieces of evidence. */
function mono(pts: Pt[]): (x: number) => number {
  const n = pts.length;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  if (n === 1) return () => ys[0] as number;
  const dx: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = (xs[i + 1] as number) - (xs[i] as number);
    m[i] = ((ys[i + 1] as number) - (ys[i] as number)) / (dx[i] as number);
  }
  const t: number[] = [m[0] as number];
  for (let i = 1; i < n - 1; i++) {
    const a = m[i - 1] as number;
    const b = m[i] as number;
    if (a * b <= 0) t[i] = 0;
    else {
      const w1 = 2 * (dx[i] as number) + (dx[i - 1] as number);
      const w2 = (dx[i] as number) + 2 * (dx[i - 1] as number);
      t[i] = (w1 + w2) / (w1 / a + w2 / b);
    }
  }
  t[n - 1] = m[n - 2] as number;
  return (x) => {
    if (x <= (xs[0] as number)) return ys[0] as number;
    if (x >= (xs[n - 1] as number)) return ys[n - 1] as number;
    let i = 0;
    while (x > (xs[i + 1] as number)) i++;
    const h = dx[i] as number;
    const s = (x - (xs[i] as number)) / h;
    const s2 = s * s;
    const s3 = s2 * s;
    return (
      (2 * s3 - 3 * s2 + 1) * (ys[i] as number) +
      (s3 - 2 * s2 + s) * h * (t[i] as number) +
      (-2 * s3 + 3 * s2) * (ys[i + 1] as number) +
      (s3 - s2) * h * (t[i + 1] as number)
    );
  };
}
/** The estimate holds flat until just before each new piece of evidence, then moves. */
function knots(ev: TrackerEvent[]): [number, number, number][] {
  const k: [number, number, number][] = [];
  ev.forEach((e, i) => {
    const prev = ev[i - 1];
    if (prev) k.push([e.x - Math.min(0.018, (e.x - prev.x) * 0.5), prev.est, prev.band ?? 0]);
    k.push([e.x, e.est, e.band ?? 0]);
  });
  return k;
}
function bandPaths(
  f: (x: number) => number,
  fb: (x: number) => number,
  a: number,
  b: number,
  X: (x: number) => number,
  Y: (v: number) => number,
  N = 90,
) {
  const up: Pt[] = [];
  const lo: Pt[] = [];
  const ln: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const x = a + ((b - a) * i) / N;
    const v = f(x);
    const w = fb(x);
    up.push([X(x), Y(Math.min(100, v + w))]);
    lo.push([X(x), Y(Math.max(0, v - w))]);
    ln.push([X(x), Y(v)]);
  }
  return { up, lo, ln };
}
const poly = (pts: Pt[]) => `M${pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("L")}Z`;

export const CHART_W = 1200;
export const CHART_H = 520;

export type ChartHandle = { svg: SVGElement; play: () => Promise<void> };

/**
 * Draws the chart into `host`. With `animate` false (the built page, or reduced motion) everything
 * is in its final place. With `animate` true, `play()` sweeps the line in from the left.
 */
export function drawEstimate(host: Element, data: ChartData, animate: boolean): ChartHandle {
  const { tracker: q, replay, labels: L } = data;
  const W = CHART_W;
  const H = CHART_H;
  const ml = 48;
  const mr = replay ? 200 : 60;
  const mt = 34;
  const mb = 78;
  const pw = W - ml - mr;
  const ph = H - mt - mb;
  const X = (x: number) => ml + x * pw;
  const Y = (v: number) => mt + (1 - v / 100) * ph;
  const s = el("svg", { viewBox: `0 0 ${W} ${H}`, class: "dd hero", "aria-hidden": "true" }, host);
  el("defs", {}, s);
  const cl: Sweep = sweepClip(s, 0, 0, W, H, "x", animate ? 0 : 1);

  // calling zones
  el("rect", { x: ml, y: Y(100), width: pw, height: Y(90) - Y(100), fill: "rgba(18,161,80,.09)" }, s);
  el("rect", { x: ml, y: Y(100), width: pw, height: Y(90) - Y(100), fill: "url(#hZoneG)" }, s);
  el("rect", { x: ml, y: Y(10), width: pw, height: Y(0) - Y(10), fill: "rgba(226,110,60,.08)" }, s);
  el("rect", { x: ml, y: Y(10), width: pw, height: Y(0) - Y(10), fill: "url(#hZoneP)" }, s);
  CAP(s, ml + 8, Y(90) + 17, L.yes, { fill: C.joy });
  CAP(s, ml + 8, Y(10) - 7, L.no, { fill: C.no });
  for (const v of [0, 50, 100]) CAP(s, ml - 10, Y(v) + 4, `${v}%`, { "text-anchor": "end" });
  rp(
    s,
    [
      [ml, Y(50)],
      [ml + pw, Y(50)],
    ],
    { amp: 0.6, step: 40 },
    { stroke: C.grey2, "stroke-width": 1.3, "stroke-dasharray": "4 6" },
  );
  CAP(s, ml + pw - 4, Y(50) - 8, L.dontKnow, { "text-anchor": "end" });
  rp(
    s,
    [
      [ml, H - mb],
      [ml + pw, H - mb],
    ],
    { amp: 0.8, step: 40 },
    { stroke: C.ink, "stroke-width": 2 },
  );
  for (const t of q.ticks) {
    if (t.bracket) {
      const a = X(t.bracket[0]);
      const b = X(t.bracket[1]);
      rp(
        s,
        [
          [a, H - mb + 14],
          [a, H - mb + 20],
          [b, H - mb + 20],
          [b, H - mb + 14],
        ],
        { amp: 0.4, step: 30 },
        { stroke: C.grey2, "stroke-width": 1.4 },
      );
      txt(s, (a + b) / 2, H - mb + 40, t.l, { "text-anchor": "middle", "font-size": 13, fill: C.grey });
    } else {
      rp(
        s,
        [
          [X(t.x), H - mb],
          [X(t.x), H - mb + 7],
        ],
        { amp: 0.3 },
        { "stroke-width": 1.6 },
      );
      CAP(s, X(t.x), H - mb + 24, t.l, { "text-anchor": t.x === 0 ? "start" : "middle", fill: C.ink });
    }
  }
  if (!replay) {
    const tx = X(q.today);
    rp(
      s,
      [
        [tx, mt - 8],
        [tx, H - mb],
      ],
      { amp: 0.6, step: 30 },
      { stroke: C.ink, "stroke-width": 1.4 },
    );
    CAP(s, tx + 6, mt - 12, L.today, { fill: C.ink });
  }
  const yearFrom = q.yearFrom ?? 0;
  const yearTo = q.yearTo ?? yearFrom;
  const yrT = replay
    ? NUM(s, ml + pw * 0.3, Y(13), String(animate ? yearFrom : Math.floor(yearTo)), 104, "#EEF1F6", {
        "text-anchor": "middle",
        "font-weight": 700,
      })
    : null;
  if (yrT) s.insertBefore(yrT, s.children[1] ?? null);

  // the estimate and its band
  const k = knots(q.events);
  const f = mono(k.map((p) => [p[0], p[1]]));
  const fb = mono(k.map((p) => [p[0], p[2]]));
  const last = q.events[q.events.length - 1] as TrackerEvent;
  const xEnd = last.x + (replay ? 0.003 : 0);
  const { up, lo, ln } = bandPaths(f, fb, 0, xEnd, X, Y, 160);
  const gN = el("g", { "clip-path": cl.url }, s);
  const bp = [...up, ...[...lo].reverse()];
  el("path", { d: poly(bp), fill: C.band }, gN);
  el("path", { d: poly(bp), fill: "url(#hB)" }, gN);
  rp(gN, up, { dense: true, smooth: true, amp: 0.6 }, { stroke: C.blue, "stroke-width": 1, opacity: 0.45 });
  rp(gN, lo, { dense: true, smooth: true, amp: 0.6 }, { stroke: C.blue, "stroke-width": 1, opacity: 0.45 });
  rp(gN, ln, { dense: true, smooth: true, amp: 0.8 }, { stroke: C.blue, "stroke-width": 4.2 });

  const hidden = animate ? 0 : 1;
  // what's still to come: hollow dots
  const futG = el("g", { opacity: hidden }, s);
  if (q.monthly && q.monthly.xs.length > 0) {
    for (const x of q.monthly.xs)
      shape(futG, CIRC(X(x), H - mb - 8, 2.8, 6), { fill: "#fff", stroke: C.grey, sw: 1.2, amp: 0.25 });
    txt(futG, X(q.monthly.xs[0] as number) - 2, H - mb - 20, L.monthly, { "font-size": 12.5, fill: C.grey });
  }
  const future = (q.future ?? []).filter((fu): fu is typeof fu & { x: number } => typeof fu.x === "number");
  future.forEach((fu, i) => {
    const g = el("g", { class: "fut" }, futG);
    const cy = Y(83);
    rp(
      g,
      [
        [X(fu.x), cy + 9],
        [X(fu.x), H - mb],
      ],
      { amp: 0.4 },
      { stroke: C.grey2, "stroke-width": 1.2, "stroke-dasharray": "2 5" },
    );
    shape(g, CIRC(X(fu.x), cy, 7, 9), { fill: "#fff", sw: 2, amp: 0.5 });
    CAP(g, X(fu.x), cy + (i % 2 ? 28 : -15), fu.when.replace(/, \d{4}$/, ""), {
      "text-anchor": i === 0 && future.length > 1 ? "end" : "middle",
      fill: C.ink,
    });
  });

  // annotations and evidence dots
  const annG = el("g", {}, s);
  const evG = el("g", {}, s);
  const anns = (q.annotations ?? []).flatMap((a) => {
    const e = q.events[a.i];
    if (!e) return [];
    const cx = X(e.x);
    const cy = Y(e.est);
    const ty = Y(a.y);
    const below = ty > cy;
    const g = el("g", { opacity: hidden }, annG);
    const y1 = below ? cy + 9 : cy - 9;
    const y2 = below ? ty - 15 : ty + 5;
    rp(
      g,
      [
        [cx, y1],
        [cx + (a.a === "end" ? -4 : 4), (y1 + y2) / 2],
        [cx, y2],
      ],
      { amp: 0.4, step: 20 },
      { stroke: C.ink, "stroke-width": 1.3 },
    );
    halo(
      txt(g, cx + (a.a === "end" ? -6 : 6), ty, a.t, {
        "text-anchor": a.a,
        "font-size": 14,
        "font-weight": 500,
      }),
    );
    return [{ i: a.i, g }];
  });
  const dots = q.events.map((e, i) => {
    const g = el("g", { class: "ev", "data-i": i, opacity: hidden }, evG);
    el("circle", { cx: X(e.x), cy: Y(e.est), r: 13, fill: "transparent" }, g);
    shape(g, CIRC(X(e.x), Y(e.est), 6.5, 9), { fill: C.blue, stroke: "#fff", sw: 2.2, amp: 0.4 });
    return { g, e, i };
  });

  // the big number rides the end of the line
  const big = halo(
    NUM(s, 0, 0, "50%", replay ? 78 : 74, C.blue, { "font-weight": 700, opacity: hidden }),
    "#fff",
    6,
  );
  const bigc = halo(
    CAP(s, 0, 0, L.ourEstimate, { fill: C.blue, "font-size": 13.5, opacity: hidden }),
    "#fff",
    4,
  );
  const placeNums = (x: number, v: number) => {
    const px = replay ? X(x) + 16 : Math.max(X(x) + 16, X(q.today) + 12);
    const yd = Y(v);
    const by = yd - 16;
    big.setAttribute("x", String(Math.min(px, W - 150)));
    big.setAttribute("y", String(by));
    bigc.setAttribute("x", String(Math.min(px, W - 150) + 4));
    bigc.setAttribute("y", String(replay ? by - 66 : yd + 22));
    big.textContent = `${Math.round(v)}%`;
  };
  placeNums(xEnd, f(xEnd));

  let stamp: SVGElement | null = null;
  if (q.call) {
    const sx = X(q.call.x) - 400;
    const sy = Y(64);
    stamp = el(
      "g",
      { opacity: hidden, transform: animate ? undefined : `rotate(-4 ${sx + 150} ${sy + 46})` },
      s,
    );
    shape(stamp, RECT(sx, sy, 300, 92), { stroke: C.joy, sw: 3.4, amp: 1.6, fill: "rgba(255,255,255,.92)" });
    NUM(stamp, sx + 150, sy + 48, L.called, 40, C.joy, {
      "text-anchor": "middle",
      "font-weight": 700,
      "letter-spacing": ".04em",
    });
    txt(stamp, sx + 150, sy + 74, q.call.text, {
      "text-anchor": "middle",
      "font-size": 14,
      "font-weight": 600,
    });
  }

  const play = async () => {
    const landed = new Set<number>();
    big.setAttribute("opacity", "1");
    bigc.setAttribute("opacity", "1");
    await tween(
      replay ? 9000 : 6500,
      (t) => {
        const x = xEnd * t;
        cl.set((X(x) + 2) / W);
        placeNums(x, f(x));
        if (yrT)
          yrT.textContent = String(
            Math.min(Math.floor(yearTo), Math.floor(yearFrom + x * (yearTo - yearFrom))),
          );
        for (const d of dots)
          if (!landed.has(d.i) && x >= d.e.x - 0.002) {
            landed.add(d.i);
            pop(d.g, 0, 380);
            const a = anns.find((a) => a.i === d.i);
            if (a) fadeIn(a.g, 120, 450);
            host.dispatchEvent(new CustomEvent("dd:landed", { detail: d.i, bubbles: true }));
          }
      },
      (t) => t,
    );
    if (stamp) {
      await sleep(250);
      stampIn(stamp);
    }
    fadeIn(futG, 0, 600);
  };
  return { svg: s, play };
}

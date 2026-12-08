/** Every drawing a page can ask for by name, on the server and in the browser. */
import * as L from "./legacy/figures.js";

/** The question fields the prototype's drawings read. */
export type LegacyQuestion = {
  id: string;
  ev: { x: number; est: number; band?: number }[];
  now?: number | undefined;
  status?: string | undefined;
  replay?: boolean | undefined;
  fact?: boolean | undefined;
  strip?: unknown;
};
export type DrawingData = {
  id?: string;
  q?: LegacyQuestion;
  word?: string;
  col?: string;
  rot?: number;
  w?: number;
  h?: number;
  labels?: Record<string, string>;
};
type Draw = (host: Element, d: DrawingData) => unknown;

export const DRAWINGS: Record<string, Draw> = {
  story: (h, d) => L.storyArt(h, d.id),
  price: (h, d) => L.buildPrice(h, d.q),
  jar: (h, d) => L.buildJar(h, d.q),
  moms: (h, d) => L.buildMoms(h, d.q),
  ghost: (h, d) => L.buildGhost(h, d.q),
  lineup: (h, d) => L.buildLineup(h, d.q),
  strip: (h, d) => L.buildStrip(h, d.q),
  dist: (h) => L.distChart(h),
  evLine: (h) => L.evLine(h),
  evProv: (h) => L.evProv(h),
  heatPumps: (h) => L.hpChart(h),
  how: (h, d) => L.buildHow(h, d.labels),
  spark: (h, d) => L.miniSpark(h, d.q, d.w, d.h),
  stamp: (h, d) => L.stampSVG(h, d.word, d.col, d.rot, d.w),
};

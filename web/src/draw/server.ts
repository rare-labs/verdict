import { parseHTML } from "linkedom";
import { beginFigure, useDocument } from "./core";

type Draw = (host: Element) => unknown;
let queue: Promise<unknown> = Promise.resolve();

/**
 * Draws a figure at build time and returns its SVG markup, so pages ship a finished drawing.
 * If `draw` returns its animation (a function), that runs too: at build time motion jumps to
 * its last frame. Figures are drawn one at a time because the toolkit keeps shared state.
 */
export function renderFigure(seed: number, draw: Draw): Promise<string> {
  const job = queue.then(async () => {
    const { document } = parseHTML('<!doctype html><html><body><div id="host"></div></body></html>');
    useDocument(document as unknown as Document);
    beginFigure(seed);
    const host = document.getElementById("host");
    if (!host) throw new Error("renderFigure: no host");
    const out = draw(host as unknown as Element);
    await (typeof out === "function" ? out() : out);
    // Let any reveal still queued as a promise settle.
    await new Promise((r) => setTimeout(r, 0));
    return host.innerHTML;
  });
  queue = job.catch(() => undefined);
  return job;
}

/** Same seed on the server and in the browser gives the same wobble. */
export function seedOf(id: string): number {
  let h = 7;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 100003;
  return h + 1;
}

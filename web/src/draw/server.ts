import { parseHTML } from "linkedom";
import { beginFigure, useDocument } from "./core";

/** Draws a figure at build time and returns its SVG markup, so pages ship a finished drawing. */
export function renderFigure(seed: number, draw: (host: Element) => void): string {
  const { document } = parseHTML('<!doctype html><html><body><div id="host"></div></body></html>');
  useDocument(document as unknown as Document);
  beginFigure(seed);
  const host = document.getElementById("host");
  if (!host) throw new Error("renderFigure: no host");
  draw(host as unknown as Element);
  return host.innerHTML;
}

/** Same seed on the server and in the browser gives the same wobble. */
export function seedOf(id: string): number {
  let h = 7;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 100003;
  return h + 1;
}

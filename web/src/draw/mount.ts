import { beginFigure, onSeen, reducedMotion, startBoil } from "./core";
import { DRAWINGS, type DrawingData } from "./registry";

/** Replays each animated drawing when it scrolls into view. Nothing moves with reduced motion. */
export function mountDrawings(): void {
  if (reducedMotion()) return;
  for (const box of document.querySelectorAll<HTMLElement>("[data-draw][data-animate]")) {
    if (box.dataset.mounted) continue;
    box.dataset.mounted = "1";
    const draw = DRAWINGS[box.dataset.draw ?? ""];
    const canvas = box.querySelector(".canvas");
    const raw = box.querySelector("script.fig-data")?.textContent;
    if (!draw || !canvas || raw == null) continue;
    const data = JSON.parse(raw) as DrawingData;
    const seed = Number(box.dataset.seed);
    startBoil();
    onSeen(
      box,
      async () => {
        canvas.replaceChildren();
        beginFigure(seed);
        const run = draw(canvas, data);
        if (typeof run === "function") await run();
      },
      0.3,
    );
  }
}

# Verdict — "Did it work?"

Causal fact-checking site: claims people make ("X caused Y") become questions, each tracked like an election-night race. An estimate starts at 50%, moves as evidence lands, and gets called at 90% (yes) or 10% (no). Questions belong to stories, stories to themes, and shared causes link them across themes.

## What is in this repo

`prototype/` is the Dec 6, 2026 prototype, reassembled from the Claude Project "Verdict" so it runs again. It is the visual reference for the rebuild.

- Open `prototype/index.html` in a browser, or serve the folder: `cd prototype && python3 -m http.server 8000`.
- 68 pages: home, themes index, 7 themes, 9 stories, 12 questions, 26 causes, "Who said it" index + 8 claimants, search, map, corrections.
- `prototype/assets/` holds the built bundles the pages load. `prototype/src/` holds the site-side sources that were in the project. `graph.json` is the content graph (themes, stories, questions, causes, claimants, claims).
- `prototype/screenshots/` shows how key pages render (1440 px wide).

## Gaps in the recovered source

The project held the built output, not the full source tree. Missing, but folded into the built bundles:

| Missing source | Where its code lives now |
| --- | --- |
| `tracker/src/app.js`, `ins.js` (question pages, chart, diagram) | `assets/tracker.js` |
| `tracker/src/data.js`, `data2.js`, `src/env.js` (question data) | `assets/data.js` |
| `tracker/src/doodle.js` (hand-drawn SVG renderer) | `assets/doodle.js` |
| `tracker/src/style.css` | top half of `assets/site.css` |
| `src/site-charts.js` | middle of `assets/site.js` |
| `checks/*/` (standalone check pages, analysis code, data) | `assets/chk-*.js|css`, `notes/*.md` |

So `build.py` cannot be rerun as is. The rebuild should treat the bundles as the source to port.

Note: the project has two docs named `site.css`. Reading by name returns the small source file; the full built stylesheet was restored from the project index and checked by rendering.

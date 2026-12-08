# Verdict

Claims about cause and effect, tested in the open. Someone says "X caused Y". We turn it into a question, start at 50% ("we don't know"), move the estimate as evidence lands, and call it at 90% (yes) or 10% (no). Questions sit in stories, stories in themes, and shared causes link them across themes.

Bilingual (French and English), works on phones and desktops, readers can vote before they see what we found.

## Layout

| Folder | What it is |
| --- | --- |
| `web/` | The site: Astro 7, Svelte 5 islands, TypeScript, deployed to Cloudflare Workers |
| `renovate.json` | Dependency updates (see below) |

The Dec 6, 2026 prototype this site was ported from lives on the branch `archive/prototype-2026-12-06`.

## Run it

```sh
cd web
corepack enable && pnpm install
cp .dev.vars.example .dev.vars        # local secret for vote hashing (before building: the build copies it)
pnpm db:migrate:local                 # creates the local votes table
pnpm dev                              # http://localhost:4321
```

Other commands: `pnpm build` (type check + build), `pnpm lint`, `pnpm test` (Playwright + axe, desktop and phone; needs a build and `pnpm preview`).

## How it is built

- **Pages are static.** Every page is prerendered for `/fr/...` and `/en/...`. Only votes and the language redirect at `/` run on a Worker.
- **Content is typed data** in `web/src/content/` (themes, stories, questions, causes, claimants, claims, sources, corrections). Schemas in `web/src/content.config.ts` fail the build when, for example, a claim has no source link or date, or a ballot names an option that does not exist.
- **Two languages.** Every text field is `{ en, fr? }`. A page shows French when it exists and otherwise English marked `lang="en"`, so screen readers switch voice. Interface strings are in `web/src/i18n/ui.ts`; URLs per language in `web/src/i18n/routes.ts` (`/en/who-said-it/` ↔ `/fr/qui-l-a-dit/`).
- **Design tokens** in `web/src/styles/tokens.css`, taken from the prototype. Greys and greens were darkened slightly to pass WCAG AA contrast.
- **Accessibility:** skip link, labelled landmarks, `aria-current` in nav and breadcrumbs, a keyboard-operable mobile menu (Escape closes it), the ballot as a fieldset with a live status region, focus moved to results after voting, every chart value also in text. Tests run axe on each page type in both languages.

## Votes

- Guess first: readers see how others voted only after they vote. Every ballot has a "Not sure" choice that unlocks the results but stays out of the split.
- Readers vote once per question per browser. The browser gets a random id in an httpOnly cookie; the database stores only an HMAC of it (`VOTE_SECRET`), never the cookie, an IP or an account.
- One table in Cloudflare D1 (`web/migrations/0001_votes.sql`). A second vote from the same browser is ignored.
- The split is hidden until a question has 20 votes (`VOTE_MIN_TO_SHOW`), in the page and in the API response.
- A Cloudflare rate limit allows 12 vote requests per minute per IP, so a script can't mint a new cookie per vote.
- Cloudflare Turnstile checks each vote's browser in the background. Votes that fail (no token, a rejected token, or Turnstile unreachable) still count, but in a separate "Votes we couldn't verify" line, shown once there are 20 of them (3 on dev). A lopsided split there usually means someone tried to stuff the ballot.
- Limits, plainly: someone can vote again from another browser or a private window. Only sign-in would stop that.

## Environments

| | Worker | Database | Deployed from | Split shown from |
| --- | --- | --- | --- | --- |
| Local | `pnpm dev` | local SQLite in `.wrangler/` | your machine | 20 votes |
| Dev | `verdict-dev` | D1 `verdict-dev` | every pull request (preview URL) and `main` | 3 votes |
| Prod | `verdict` | D1 `verdict` | `main` only | 20 votes |

Both Workers come from `web/wrangler.jsonc`: the top level is prod, `env.dev` is dev. The build picks one with `CLOUDFLARE_ENV` (`pnpm build:dev` locally). Votes cast on a preview never touch the prod database.

### One-time setup

Secrets and tables for both sites, in one command (sign in first with `npx wrangler login`):

```sh
cd web
pnpm setup:cloudflare
```

It sets `VOTE_SECRET` (random) and `TURNSTILE_SECRET` (Cloudflare's test key) on both sites if they're missing, then creates the vote tables. Rerunning it is safe.

The rest of this section is the manual version and the dashboard settings.

```sh
cd web
npx wrangler d1 create verdict          # paste the id into wrangler.jsonc (top level)
npx wrangler d1 create verdict-dev      # paste the id into wrangler.jsonc (env.dev)
pnpm db:migrate:prod
pnpm db:migrate:dev
```

In Cloudflare, under Workers & Pages, choose Create, then Import a repository, and select `rare-labs/verdict`. Do it twice:

| Setting | `verdict` | `verdict-dev` |
| --- | --- | --- |
| Root directory | `web` | `web` |
| Build command | `pnpm build` | `pnpm build` |
| Deploy command | `npx wrangler deploy` | `npx wrangler deploy` |
| Build variable | none | `CLOUDFLARE_ENV` = `dev` |
| Production branch | `main` | `main` |
| Non-production branch builds | off | on, preview command `npx wrangler preview`, same root directory, build command and `CLOUDFLARE_ENV` as above |
| Secret `VOTE_SECRET` | a long random string | a different long random string |
| Secret `TURNSTILE_SECRET` | the widget's secret key | the same secret key |

Set the secrets under the Worker's Settings, then Variables and Secrets.

Turnstile: in Cloudflare, open Turnstile, add a widget in Managed mode, and list the site's hostnames (the custom domain and both `workers.dev` addresses). Put its site key in `web/src/site-config.ts` and its secret key as `TURNSTILE_SECRET` on both Workers. Until then the code uses Cloudflare's test keys, which only work together: a real secret with the test site key would mark every vote unverified. Previews post their URL on each pull request. New database migrations: add a file to `web/migrations/`, then run `pnpm db:migrate:dev` before merging and `pnpm db:migrate:prod` after.

## Port status

Done: page shell, themes, stories, questions (header, quote, ballot, estimate, log, what's next, connected, sources), causes, who said it, corrections, votes.

Next:
1. Port the hand-drawn renderer (`prototype/assets/doodle.js`) and the tracker chart, causal diagram and story art (`tracker.js`, `site.js`).
2. Search (English and French keywords) and the map of everything.
3. The three long-form checks (PWHL, music awards, streaming law) as MDX.
4. French translations of content. Short labels are done; blurbs, questions' text and verdicts are English for now.
5. Move the analysis code for each check into `research/` once found.

## Dependency updates

Renovate opens update PRs on Monday mornings (Montréal time), at least 3 days after a release:
- Astro, Cloudflare, Svelte, testing and font packages each come as one grouped PR.
- Dev tooling, GitHub Actions and the monthly lockfile refresh merge themselves once CI passes. Anything that ships to readers waits for a review.
- Open questions and pending updates are listed in the "Dependency Dashboard" issue.

It needs the Renovate GitHub app installed on `rare-labs` with access to this repo.

## Porting from the prototype

The prototype's code lives on `archive/prototype-2026-12-06`, under `prototype/`. Its data is already in `web/src/content/` (typed content) and `web/src/data/legacy/` (chart datasets). Still to port from its built files:

| What | Where on the archive branch |
| --- | --- |
| Question pages: tracker chart, causal diagram, insights | `prototype/assets/tracker.js` |
| Hand-drawn SVG renderer | `prototype/assets/doodle.js` |
| Story art, theme charts, the map, search | `prototype/assets/site.js` |
| Prototype styles | `prototype/assets/site.css` |
| The three long-form checks | `prototype/assets/chk-*`, `prototype/notes/*.md` |

The original sources behind those files (`tracker/src/`, `checks/*/` with their analysis code) were never in the Claude Project.

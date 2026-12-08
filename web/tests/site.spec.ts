import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Cloudflare's script can't load in CI sandboxes; this stand-in behaves like the test site key.
const TURNSTILE_STUB = `window.turnstile = { render(el, o) { setTimeout(() => o.callback("XXXX.DUMMY.TOKEN.XXXX"), 50); return "w"; } };`;

test.beforeEach(async ({ context }) => {
  await context.route("https://challenges.cloudflare.com/turnstile/**", (route) =>
    route.fulfill({ contentType: "application/javascript", body: TURNSTILE_STUB }),
  );
});

const ACTION = { "Content-Type": "application/json", Origin: "http://localhost:4321" };

const PAGES = [
  "/fr/",
  "/en/",
  "/fr/themes/",
  "/en/themes/money/",
  "/fr/dossiers/tax-hike/",
  "/en/questions/evrebate/",
  "/fr/questions/daycare/",
  "/fr/questions/inflation/",
  "/en/causes/rebates/",
  "/fr/qui-l-a-dit/",
  "/en/who-said-it/bock-cote/",
  "/fr/corrections/",
  "/fr/carte/",
  "/en/questions/pwhl-girls/",
  "/en/search/",
];

for (const path of PAGES) {
  test(`${path} renders with no accessibility violations`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    const lang = path.startsWith("/fr/") ? "fr-CA" : "en-CA";
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
}

test("language switch goes to the same page in the other language", async ({ page, isMobile }) => {
  await page.goto("/en/who-said-it/freeland/");
  if (isMobile) await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("link", { name: "Lire en français" }).click();
  await expect(page).toHaveURL(/\/fr\/qui-l-a-dit\/freeland\/$/);
});

test("/ sends readers to their language", async ({ browser }) => {
  const ctx = await browser.newContext({ locale: "en-CA" });
  const page = await ctx.newPage();
  await page.goto("/");
  await expect(page).toHaveURL(/\/en\/$/);
  await ctx.close();
});

test("mobile menu opens, closes with Escape and returns focus", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile only");
  await page.goto("/fr/");
  const btn = page.getByRole("button", { name: "Menu" });
  const nav = page.getByRole("navigation", { name: "Principale" });
  await expect(nav).toBeHidden();
  await btn.click();
  await expect(btn).toHaveAttribute("aria-expanded", "true");
  await expect(nav).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(nav).toBeHidden();
  await expect(btn).toBeFocused();
});

test("a vote counts once and the results stay after reload", async ({ page }, info) => {
  const path = info.project.name === "mobile" ? "/fr/questions/heatpump/" : "/en/questions/bikeshops/";
  await page.goto(path);
  const options = page.locator(".opts button");
  await expect(options.first()).toBeVisible();
  await options.first().click();
  const results = page.getByRole("heading", { name: /Readers' guesses|Les choix des lecteurs/ });
  await expect(results).toBeFocused();
  await expect(page.getByRole("status")).toContainText(/Vote counted|Vote compté/);
  await expect(page.getByRole("status")).not.toContainText(/couldn't verify|pas pu vérifier/);
  await expect(page.locator(".bars li.mine")).toHaveCount(1);
  await page.reload();
  await expect(page.locator(".bars li.mine")).toHaveCount(1);
  await expect(page.locator(".opts")).toHaveCount(0);
});

test("pages fit a phone screen without sideways scrolling", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile only");
  for (const path of ["/fr/", "/en/questions/evrebate/", "/fr/qui-l-a-dit/bock-cote/"]) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test("the split stays hidden from anyone who has not voted", async ({ page, request }) => {
  await page.goto("/en/questions/evrebate/");
  await expect(page.locator(".opts button").first()).toBeVisible();
  await expect(page.getByRole("button", { name: /skip|passer/i })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /Readers' guesses|Les choix des lecteurs/ })).toHaveCount(0);
  // The API withholds the split too, not just the page.
  const res = await request.post("/_actions/tally/", {
    headers: ACTION,
    data: { question: "evrebate" },
  });
  expect(res.ok()).toBe(true);
  expect(await res.text()).not.toMatch(/"rebate":/);
});

test("Not sure unlocks the results and stays out of the split", async ({ page }, info) => {
  await page.goto(info.project.name === "mobile" ? "/fr/questions/families/" : "/en/questions/families/");
  await page.getByRole("button", { name: /^(Not sure|Je ne sais pas)$/ }).click();
  await expect(page.getByRole("heading", { name: /Readers' guesses|Les choix des lecteurs/ })).toBeFocused();
  await expect(page.locator(".bars li.mine")).toHaveCount(0);
  await expect(page.locator(".mine-text")).toContainText(/wasn't sure|weren't sure|ne savai/);
});

test("votes without a valid Turnstile token get their own line", async ({
  page,
  playwright,
  baseURL,
}, info) => {
  const [question, a, b] =
    info.project.name === "mobile" ? ["shops", "online", "tax"] : ["repairs", "repairs", "costs"];
  // 20 scripted votes: no cookie jar, no token, each from a different address.
  for (let i = 0; i < 20; i++) {
    const bot = await playwright.request.newContext({ baseURL: baseURL ?? "http://localhost:4321" });
    const res = await bot.post("/_actions/vote/", {
      headers: { ...ACTION, "cf-connecting-ip": `203.0.113.${i + 1}` },
      data: { question, option: i % 4 === 0 ? b : a, lang: "en" },
    });
    expect(res.ok()).toBe(true);
    await bot.dispose();
  }
  await page.goto(`/en/questions/${question}/`);
  await page.locator(".opts button").first().click();
  await expect(page.getByRole("status")).toContainText("Vote counted.");
  await expect(page.getByRole("status")).not.toContainText("couldn't verify");
  const box = page.locator(".unverified");
  await expect(box.getByRole("heading", { name: "Votes we couldn't verify" })).toBeVisible();
  await expect(box).toContainText(/\b(20|[2-9]\d) votes failed/);
});

test("question pages ship the estimate chart and causal diagram as drawings and as text", async ({
  page,
}) => {
  for (const path of ["/en/questions/families/", "/fr/questions/daycare/"]) {
    await page.goto(path);
    // Drawn at build time: present before any script runs.
    await expect(page.locator("[data-fig='estimate'] svg.dd")).toHaveCount(1);
    await expect(page.locator("[data-fig='estimate'] .ev")).not.toHaveCount(0);
    await expect(page.locator("[data-fig='diagram'] svg.dd")).toHaveCount(1);
    // The diagram's steps and arrows are readable as text.
    await page.locator(".astext summary").click();
    await expect(page.locator(".astext ol li").first()).toBeVisible();
  }
});

test("the diagram builds step by step with captions", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en/questions/families/");
  const play = page.locator("[data-fig='diagram'] .play");
  await play.click();
  await expect(page.locator("[data-fig='diagram'] .stepn")).toHaveText(/^1\/\d+$/);
  await expect(page.locator("[data-fig='diagram'] .captext")).not.toBeEmpty();
});

test("hovering an evidence dot explains the move and marks it in the log", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/en/questions/families/");
  await page.locator("[data-fig='estimate'] .ev").nth(1).hover();
  await expect(page.locator("[data-fig='estimate'] .tip")).toHaveClass(/on/);
  await expect(page.locator(".log li[data-i='1']")).toHaveClass(/act/);
});

test("search finds questions from French words and filters", async ({ page }) => {
  await page.goto("/fr/recherche/");
  const visible = page.locator("[data-results] li:not([hidden])");
  const all = await visible.count();
  await page.fill("input[name=q]", "garderie");
  await expect(visible).toHaveCount(1);
  await expect(visible.first()).toContainText("garderies");
  await page.fill("input[name=q]", "");
  await page.selectOption("select[name=status]", "called");
  await expect(visible).not.toHaveCount(all);
  await page.selectOption("select[name=status]", "");
  await page.fill("input[name=q]", "xyzzy");
  await expect(page.locator("[data-none]")).toBeVisible();
});

test("the map links every theme, story and question", async ({ page }) => {
  await page.goto("/en/map/");
  for (const kind of ["theme", "story", "q", "cause", "claimant"])
    await expect(page.locator(`.gm a.gn-${kind}`).first()).toHaveAttribute("href", /^\/en\//);
  await page.locator(".mp-tog input[data-k='cause']").uncheck();
  await expect(page.locator(".gm a.gn-cause").first()).toBeHidden();
});

test("long-form checks show the full write-up with its charts and method notes", async ({ page }) => {
  for (const id of ["pwhl-girls", "streamact", "award-streams"]) {
    await page.goto(`/en/questions/${id}/`);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator(`.longcheck .chk-${id}`)).toBeVisible();
    await expect(page.locator(".longcheck svg").first()).toBeAttached();
    await expect(page.locator("#method summary")).toBeVisible();
  }
});

test("French question pages read in French: log, dates and diagram", async ({ page }) => {
  await page.goto("/fr/questions/families/");
  await expect(page.locator(".log").first()).not.toHaveAttribute("lang", "en");
  await expect(page.locator(".log li .when").first()).toContainText("nov.");
  await expect(page.locator(".log li .why").first()).toContainText("La question s'ouvre");
  await page.locator(".astext summary").first().click();
  await expect(page.locator(".astext ol li").first()).toContainText("On part de ce qu'on observe");
});

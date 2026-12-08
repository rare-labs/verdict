import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = [
  "/fr/",
  "/en/",
  "/fr/themes/",
  "/en/themes/money/",
  "/fr/dossiers/tax-hike/",
  "/en/questions/evrebate/",
  "/fr/questions/inflation/",
  "/en/causes/rebates/",
  "/fr/qui-l-a-dit/",
  "/en/who-said-it/bock-cote/",
  "/fr/corrections/",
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
    headers: { "Content-Type": "application/json", Origin: "http://localhost:4321" },
    data: { question: "evrebate" },
  });
  expect(res.ok()).toBe(true);
  expect(await res.text()).not.toMatch(/"rebate":/);
});

import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  fullyParallel: false,
  workers: 1,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: "http://localhost:4321", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    // --ignore-lock keeps preview in the foreground even when Astro detects an AI agent.
    command: "pnpm db:migrate:local && pnpm exec astro preview --port 4321 --ignore-lock",
    url: "http://localhost:4321/fr/",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});

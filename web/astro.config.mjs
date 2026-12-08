// @ts-check
import cloudflare from "@astrojs/cloudflare";
import svelte from "@astrojs/svelte";
import { defineConfig } from "astro/config";

export default defineConfig({
  // Replace once the name and domain are settled.
  site: "https://verdict.example",
  trailingSlash: "always",
  // Pages are prerendered to static HTML. Only actions (votes) and the
  // language redirect at "/" run on demand, on Cloudflare Workers.
  output: "static",
  adapter: cloudflare(),
  // No Astro sessions: votes use their own cookie. Without this the adapter adds a KV namespace.
  session: false,
  integrations: [svelte()],
  i18n: {
    locales: ["fr", "en"],
    defaultLocale: "fr",
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
});

/** Cloudflare's published Turnstile test keys. They always pass, and only work together. */
export const TURNSTILE_TEST_SITE_KEY = "1x00000000000000000000AA";
export const TURNSTILE_TEST_SECRET = "1x0000000000000000000000000000000AA";

/**
 * Turnstile site key (public). Until the real widget exists this is the test key, and the
 * Worker uses the test secret on its own: nothing to set up.
 * When you swap in the real site key, also add the widget's secret as TURNSTILE_SECRET on both
 * Workers. Until you do, every vote counts as unverified.
 */
export const TURNSTILE_SITE_KEY = TURNSTILE_TEST_SITE_KEY;

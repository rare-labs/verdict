/**
 * Turnstile site key (public). Until the real widget exists this is Cloudflare's test key,
 * which always passes and only works with the test secret.
 * Replace it with the widget's site key before launch, and set the matching TURNSTILE_SECRET
 * on both Workers: a real secret rejects test tokens, so every vote would count as unverified.
 */
export const TURNSTILE_SITE_KEY = "1x00000000000000000000AA";

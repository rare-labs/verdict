import { env } from "cloudflare:workers";

const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/**
 * Asks Cloudflare whether a Turnstile token came from a real browser.
 * No token, a rejected token, or Cloudflare being unreachable all mean "not verified":
 * the vote still counts, in the separate unverified tally.
 */
export async function verifyHuman(token: string | undefined, request: Request): Promise<boolean> {
  if (!token) return false;
  const secret = env.TURNSTILE_SECRET;
  if (!secret) throw new Error("TURNSTILE_SECRET is not set");
  // Override only for tests that can't reach Cloudflare (see tests/siteverify-stub.mjs).
  const url = (env as { TURNSTILE_VERIFY_URL?: string }).TURNSTILE_VERIFY_URL || SITEVERIFY;
  const body = new FormData();
  body.set("secret", secret);
  body.set("response", token);
  const ip = request.headers.get("cf-connecting-ip");
  if (ip) body.set("remoteip", ip);
  try {
    const res = await fetch(url, { method: "POST", body, signal: AbortSignal.timeout(4000) });
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean; action?: string };
    // Test keys return no action; a real widget returns the one we set ("vote").
    return data.success === true && (!data.action || data.action === "vote");
  } catch {
    return false;
  }
}

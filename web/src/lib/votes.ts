import { ActionError } from "astro:actions";
import { getEntry } from "astro:content";
import { env } from "cloudflare:workers";
import type { AstroCookies } from "astro";

const COOKIE = "vid";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export type Tally = {
  /**
   * Votes per option. Empty until this browser has voted (guess first), and
   * until `total` reaches `min`, so a small split is never shown or sent.
   */
  counts: Record<string, number>;
  total: number;
  min: number;
  /** The option this browser picked, if any. */
  mine: string | null;
};

/**
 * Anonymous voter key: an HMAC of a random id kept in an httpOnly cookie.
 * The database never sees the cookie, an IP address or an account.
 */
async function voterKey(cookies: AstroCookies, create: boolean): Promise<string | null> {
  let vid = cookies.get(COOKIE)?.value;
  if (!vid || !UUID.test(vid)) {
    if (!create) return null;
    vid = crypto.randomUUID();
    cookies.set(COOKIE, vid, {
      path: "/",
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 400,
    });
  }
  const secret = env.VOTE_SECRET;
  if (!secret) throw new ActionError({ code: "INTERNAL_SERVER_ERROR", message: "VOTE_SECRET is not set" });
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(vid)));
  return Array.from(sig, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function ballotOf(questionId: string) {
  const q = await getEntry("questions", questionId);
  if (!q?.data.ballot) throw new ActionError({ code: "NOT_FOUND", message: "No ballot for this question" });
  return q.data.ballot;
}

async function tally(questionId: string, voter: string | null): Promise<Tally> {
  const min = Number(env.VOTE_MIN_TO_SHOW ?? 20);
  const { results } = await env.DB.prepare(
    "SELECT option_id, COUNT(*) AS n FROM votes WHERE question_id = ?1 GROUP BY option_id",
  )
    .bind(questionId)
    .all<{ option_id: string; n: number }>();
  const total = results.reduce((s, r) => s + r.n, 0);
  const mineRow = voter
    ? await env.DB.prepare("SELECT option_id FROM votes WHERE question_id = ?1 AND voter = ?2")
        .bind(questionId, voter)
        .first<{ option_id: string }>()
    : null;
  const mine = mineRow?.option_id ?? null;
  return {
    counts: mine && total >= min ? Object.fromEntries(results.map((r) => [r.option_id, r.n])) : {},
    total,
    min,
    mine,
  };
}

export async function getTally(questionId: string, cookies: AstroCookies): Promise<Tally> {
  await ballotOf(questionId);
  return tally(questionId, await voterKey(cookies, false));
}

/** At most 12 vote requests a minute from one IP. The limiter keeps the key briefly; we never store it. */
async function checkRate(request: Request): Promise<void> {
  const ip = request.headers.get("cf-connecting-ip") ?? "local";
  const { success } = await env.VOTE_LIMITER.limit({ key: ip });
  if (!success)
    throw new ActionError({
      code: "TOO_MANY_REQUESTS",
      message: "Too many votes from this network. Try again in a minute.",
    });
}

export async function castVote(
  input: { question: string; option: string; lang: "en" | "fr" },
  cookies: AstroCookies,
  request: Request,
): Promise<Tally & { status: "counted" | "already" }> {
  await checkRate(request);
  const ballot = await ballotOf(input.question);
  if (!ballot.options.some((o) => o.id === input.option))
    throw new ActionError({ code: "BAD_REQUEST", message: "Unknown option" });
  const voter = await voterKey(cookies, true);
  if (!voter) throw new ActionError({ code: "INTERNAL_SERVER_ERROR" });
  // One vote per browser per question. A second vote is ignored, not overwritten.
  const res = await env.DB.prepare(
    "INSERT OR IGNORE INTO votes (question_id, option_id, voter, lang) VALUES (?1, ?2, ?3, ?4)",
  )
    .bind(input.question, input.option, voter, input.lang)
    .run();
  const status = res.meta.changes > 0 ? "counted" : "already";
  return { status, ...(await tally(input.question, voter)) };
}

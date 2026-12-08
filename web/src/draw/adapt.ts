import type { Question } from "../lib/graph";
import type { LegacyQuestion } from "./registry";

/** The fields the prototype's drawings read, from a question entry. */
export function legacyQ(q: Question): LegacyQuestion {
  const d = q.data;
  const tr = d.tracker as
    | { events?: { x: number; est: number; band?: number }[]; strip?: unknown }
    | undefined;
  return {
    id: q.id,
    ev: (tr?.events ?? []).map((e) => ({
      x: e.x,
      est: e.est,
      ...(e.band === undefined ? {} : { band: e.band }),
    })),
    now: d.estimate,
    status: d.status,
    replay: d.replay,
    fact: d.fact,
    strip: tr?.strip,
  };
}

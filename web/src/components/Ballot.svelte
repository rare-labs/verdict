<script lang="ts">
import { actions } from "astro:actions";
import { onMount, tick } from "svelte";
import { loadTurnstile } from "../lib/turnstile-client";

type Option = { id: string; label: string; lang: string };
type Strings = {
  legend: string;
  hint: string;
  notSure: string;
  yourGuess: string;
  dataSays: string;
  results: string;
  notPoll: string;
  voteOne: string;
  voteMany: string;
  tooFew: string;
  notSureOne: string;
  notSureMany: string;
  unverifiedTitle: string;
  unverifiedNote: string;
  unverifiedYou: string;
  error: string;
  sending: string;
  thanks: string;
  already: string;
};

let {
  question,
  lang,
  ask,
  askLang,
  options,
  supported = [],
  badge,
  verdict,
  verdictLang,
  sitekey,
  s,
}: {
  question: string;
  lang: "en" | "fr";
  ask: string;
  askLang: string;
  options: Option[];
  supported?: string[];
  badge: string;
  verdict: string;
  verdictLang: string;
  sitekey: string;
  s: Strings;
} = $props();

const NOT_SURE = "not-sure";
type Split = { counts: Record<string, number>; total: number; min: number };
type Tally = Split & {
  notSure: number;
  mine: string | null;
  myVerified: boolean | null;
  unverified: Split | null;
};

let phase: "ask" | "sending" | "done" = $state("ask");
let tally: Tally | null = $state(null);
let message = $state("");
let failed = $state(false);
let resultsHeading: HTMLElement | undefined = $state();
let widgetBox: HTMLElement | undefined = $state();

// Turnstile token for this vote. Null while the check runs, or if it failed.
let token: string | null = null;
let checkDone = false;
let waiters: (() => void)[] = [];
const settle = () => {
  checkDone = true;
  for (const w of waiters) w();
  waiters = [];
};
/** Waits for the browser check, at most a few seconds. Voting never blocks on it. */
const checked = (ms: number) =>
  checkDone
    ? Promise.resolve()
    : new Promise<void>((r) => {
        waiters.push(r);
        setTimeout(r, ms);
      });

const fill = (tpl: string, vars: Record<string, string | number>) =>
  tpl.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));
const nf = new Intl.NumberFormat(lang === "fr" ? "fr-CA" : "en-CA");
const pct = (n: number) => (lang === "fr" ? `${Math.round(n)}\u00a0%` : `${Math.round(n)}%`);
const plural = new Intl.PluralRules(lang === "fr" ? "fr-CA" : "en-CA");
const many = (n: number, one: string, other: string) =>
  fill(plural.select(n) === "one" ? one : other, { n: nf.format(n) });
const votes = (n: number) => many(n, s.voteOne, s.voteMany);
const share = (split: Split, id: string) =>
  split.total < split.min ? null : ((split.counts[id] ?? 0) / split.total) * 100;

async function reveal(t: Tally, note: string) {
  tally = t;
  phase = "done";
  message = note;
  await tick();
  resultsHeading?.focus();
}

onMount(async () => {
  // Someone who already voted from this browser goes straight to the results.
  const { data } = await actions.tally({ question });
  if (data?.mine) {
    tally = data;
    phase = "done";
    return;
  }
  try {
    const ts = await loadTurnstile();
    if (!widgetBox) return settle();
    ts.render(widgetBox, {
      sitekey,
      action: "vote",
      appearance: "interaction-only",
      language: lang,
      callback: (t: string) => {
        token = t;
        settle();
      },
      "expired-callback": () => {
        token = null;
      },
      "error-callback": () => {
        settle();
        return true;
      },
    });
  } catch {
    settle(); // Script blocked or offline: the vote goes in unverified.
  }
});

async function vote(option: string) {
  if (phase !== "ask") return;
  phase = "sending";
  failed = false;
  message = s.sending;
  await checked(5000);
  const { data, error } = await actions.vote({ question, option, lang, token: token ?? undefined });
  if (error || !data) {
    phase = "ask";
    failed = true;
    message = s.error;
    return;
  }
  const note =
    data.status === "already" ? s.already : data.myVerified ? s.thanks : `${s.thanks} ${s.unverifiedYou}`;
  await reveal(data, note);
}
</script>

<div class="ballot">
  {#if phase !== "done"}
    <fieldset aria-describedby="hint-{question}" disabled={phase === "sending"}>
      <legend>
        <span class="kick">{s.legend}</span>
        <span class="ask" lang={askLang !== lang ? askLang : undefined}>{ask}</span>
      </legend>
      <p class="hint" id="hint-{question}">{s.hint}</p>
      <ul class="opts">
        {#each options as o, i (o.id)}
          <li>
            <button type="button" class="opt" style="--r:{[-0.4, 0.3, -0.2, 0.4, -0.3][i % 5]}deg" onclick={() => vote(o.id)}>
              <span lang={o.lang !== lang ? o.lang : undefined}>{o.label}</span>
            </button>
          </li>
        {/each}
        <li>
          <button type="button" class="opt unsure" onclick={() => vote(NOT_SURE)}>{s.notSure}</button>
        </li>
      </ul>
    </fieldset>
    <!-- Turnstile shows something here only if it needs the reader to click. -->
    <div class="ts" bind:this={widgetBox}></div>
  {:else if tally}
    <section class="results" aria-labelledby="res-{question}">
      <h3 id="res-{question}" tabindex="-1" bind:this={resultsHeading}>{s.results}</h3>
      <ul class="bars">
        {#each options as o (o.id)}
          {@const p = share(tally, o.id)}
          <li class:mine={tally.mine === o.id} class:data={supported.includes(o.id)}>
            <span class="lab">
              <span lang={o.lang !== lang ? o.lang : undefined}>{o.label}</span>
              {#if tally.mine === o.id}<em> · {s.yourGuess}</em>{/if}
              {#if supported.includes(o.id)}<strong class="dk"> · {s.dataSays}</strong>{/if}
            </span>
            {#if p !== null}
              <span class="bar" aria-hidden="true"><span class="fill" style="width:{p}%"></span></span>
              <span class="n">{pct(p)}</span>
            {/if}
          </li>
        {/each}
      </ul>
      <p class="note">
        {tally.total >= tally.min
          ? `${votes(tally.total)}. ${s.notPoll}`
          : fill(s.tooFew, { votes: votes(tally.total), min: tally.min })}
        {#if tally.notSure > 0 || tally.mine === NOT_SURE}
          <br /><span class:mine-text={tally.mine === NOT_SURE}>
            {many(tally.notSure, s.notSureOne, s.notSureMany)}{#if tally.mine === NOT_SURE}<em> · {s.yourGuess}</em>{/if}
          </span>
        {/if}
      </p>
      {#if tally.unverified && tally.unverified.total >= tally.unverified.min}
        {@const u = tally.unverified}
        <div class="unverified">
          <h4>{s.unverifiedTitle}</h4>
          <p>{fill(s.unverifiedNote, { votes: votes(u.total) })}</p>
          <ul>
            {#each options as o (o.id)}
              <li>
                <span lang={o.lang !== lang ? o.lang : undefined}>{o.label}</span>
                <span class="un">{pct(share(u, o.id) ?? 0)}</span>
              </li>
            {/each}
          </ul>
        </div>
      {/if}
      <div class="verdict">
        <p class="vb">{badge}</p>
        <p lang={verdictLang !== lang ? verdictLang : undefined}>{verdict}</p>
      </div>
    </section>
  {/if}
  <p class="status" class:err={failed} role="status" aria-live="polite">{message}</p>
</div>

<style>
  .ballot {
    max-width: 47rem;
  }
  fieldset {
    border: 0;
    margin: 0;
    padding: 0;
    min-width: 0;
  }
  legend {
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }
  .ask {
    font-family: var(--font-display);
    font-weight: 700;
    font-size: var(--step-2);
    color: var(--navy);
    line-height: 1.2;
  }
  .hint {
    margin: 0.4rem 0 0.9rem;
    color: var(--muted);
    font-size: 0.94rem;
  }
  .opts {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.6rem;
  }
  .opt {
    width: 100%;
    min-height: 48px;
    text-align: left;
    font: 600 1.0625rem var(--font-body);
    color: var(--ink);
    padding: 0.7rem 1rem;
    background: var(--paper);
    border: var(--stroke) solid var(--ink);
    border-radius: 3px 7px 4px 6px / 6px 3px 7px 4px;
    transform: rotate(var(--r));
    box-shadow: 3px 3px 0 rgb(27 35 51 / 0.08);
    cursor: pointer;
    transition: background 0.2s, transform 0.2s;
  }
  .opt:hover,
  .opt:focus-visible {
    background: #f2f5fd;
    transform: rotate(0deg) translateX(4px);
  }
  fieldset:disabled .opt {
    cursor: progress;
    opacity: 0.7;
  }
  .results h3 {
    font-size: var(--step-1);
    margin-bottom: 0.6rem;
  }
  .bars {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.45rem;
  }
  .bars li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(4rem, 10rem) 3.5rem;
    gap: 0.75rem;
    align-items: center;
    padding: 0.55rem 0.85rem;
    border: 1.6px solid var(--line);
    border-radius: 3px 7px 4px 6px;
  }
  .bars li.mine {
    border-color: var(--blue);
    background: #f2f5fd;
  }
  .bars li.data {
    border-color: var(--green);
  }
  .lab {
    font-weight: 600;
  }
  .lab em {
    font-style: normal;
    font-weight: 500;
    color: var(--blue);
    font-size: 0.875rem;
  }
  .dk {
    font: 600 0.8rem var(--font-label);
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--green);
  }
  .bar {
    height: 14px;
    position: relative;
  }
  .fill {
    position: absolute;
    inset: 0 auto 0 0;
    background: repeating-linear-gradient(45deg, rgb(196 82 27 / 0.7) 0 1.6px, transparent 1.6px 6px),
      var(--crowd-tint);
    border: 1.6px solid var(--crowd);
    border-left: 0;
    border-radius: 0 4px 3px 0;
  }
  .n {
    font: 600 1.25rem var(--font-label);
    color: var(--crowd);
    text-align: right;
  }
  .note {
    font-size: 0.84rem;
    color: var(--crowd);
    margin: 0.6rem 0 0;
  }
  .verdict {
    margin-top: 1.25rem;
  }
  .vb {
    font: 700 1.6rem var(--font-label);
    letter-spacing: 0.03em;
    color: var(--navy);
    margin: 0;
  }
  .verdict p:last-child {
    font-size: 1.1rem;
    margin: 0.3rem 0 0;
    color: #2a334d;
  }
  .status {
    min-height: 1.5em;
    margin: 0.5rem 0 0;
    font-size: 0.9rem;
    color: var(--green);
    font-weight: 600;
  }
  .status.err {
    color: var(--red);
  }
  @media (max-width: 30rem) {
    .bars li {
      grid-template-columns: 1fr 3.2rem;
    }
    .bar {
      grid-column: 1 / -1;
      grid-row: 2;
    }
  }
  .opt.unsure {
    border-style: dashed;
    border-color: var(--muted-2);
    color: var(--muted);
    transform: none;
    box-shadow: none;
  }
  .ts:empty {
    display: none;
  }
  .ts {
    margin-top: 0.75rem;
  }
  .mine-text em {
    font-style: normal;
    color: var(--blue);
  }
  .unverified {
    margin-top: 1.25rem;
    padding: 0.9rem 1.1rem;
    border: 1.6px dashed var(--muted-2);
    border-radius: 4px 8px 5px 7px;
    background: var(--soft);
  }
  .unverified h4 {
    font-size: 1.05rem;
  }
  .unverified p {
    font-size: 0.9rem;
    color: var(--muted);
    margin: 0.3rem 0 0.5rem;
  }
  .unverified ul {
    list-style: none;
    margin: 0;
    padding: 0;
    font-size: 0.9rem;
  }
  .unverified li {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.2rem 0;
    border-bottom: 1px dotted var(--line);
  }
  .un {
    font: 600 1rem var(--font-label);
    color: var(--muted);
  }
</style>

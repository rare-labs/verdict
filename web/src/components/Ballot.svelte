<script lang="ts">
import { actions } from "astro:actions";
import { onMount, tick } from "svelte";

type Option = { id: string; label: string; lang: string };
type Strings = {
  legend: string;
  hint: string;
  skip: string;
  yourGuess: string;
  dataSays: string;
  results: string;
  notPoll: string;
  voteOne: string;
  voteMany: string;
  tooFew: string;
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
  s: Strings;
} = $props();

type Tally = { counts: Record<string, number>; total: number; min: number; mine: string | null };

let phase: "ask" | "sending" | "done" = $state("ask");
let tally: Tally | null = $state(null);
let message = $state("");
let failed = $state(false);
let resultsHeading: HTMLElement | undefined = $state();

const fill = (tpl: string, vars: Record<string, string | number>) =>
  tpl.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));
const nf = new Intl.NumberFormat(lang === "fr" ? "fr-CA" : "en-CA");
const pct = (n: number) => (lang === "fr" ? `${Math.round(n)}\u00a0%` : `${Math.round(n)}%`);
const plural = new Intl.PluralRules(lang === "fr" ? "fr-CA" : "en-CA");
const votes = (n: number) => fill(plural.select(n) === "one" ? s.voteOne : s.voteMany, { n: nf.format(n) });
const share = (id: string) => {
  if (!tally || tally.total < tally.min) return null;
  return ((tally.counts[id] ?? 0) / tally.total) * 100;
};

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
  }
});

async function vote(option: string) {
  if (phase !== "ask") return;
  phase = "sending";
  failed = false;
  message = s.sending;
  const { data, error } = await actions.vote({ question, option, lang });
  if (error || !data) {
    phase = "ask";
    failed = true;
    message = s.error;
    return;
  }
  await reveal(data, data.status === "already" ? s.already : s.thanks);
}

async function skip() {
  const { data } = await actions.tally({ question });
  await reveal(data ?? { counts: {}, total: 0, min: 0, mine: null }, "");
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
      </ul>
      <button type="button" class="skip" onclick={skip}>{s.skip}</button>
    </fieldset>
  {:else if tally}
    <section class="results" aria-labelledby="res-{question}">
      <h3 id="res-{question}" tabindex="-1" bind:this={resultsHeading}>{s.results}</h3>
      <ul class="bars">
        {#each options as o (o.id)}
          {@const p = share(o.id)}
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
      </p>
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
  .skip {
    margin-top: 0.9rem;
    background: none;
    border: 0;
    padding: 0.5rem 0;
    min-height: 44px;
    color: var(--muted);
    font: 0.9rem var(--font-body);
    text-decoration: underline;
    cursor: pointer;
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
</style>

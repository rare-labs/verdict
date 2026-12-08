import { defineCollection, reference } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";

/** Text in English, with French when we have it. Pages fall back to English and mark it lang="en". */
const Text = z.object({ en: z.string().min(1), fr: z.string().min(1).optional() });
export type LocalText = z.infer<typeof Text>;

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");

const themes = defineCollection({
  loader: file("src/content/themes.json"),
  schema: z.object({
    order: z.number().int(),
    name: Text,
    blurb: Text,
    /** Hub themes (sports, music) show a short guide instead of the full question list. */
    hub: z.boolean().default(false),
  }),
});

const stories = defineCollection({
  loader: file("src/content/stories.json"),
  schema: z.object({
    name: Text,
    place: z.string(),
    themes: z.array(reference("themes")).min(1),
    blurb: Text,
  }),
});

const causes = defineCollection({
  loader: file("src/content/causes.json"),
  schema: z.object({ name: Text, blurb: Text }),
});

const sources = defineCollection({
  loader: file("src/content/sources.json"),
  schema: z.object({ title: z.string(), url: z.url().optional() }),
});

const claimants = defineCollection({
  loader: file("src/content/claimants.json"),
  schema: z.object({
    name: z.string(),
    kind: z.enum(["politician", "commentator", "voice"]),
    role: Text,
  }),
});

/** A claim is only listed with its exact words, where it was said, and a working link. */
const claims = defineCollection({
  loader: file("src/content/claims.json"),
  schema: z.object({
    claimant: reference("claimants"),
    question: reference("questions"),
    lang: z.enum(["en", "fr"]),
    quote: z.string().min(1),
    translation: Text.optional(),
    source: z.string().min(1),
    url: z.url(),
    date: isoDate,
    verdict: Text,
    /** held = called yes (90%+), missed = called no (10% or less). Open and mixed are not scored. */
    outcome: z.enum(["open", "held", "missed", "mixed"]),
  }),
});

const corrections = defineCollection({
  loader: file("src/content/corrections.json"),
  schema: z.object({ date: isoDate, text: Text, url: z.url().optional() }),
});

const BallotOption = z.object({
  // "not-sure" is built into every ballot.
  id: z
    .string()
    .regex(/^[a-z0-9-]+$/)
    .refine((id) => id !== "not-sure", "not-sure is reserved"),
  label: Text,
});

const questions = defineCollection({
  loader: glob({ pattern: "*.json", base: "src/content/questions" }),
  schema: z
    .object({
      story: reference("stories"),
      place: z.string(),
      title: Text,
      short: Text,
      /** Extra search words, English and French. */
      keywords: z.string(),
      status: z.enum(["open", "leaning", "checked", "called"]),
      statusText: Text,
      /** Our estimate, 0 to 100. 50 = we don't know. We call it at 90 or 10. */
      estimate: z.number().min(0).max(100).optional(),
      standalone: z.boolean().default(false),
      fact: z.boolean().default(false),
      replay: z.boolean().default(false),
      causes: z.array(reference("causes")),
      tileWho: Text.optional(),
      whyAsk: z.object({ text: Text, source: reference("sources").optional() }).optional(),
      quote: z
        .object({
          en: z.string(),
          fr: z.string().optional(),
          source: z.string(),
          sourceId: reference("sources").optional(),
        })
        .optional(),
      ballot: z
        .object({
          ask: Text,
          options: z.array(BallotOption).min(2).max(8),
          /** Options the evidence supports, highlighted after voting. */
          supported: z.array(z.string()),
          badge: Text,
          verdict: Text,
          /** Templates with {pct} and {label}. */
          shareYes: Text.optional(),
          shareNo: Text.optional(),
        })
        .optional(),
      /** Chart, log and diagram data from the prototype. Typed properly when the tracker is ported. */
      tracker: z
        .object({
          today: z.number(),
          ticks: z.array(z.object({ x: z.number(), l: z.string() })),
          events: z.array(
            z
              .object({
                x: z.number(),
                when: z.string(),
                est: z.number(),
                why: z.string(),
                src: z.union([z.string(), z.array(z.string())]).optional(),
              })
              .loose(),
          ),
          future: z
            .array(z.object({ when: z.string(), what: z.string(), sure: z.string().optional() }).loose())
            .optional(),
          crowdNow: z.number().optional(),
        })
        .loose()
        .optional(),
    })
    .superRefine((q, ctx) => {
      // Fact checks have a finding, not an estimate that moves over time.
      if (!q.fact && (q.estimate === undefined || !q.tracker))
        ctx.addIssue({ code: "custom", message: "A tested question needs an estimate and tracker data" });
      if (!q.ballot) return;
      const ids = new Set(q.ballot.options.map((o) => o.id));
      if (ids.size !== q.ballot.options.length)
        ctx.addIssue({ code: "custom", message: "Duplicate ballot option id" });
      for (const s of q.ballot.supported)
        if (!ids.has(s))
          ctx.addIssue({ code: "custom", message: `Supported option "${s}" is not a ballot option` });
    }),
});

export const collections = { themes, stories, causes, sources, claimants, claims, corrections, questions };

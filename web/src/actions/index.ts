import { defineAction } from "astro:actions";
import { z } from "astro/zod";
import { castVote, getTally } from "../lib/votes";

const id = z.string().regex(/^[a-z0-9-]{1,64}$/);

export const server = {
  vote: defineAction({
    input: z.object({
      question: id,
      option: id,
      lang: z.enum(["en", "fr"]),
      /** Turnstile token; missing or invalid means the vote is counted as unverified. */
      token: z.string().max(2048).optional(),
    }),
    handler: (input, ctx) => castVote(input, ctx.cookies, ctx.request),
  }),
  tally: defineAction({
    input: z.object({ question: id }),
    handler: ({ question }, ctx) => getTally(question, ctx.cookies),
  }),
};

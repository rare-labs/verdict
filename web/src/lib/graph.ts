import { type CollectionEntry, getCollection } from "astro:content";

export type Theme = CollectionEntry<"themes">;
export type Story = CollectionEntry<"stories">;
export type Question = CollectionEntry<"questions">;
export type Cause = CollectionEntry<"causes">;
export type Claimant = CollectionEntry<"claimants">;
export type Claim = CollectionEntry<"claims">;
export type Source = CollectionEntry<"sources">;

/** The whole content graph, loaded once per build, with the lookups pages need. */
export async function loadGraph() {
  const [themes, stories, questions, causes, claimants, claims, sources, corrections] = await Promise.all([
    getCollection("themes"),
    getCollection("stories"),
    getCollection("questions"),
    getCollection("causes"),
    getCollection("claimants"),
    getCollection("claims"),
    getCollection("sources"),
    getCollection("corrections"),
  ]);
  themes.sort((a, b) => a.data.order - b.data.order);
  corrections.sort((a, b) => b.data.date.localeCompare(a.data.date));

  const byId = <T extends { id: string }>(xs: T[]) => new Map(xs.map((x) => [x.id, x]));
  const theme = byId(themes);
  const story = byId(stories);
  const question = byId(questions);
  const cause = byId(causes);
  const claimant = byId(claimants);
  const source = byId(sources);

  const get = <T>(m: Map<string, T>, id: string): T => {
    const x = m.get(id);
    if (!x) throw new Error(`Unknown id: ${id}`);
    return x;
  };

  const storyOf = (q: Question) => get(story, q.data.story.id);
  const themesOfStory = (s: Story) => s.data.themes.map((r) => get(theme, r.id));
  const storiesOfTheme = (t: Theme) => stories.filter((s) => s.data.themes.some((r) => r.id === t.id));
  const questionsOfStory = (s: Story) => questions.filter((q) => q.data.story.id === s.id);
  const questionsOfTheme = (t: Theme) => storiesOfTheme(t).flatMap(questionsOfStory);
  const causesOf = (q: Question) => q.data.causes.map((r) => get(cause, r.id));
  const questionsOfCause = (c: Cause) => questions.filter((q) => q.data.causes.some((r) => r.id === c.id));
  const causesOfTheme = (t: Theme) => uniq(questionsOfTheme(t).flatMap(causesOf));
  const causesOfStory = (s: Story) => uniq(questionsOfStory(s).flatMap(causesOf));
  const claimsOfQuestion = (q: Question) => claims.filter((c) => c.data.question.id === q.id);
  const claimsOfClaimant = (c: Claimant) => claims.filter((x) => x.data.claimant.id === c.id);
  const claimantOf = (c: Claim) => get(claimant, c.data.claimant.id);
  const questionOf = (c: Claim) => get(question, c.data.question.id);

  /** Other questions sharing a cause with q, most shared causes first. */
  const related = (q: Question) => {
    const mine = new Set(q.data.causes.map((r) => r.id));
    return questions
      .filter((o) => o.id !== q.id)
      .map((o) => ({ q: o, shared: o.data.causes.map((r) => r.id).filter((id) => mine.has(id)) }))
      .filter((x) => x.shared.length > 0)
      .sort((a, b) => b.shared.length - a.shared.length)
      .map((x) => ({ q: x.q, shared: x.shared.map((id) => get(cause, id)) }));
  };

  return {
    themes,
    stories,
    questions,
    causes,
    claimants,
    claims,
    sources,
    corrections,
    theme: (id: string) => get(theme, id),
    story: (id: string) => get(story, id),
    question: (id: string) => get(question, id),
    cause: (id: string) => get(cause, id),
    claimant: (id: string) => get(claimant, id),
    source: (id: string) => source.get(id),
    storyOf,
    themesOfStory,
    storiesOfTheme,
    questionsOfStory,
    questionsOfTheme,
    causesOf,
    questionsOfCause,
    causesOfTheme,
    causesOfStory,
    claimsOfQuestion,
    claimsOfClaimant,
    claimantOf,
    questionOf,
    related,
  };
}

export type Graph = Awaited<ReturnType<typeof loadGraph>>;

function uniq<T extends { id: string }>(xs: T[]): T[] {
  const seen = new Set<string>();
  return xs.filter((x) => {
    if (seen.has(x.id)) return false;
    seen.add(x.id);
    return true;
  });
}

/** Colour of a question's number: blue while open, green once called yes, red once called no. */
export function estimateTone(q: Question): "open" | "yes" | "no" | "fact" {
  const e = q.data.estimate;
  if (q.data.fact || e === undefined) return "fact";
  if (e >= 90) return "yes";
  if (e <= 10) return "no";
  return "open";
}

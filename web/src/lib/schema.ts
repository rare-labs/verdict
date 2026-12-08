import { env } from "cloudflare:workers";

/**
 * The Worker sets up its own tables. On first use after a deploy it applies every file in
 * web/migrations the database hasn't seen, and records each one in `d1_migrations`, the same
 * table `wrangler d1 migrations apply` reads and writes, so the two never disagree.
 * A new database needs no manual step.
 */
const files = import.meta.glob<string>("../../migrations/*.sql", {
  query: "?raw",
  import: "default",
  eager: true,
});
const migrations = Object.entries(files)
  .map(([path, sql]) => ({ name: path.slice(path.lastIndexOf("/") + 1), sql }))
  .sort((a, b) => a.name.localeCompare(b.name));

const TABLE = "d1_migrations";

/** Our migrations are plain DDL: no semicolons or "--" inside strings. */
function statements(sql: string): string[] {
  return sql
    .replace(/--.*$/gm, "")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
}

async function applied(db: D1Database): Promise<Set<string>> {
  const { results } = await db.prepare(`SELECT name FROM ${TABLE}`).all<{ name: string }>();
  return new Set(results.map((r) => r.name));
}

async function migrate(db: D1Database): Promise<void> {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS ${TABLE} (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE, applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL)`,
    )
    .run();
  let done = await applied(db);
  for (const m of migrations) {
    if (done.has(m.name)) continue;
    try {
      // A batch is one transaction: the migration and its record land together or not at all.
      await db.batch([
        ...statements(m.sql).map((s) => db.prepare(s)),
        db.prepare(`INSERT INTO ${TABLE} (name) VALUES (?1)`).bind(m.name),
      ]);
    } catch (err) {
      // Another request may have applied it a moment ago.
      done = await applied(db);
      if (!done.has(m.name)) throw err;
    }
  }
}

let ready: Promise<void> | null = null;

/** Resolves once the tables are current. Runs the check once per Worker instance. */
export function ensureSchema(): Promise<void> {
  ready ??= migrate(env.DB).catch((err) => {
    ready = null;
    throw err;
  });
  return ready;
}

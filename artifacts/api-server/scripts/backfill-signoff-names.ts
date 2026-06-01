/**
 * Idempotent backfill for the "Signed Off By" feature on the Order Live screen.
 *
 * For each department sign-off (inlineSignOff team) that has already been
 * signed off (status === "Good to Go") but has no name recorded, populate the
 * `signedBy` field with the predefined department owner below.
 *
 * Safety / idempotency:
 *  - Only rows where status = 'Good to Go' are touched.
 *  - Only rows where signedBy is missing/empty are written (existing names are
 *    preserved; running again is a no-op).
 *  - "N/A" and "Awaiting Sign-Off" statuses are intentionally excluded — those
 *    are not "signed off".
 *
 * Usage:
 *   pnpm --filter @workspace/api-server run backfill:signoff-names
 *
 * The script connects through @workspace/db, so it targets whatever DATABASE_URL
 * the current environment points at (dev locally, production when run there).
 */
import { db } from "@workspace/db";
import { sql } from "drizzle-orm";

const NAME_MAP: Record<string, string> = {
  local: "Gaurav",
  paid: "Mrugesh",
  iso_seo: "Pratik",
  iso_analytics: "Rahul",
  website_qa: "Dhruv",
  design_qa: "Jignesh P",
  content_qa: "Kristi",
  iso_it: "Sai",
};

async function main() {
  let total = 0;
  for (const [teamKey, name] of Object.entries(NAME_MAP)) {
    const result = await db.execute(sql`
      UPDATE sites
      SET data = jsonb_set(
        data,
        ARRAY['inlineSignOff', ${teamKey}, 'signedBy']::text[],
        to_jsonb(${name}::text),
        true
      )
      WHERE data -> 'inlineSignOff' -> ${teamKey} ->> 'status' = 'Good to Go'
        AND COALESCE(data -> 'inlineSignOff' -> ${teamKey} ->> 'signedBy', '') = ''
      RETURNING id
    `);
    const rows = (result as unknown as { rows?: unknown[] }).rows ?? [];
    const count = Array.isArray(rows) ? rows.length : 0;
    total += count;
    console.log(`${teamKey} -> ${name}: ${count} row(s) updated`);
  }
  console.log(`Backfill complete. Total rows updated: ${total}`);
  process.exit(0);
}

main().catch((err) => {
  console.error("Backfill failed:", err);
  process.exit(1);
});

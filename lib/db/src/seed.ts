import { db } from "./index";
import { sitesTable } from "./schema";
import { eq } from "drizzle-orm";
import fs from "fs";

async function seed() {
  const dataPath = process.argv[2] || "/tmp/site_db.json";
  const raw = fs.readFileSync(dataPath, "utf8");
  const DB: Record<string, any[]> = JSON.parse(raw);

  const existing = await db.select().from(sitesTable);
  if (existing.length > 0) {
    console.log(`Database already has ${existing.length} records. Skipping seed.`);
    process.exit(0);
  }

  let total = 0;
  for (const [month, rows] of Object.entries(DB)) {
    for (const row of rows) {
      await db.insert(sitesTable).values({
        month,
        wrikeId: row.wrikeId || "",
        data: row,
      });
      total++;
    }
  }
  console.log(`Seeded ${total} site records.`);
  process.exit(0);
}

seed().catch((e) => {
  console.error("Seed failed:", e);
  process.exit(1);
});

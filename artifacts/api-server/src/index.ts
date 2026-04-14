import app from "./app";
import { logger } from "./lib/logger";
import { db } from "@workspace/db";
import { sitesTable } from "@workspace/db/schema";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

import seedData from "./seed-data.json" with { type: "json" };

async function autoSeed() {
  try {
    const existing = await db.select().from(sitesTable);
    if (existing.length > 0) {
      logger.info({ count: existing.length }, "Database already seeded");
      return;
    }
    const bulkData: Record<string, any[]> = seedData as any;
    let total = 0;
    for (const [month, rows] of Object.entries(bulkData)) {
      for (const row of rows) {
        const clean = { ...row };
        delete clean._id;
        await db.insert(sitesTable).values({
          month,
          wrikeId: row.wrikeId || "",
          data: clean,
        });
        total++;
      }
    }
    logger.info({ total }, "Auto-seeded database");
  } catch (e) {
    logger.error(e, "Auto-seed failed");
  }
}

autoSeed().then(() => {
  app.listen(port, () => {
    logger.info({ port }, "Server listening");
  });
});

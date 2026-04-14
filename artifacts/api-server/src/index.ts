import app from "./app";
import { logger } from "./lib/logger";
import { db } from "@workspace/db";
import { sitesTable } from "@workspace/db/schema";
import fs from "fs";
import path from "path";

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

async function autoSeed() {
  try {
    const existing = await db.select().from(sitesTable);
    if (existing.length > 0) {
      logger.info({ count: existing.length }, "Database already seeded");
      return;
    }
    const seedPath = path.resolve(import.meta.dirname, "seed-data.json");
    if (!fs.existsSync(seedPath)) {
      logger.warn("No seed-data.json found, skipping auto-seed");
      return;
    }
    const raw = fs.readFileSync(seedPath, "utf8");
    const bulkData: Record<string, any[]> = JSON.parse(raw);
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

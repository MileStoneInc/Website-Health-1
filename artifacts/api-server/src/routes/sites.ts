import { Router, type Request, type Response, type NextFunction } from "express";
import { db } from "@workspace/db";
import { sitesTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router = Router();

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers["x-admin-token"];
  if (auth !== "dxpt_admin_key") {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
}

router.get("/sites", async (_req, res) => {
  try {
    const rows = await db.select().from(sitesTable);
    const grouped: Record<string, any[]> = {};
    for (const row of rows) {
      if (!grouped[row.month]) grouped[row.month] = [];
      const record = typeof row.data === "string" ? JSON.parse(row.data) : row.data;
      record._id = row.id;
      grouped[row.month].push(record);
    }
    res.json(grouped);
  } catch (e: any) {
    console.error("GET /sites error:", e);
    res.status(500).json({ error: e.message });
  }
});

router.post("/sites", requireAuth, async (req, res) => {
  try {
    const { month, data } = req.body;
    if (!month || !data) {
      return res.status(400).json({ error: "month and data are required" });
    }
    const [inserted] = await db
      .insert(sitesTable)
      .values({
        month,
        wrikeId: data.wrikeId || "",
        data,
      })
      .returning();
    const record = typeof inserted.data === "string" ? JSON.parse(inserted.data as string) : inserted.data;
    (record as any)._id = inserted.id;
    res.status(201).json(record);
  } catch (e: any) {
    console.error("POST /sites error:", e);
    res.status(500).json({ error: e.message });
  }
});

router.put("/sites/:id", requireAuth, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { month, data } = req.body;
    if (!data) {
      return res.status(400).json({ error: "data is required" });
    }
    const updates: any = { data, wrikeId: data.wrikeId || "" };
    if (month) updates.month = month;
    const [updated] = await db
      .update(sitesTable)
      .set(updates)
      .where(eq(sitesTable.id, id))
      .returning();
    if (!updated) {
      return res.status(404).json({ error: "Site not found" });
    }
    const record = typeof updated.data === "string" ? JSON.parse(updated.data as string) : updated.data;
    (record as any)._id = updated.id;
    res.json(record);
  } catch (e: any) {
    console.error("PUT /sites error:", e);
    res.status(500).json({ error: e.message });
  }
});

router.delete("/sites/:id", requireAuth, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const [deleted] = await db
      .delete(sitesTable)
      .where(eq(sitesTable.id, id))
      .returning();
    if (!deleted) {
      return res.status(404).json({ error: "Site not found" });
    }
    res.json({ success: true });
  } catch (e: any) {
    console.error("DELETE /sites error:", e);
    res.status(500).json({ error: e.message });
  }
});

router.post("/seed", requireAuth, async (req, res) => {
  try {
    const existing = await db.select().from(sitesTable);
    if (existing.length > 0) {
      return res.json({ message: "Database already has " + existing.length + " records. Skipping seed.", skipped: true });
    }
    const bulkData: Record<string, any[]> = req.body;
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
    res.json({ message: "Seeded " + total + " records", total });
  } catch (e: any) {
    console.error("POST /seed error:", e);
    res.status(500).json({ error: e.message });
  }
});

export default router;

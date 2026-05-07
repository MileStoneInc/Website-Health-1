import { Router, type Request, type Response, type NextFunction } from "express";
import { db } from "@workspace/db";
import { ordersTable } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";

const router = Router();

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers["x-admin-token"];
  if (auth !== "dxpt_admin_key") {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
}

router.get("/orders", async (_req, res) => {
  try {
    const rows = await db.select().from(ordersTable).orderBy(desc(ordersTable.id));
    const out = rows.map((row) => {
      const record =
        typeof row.data === "string" ? JSON.parse(row.data) : (row.data as any) || {};
      return {
        ...record,
        _id: row.id,
        customerName: row.customerName,
        industry: row.industry,
        phase: row.phase,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      };
    });
    res.json(out);
  } catch (e: any) {
    console.error("GET /orders error:", e);
    res.status(500).json({ error: e.message });
  }
});

router.post("/orders", requireAuth, async (req, res) => {
  try {
    const { customerName, industry, phase, data } = req.body || {};
    if (!customerName) {
      res.status(400).json({ error: "customerName is required" });
      return;
    }
    const [inserted] = await db
      .insert(ordersTable)
      .values({
        customerName,
        industry: industry || "",
        phase: phase || "Contract Signed",
        data: data || {},
      })
      .returning();
    const record =
      typeof inserted.data === "string"
        ? JSON.parse(inserted.data as string)
        : (inserted.data as any) || {};
    res.status(201).json({
      ...record,
      _id: inserted.id,
      customerName: inserted.customerName,
      industry: inserted.industry,
      phase: inserted.phase,
      createdAt: inserted.createdAt,
      updatedAt: inserted.updatedAt,
    });
  } catch (e: any) {
    console.error("POST /orders error:", e);
    res.status(500).json({ error: e.message });
  }
});

router.put("/orders/:id", requireAuth, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { customerName, industry, phase, data } = req.body || {};
    const updates: any = { updatedAt: new Date() };
    if (customerName != null) updates.customerName = customerName;
    if (industry != null) updates.industry = industry;
    if (phase != null) updates.phase = phase;
    if (data != null) updates.data = data;
    const [updated] = await db
      .update(ordersTable)
      .set(updates)
      .where(eq(ordersTable.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: "Order not found" });
      return;
    }
    const record =
      typeof updated.data === "string"
        ? JSON.parse(updated.data as string)
        : (updated.data as any) || {};
    res.json({
      ...record,
      _id: updated.id,
      customerName: updated.customerName,
      industry: updated.industry,
      phase: updated.phase,
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt,
    });
  } catch (e: any) {
    console.error("PUT /orders error:", e);
    res.status(500).json({ error: e.message });
  }
});

router.delete("/orders/:id", requireAuth, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const [deleted] = await db
      .delete(ordersTable)
      .where(eq(ordersTable.id, id))
      .returning();
    if (!deleted) {
      res.status(404).json({ error: "Order not found" });
      return;
    }
    res.json({ success: true });
  } catch (e: any) {
    console.error("DELETE /orders error:", e);
    res.status(500).json({ error: e.message });
  }
});

export default router;

import { Router, type Request, type Response, type NextFunction } from "express";
import { db } from "@workspace/db";
import { sitesTable } from "@workspace/db/schema";
import { eq, sql } from "drizzle-orm";

const router = Router();

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers["x-admin-token"];
  if (auth !== "dxpt_admin_key") {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
}

type SignOffScope = "inline" | "modal";
type SignOffPatch = {
  scope: SignOffScope;
  teamKey: string;
  field: "status" | "signedBy" | "remarks";
  value: string;
};

const VALID_FIELDS = new Set(["status", "signedBy", "remarks"]);
const VALID_SCOPES = new Set<SignOffScope>(["inline", "modal"]);
const KEY_RE = /^[A-Za-z0-9_]+$/;

function rootKeyForScope(scope: SignOffScope): string {
  return scope === "inline" ? "inlineSignOff" : "signOff";
}

router.patch(
  "/sites/:id/signoff",
  requireAuth,
  async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (Number.isNaN(id)) {
        return res.status(400).json({ error: "invalid site id" });
      }

      const body: unknown = req.body ?? {};
      const rawUpdates: unknown = (() => {
        if (typeof body !== "object" || body === null) return null;
        const b = body as { updates?: unknown; update?: unknown };
        if (Array.isArray(b.updates)) return b.updates;
        if (b.update && typeof b.update === "object") return [b.update];
        return null;
      })();

      if (!rawUpdates || rawUpdates.length === 0) {
        return res
          .status(400)
          .json({ error: "updates array (or update object) is required" });
      }

      const updates: SignOffPatch[] = [];
      for (const raw of rawUpdates) {
        if (!raw || typeof raw !== "object") {
          return res.status(400).json({ error: "invalid update entry" });
        }
        const u = raw as Record<string, unknown>;
        if (typeof u.scope !== "string" || !VALID_SCOPES.has(u.scope as SignOffScope)) {
          return res.status(400).json({ error: "invalid scope" });
        }
        if (typeof u.teamKey !== "string" || !KEY_RE.test(u.teamKey)) {
          return res.status(400).json({ error: "invalid teamKey" });
        }
        if (typeof u.field !== "string" || !VALID_FIELDS.has(u.field)) {
          return res.status(400).json({ error: "invalid field" });
        }
        if (typeof u.value !== "string") {
          return res.status(400).json({ error: "value must be a string" });
        }
        if (u.value.length > 500) {
          return res.status(400).json({ error: "value too long" });
        }
        updates.push({
          scope: u.scope as SignOffScope,
          teamKey: u.teamKey,
          field: u.field as "status" | "signedBy" | "remarks",
          value: u.value,
        });
      }

      // Atomically apply each patch using jsonb_set so concurrent updates
      // to *different* keys never overwrite each other. We do a single
      // SQL UPDATE per request that nests jsonb_set calls so the entire
      // batch is one atomic statement (and naturally one transaction).
      const updated = await db.transaction(async (tx) => {
        // Ensure root keys exist with at least an empty object so jsonb_set
        // with create_missing=true on deeper paths works predictably.
        const rootKeys = Array.from(
          new Set(updates.map((u) => rootKeyForScope(u.scope))),
        );
        for (const root of rootKeys) {
          await tx.execute(sql`
            UPDATE sites
            SET data = jsonb_set(
              COALESCE(data, '{}'::jsonb),
              ARRAY[${root}]::text[],
              COALESCE(data -> ${root}, '{}'::jsonb),
              true
            )
            WHERE id = ${id}
          `);
        }

        // Ensure each team object exists
        for (const u of updates) {
          const root = rootKeyForScope(u.scope);
          await tx.execute(sql`
            UPDATE sites
            SET data = jsonb_set(
              data,
              ARRAY[${root}, ${u.teamKey}]::text[],
              COALESCE(data -> ${root} -> ${u.teamKey}, '{}'::jsonb),
              true
            )
            WHERE id = ${id}
          `);
        }

        // Apply the actual field writes
        for (const u of updates) {
          const root = rootKeyForScope(u.scope);
          await tx.execute(sql`
            UPDATE sites
            SET data = jsonb_set(
              data,
              ARRAY[${root}, ${u.teamKey}, ${u.field}]::text[],
              to_jsonb(${u.value}::text),
              true
            )
            WHERE id = ${id}
          `);
        }

        const [row] = await tx
          .select()
          .from(sitesTable)
          .where(eq(sitesTable.id, id));
        return row;
      });

      if (!updated) {
        return res.status(404).json({ error: "Site not found" });
      }

      const data: unknown =
        typeof updated.data === "string"
          ? JSON.parse(updated.data)
          : updated.data;
      const record =
        data && typeof data === "object"
          ? { ...(data as Record<string, unknown>), _id: updated.id }
          : { _id: updated.id };
      res.json({ success: true, site: record });
    } catch (e: unknown) {
      console.error("PATCH /sites/:id/signoff error:", e);
      const message = e instanceof Error ? e.message : "internal error";
      res.status(500).json({ error: message });
    }
  },
);

export default router;

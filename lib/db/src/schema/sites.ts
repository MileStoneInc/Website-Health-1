import { pgTable, serial, text, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const sitesTable = pgTable("sites", {
  id: serial("id").primaryKey(),
  month: text("month").notNull(),
  wrikeId: text("wrike_id").notNull(),
  data: jsonb("data").notNull(),
});

export const insertSiteSchema = createInsertSchema(sitesTable).omit({ id: true });
export type InsertSite = z.infer<typeof insertSiteSchema>;
export type Site = typeof sitesTable.$inferSelect;

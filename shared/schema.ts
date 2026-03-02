import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const identifications = pgTable("identifications", {
  id: serial("id").primaryKey(),
  imageUrl: text("image_url").notNull(),
  result: text("result").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertIdentificationSchema = createInsertSchema(identifications).omit({ id: true, createdAt: true });

export type Identification = typeof identifications.$inferSelect;
export type InsertIdentification = z.infer<typeof insertIdentificationSchema>;

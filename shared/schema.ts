import { sql } from "drizzle-orm";
import { pgTable, text, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Program types from Airtable
export interface Program {
  id: string;
  name: string;
  field: string;
  gradeLevel: string[];
  location: string;
  mode?: string;
  dates: string;
  cost: string;
  description: string;
  link: string;
  image?: string;
  duration?: string;
}

export const programSchema = z.object({
  id: z.string(),
  name: z.string(),
  field: z.string(),
  gradeLevel: z.array(z.string()),
  location: z.string(),
  dates: z.string(),
  cost: z.string(),
  description: z.string(),
  link: z.string(),
  image: z.string().optional(),
  mode: z.string().optional(),
  duration: z.string().optional(),
});

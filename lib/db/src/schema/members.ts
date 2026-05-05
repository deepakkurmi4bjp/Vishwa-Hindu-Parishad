import { pgTable, text, uuid, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const membersTable = pgTable("members", {
  id: uuid("id").primaryKey(),
  name: text("name").notNull(),
  address: text("address").notNull(),
  mobile: text("mobile").notNull(),
  membershipNumber: text("membership_number").notNull().unique(),
  designation: text("designation"),
  workplace: text("workplace"),
  photoUrl: text("photo_url"),
  status: text("status").notNull().default("active"),
  hash: text("hash").notNull(),
  qrData: text("qr_data").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertMemberSchema = createInsertSchema(membersTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertMember = z.infer<typeof insertMemberSchema>;
export type Member = typeof membersTable.$inferSelect;

import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const prayers = pgTable("prayers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull(),
  userName: text("user_name").notNull(),
  content: text("content").notNull(),
  channelId: text("channel_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  isActive: boolean("is_active").default(true).notNull(),
});

export const botActivity = pgTable("bot_activity", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  action: text("action").notNull(),
  userId: text("user_id"),
  channelId: text("channel_id"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const botStats = pgTable("bot_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  totalPrayers: integer("total_prayers").default(0).notNull(),
  activeUsers: integer("active_users").default(0).notNull(),
  commandsUsed: integer("commands_used").default(0).notNull(),
  serverGuilds: integer("server_guilds").default(0).notNull(),
  lastUpdated: timestamp("last_updated").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertPrayerSchema = createInsertSchema(prayers).pick({
  userId: true,
  userName: true,
  content: true,
  channelId: true,
});

export const insertBotActivitySchema = createInsertSchema(botActivity).pick({
  action: true,
  userId: true,
  channelId: true,
});

export const insertBotStatsSchema = createInsertSchema(botStats).pick({
  totalPrayers: true,
  activeUsers: true,
  commandsUsed: true,
  serverGuilds: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertPrayer = z.infer<typeof insertPrayerSchema>;
export type Prayer = typeof prayers.$inferSelect;
export type InsertBotActivity = z.infer<typeof insertBotActivitySchema>;
export type BotActivity = typeof botActivity.$inferSelect;
export type InsertBotStats = z.infer<typeof insertBotStatsSchema>;
export type BotStats = typeof botStats.$inferSelect;

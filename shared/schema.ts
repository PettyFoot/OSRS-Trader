import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const items = pgTable("items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  gameId: integer("game_id").notNull().unique(),
  name: text("name").notNull(),
  type: text("type").notNull(), // P2P, F2P
  category: text("category").notNull(), // Weapons, Armor, Resources, etc.
  buyLimit: integer("buy_limit"),
  buyPrice: decimal("buy_price"),
  sellPrice: decimal("sell_price"),
  margin: decimal("margin"),
  icon: text("icon").notNull(), // Icon identifier for UI
  lastUpdated: timestamp("last_updated").defaultNow(),
});

export const marketStats = pgTable("market_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  totalItems: integer("total_items").notNull(),
  activeTraders: integer("active_traders").notNull(),
  totalVolume: text("total_volume").notNull(),
  marketStatus: text("market_status").notNull(),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

export const favorites = pgTable("favorites", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  itemId: varchar("item_id").notNull().references(() => items.id),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertItemSchema = createInsertSchema(items).omit({
  id: true,
  lastUpdated: true,
});

export const insertMarketStatsSchema = createInsertSchema(marketStats).omit({
  id: true,
  lastUpdated: true,
});

export const insertFavoriteSchema = createInsertSchema(favorites).omit({
  id: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertItem = z.infer<typeof insertItemSchema>;
export type Item = typeof items.$inferSelect;
export type InsertMarketStats = z.infer<typeof insertMarketStatsSchema>;
export type MarketStats = typeof marketStats.$inferSelect;
export type InsertFavorite = z.infer<typeof insertFavoriteSchema>;
export type Favorite = typeof favorites.$inferSelect;

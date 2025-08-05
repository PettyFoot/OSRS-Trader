import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  text,
  varchar,
  integer,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const items = pgTable("items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  gameId: integer("game_id").notNull().unique(),
  name: text("name").notNull(),
  examine: text("examine"),
  members: boolean("members").notNull().default(false),
  limit: integer("limit"),
  value: integer("value"),
  highalch: integer("highalch"),
  lowalch: integer("lowalch"),
  icon: text("icon").notNull(),
  // Price data from API
  avgHighPrice: integer("avg_high_price"), // buy price
  highPriceVolume: integer("high_price_volume"), // buy volume
  avgLowPrice: integer("avg_low_price"), // sell price
  lowPriceVolume: integer("low_price_volume"), // sell volume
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

export const apiCalls = pgTable("api_calls", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id), // null for anonymous calls
  endpoint: text("endpoint").notNull(),
  method: text("method").notNull(),
  userAgent: text("user_agent"),
  ipAddress: text("ip_address"),
  responseStatus: integer("response_status"),
  responseTime: integer("response_time"), // in milliseconds
  timestamp: timestamp("timestamp").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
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

export const insertApiCallSchema = createInsertSchema(apiCalls).omit({
  id: true,
  timestamp: true,
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertItem = z.infer<typeof insertItemSchema>;
export type Item = typeof items.$inferSelect;
export type InsertMarketStats = z.infer<typeof insertMarketStatsSchema>;
export type MarketStats = typeof marketStats.$inferSelect;
export type InsertFavorite = z.infer<typeof insertFavoriteSchema>;
export type Favorite = typeof favorites.$inferSelect;
export type InsertApiCall = z.infer<typeof insertApiCallSchema>;
export type ApiCall = typeof apiCalls.$inferSelect;

// Utility functions
export function formatNumber(num: number | null | undefined): string {
  if (num === null || num === undefined) return 'N/A';
  return num.toLocaleString();
}

export function calculateMargin(buyPrice: number | null | undefined, sellPrice: number | null | undefined): string {
  if (!buyPrice || !sellPrice) return 'N/A';
  
  // If buy and sell prices are the same, margin is 0 unless sell price > 100
  if (buyPrice === sellPrice) {
    return sellPrice > 100 ? '0' : '0';
  }
  
  // Calculate margin with proper tax logic
  let margin: number;
  if (sellPrice > 100) {
    // Apply 2% Grand Exchange tax for items selling over 100 GP
    const taxAdjustedSellPrice = sellPrice * 0.98;
    margin = taxAdjustedSellPrice - buyPrice;
  } else {
    // No tax for items selling at or under 100 GP
    margin = sellPrice - buyPrice;
  }
  
  return formatNumber(Math.round(margin));
}

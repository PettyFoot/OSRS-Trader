import { type User, type InsertUser, type UpsertUser, type Item, type InsertItem, type MarketStats, type InsertMarketStats, type Favorite, type InsertFavorite, type ApiCall, type InsertApiCall } from "@shared/schema";
import { randomUUID } from "crypto";
import { osrsApi } from "./osrs-api";
import { db } from "./db";
import { users, items, marketStats, favorites, apiCalls } from "@shared/schema";
import { eq, sql, desc, ilike, and, gte, lte, isNotNull } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  getItems(filters?: {
    search?: string;
    members?: boolean;
    minPrice?: number;
    maxPrice?: number;
    minMargin?: number;
  }): Promise<Item[]>;
  refreshItemData(): Promise<void>;
  getItem(id: string): Promise<Item | undefined>;
  createItem(item: InsertItem): Promise<Item>;
  updateItem(id: string, item: Partial<InsertItem>): Promise<Item | undefined>;
  
  getMarketStats(): Promise<MarketStats | undefined>;
  updateMarketStats(stats: InsertMarketStats): Promise<MarketStats>;
  
  getFavorites(userId: string): Promise<Favorite[]>;
  addFavorite(favorite: InsertFavorite): Promise<Favorite>;
  removeFavorite(userId: string, itemId: string): Promise<boolean>;
  
  logApiCall(apiCall: InsertApiCall): Promise<ApiCall>;
  getApiCallStats(): Promise<{ totalCalls: number; todayCalls: number; uniqueUsers: number }>;
}

export class DatabaseStorage implements IStorage {
  private initialized = false;
  private dataRefreshInterval: NodeJS.Timeout | null = null;

  constructor() {
    // Initialize async in background
    this.initializeData().catch(error => {
      console.error("Failed to initialize OSRS data:", error);
    });
    
    // Set up hourly data refresh
    this.setupDataRefresh();
  }

  private setupDataRefresh() {
    // Refresh data every hour (3600000 ms)
    this.dataRefreshInterval = setInterval(async () => {
      console.log("Refreshing OSRS data (hourly update)...");
      await this.refreshItemData();
    }, 3600000);
  }

  private async initializeData() {
    try {
      // Check if we already have data
      const existingItems = await db.select().from(items).limit(1);
      if (existingItems.length === 0) {
        console.log("No existing data found, fetching fresh OSRS data...");
        await this.refreshItemData();
      } else {
        console.log("Found existing data in database");
      }
      this.initialized = true;
    } catch (error) {
      console.error("Error initializing OSRS data:", error);
    }
  }

  async refreshItemData(): Promise<void> {
    try {
      console.log("Fetching OSRS data...");
      const osrsItems = await osrsApi.fetchItemsWithPrices();
      
      // Clear existing data
      await db.delete(items);
      await db.delete(marketStats);
      
      console.log(`Processing ${osrsItems.length} items...`);
      
      // Insert items in batches
      const batchSize = 100;
      for (let i = 0; i < osrsItems.length; i += batchSize) {
        const batch = osrsItems.slice(i, i + batchSize);
        const itemsToInsert = batch.map((osrsItem) => ({
          gameId: osrsItem.id,
          name: osrsItem.name,
          examine: osrsItem.examine,
          members: osrsItem.members,
          limit: osrsItem.limit,
          value: osrsItem.value,
          highalch: osrsItem.highalch,
          lowalch: osrsItem.lowalch,
          icon: osrsItem.icon,
          avgHighPrice: osrsItem.avgHighPrice || null,
          highPriceVolume: osrsItem.highPriceVolume || null,
          avgLowPrice: osrsItem.avgLowPrice || null,
          lowPriceVolume: osrsItem.lowPriceVolume || null,
          lastUpdated: new Date(),
        }));
        
        await db.insert(items).values(itemsToInsert);
      }

      // Calculate and store market stats
      const totalItems = osrsItems.length;
      const itemsWithPrices = osrsItems.filter(item => item.avgHighPrice || item.avgLowPrice);
      const totalVolume = itemsWithPrices.reduce((sum, item) => {
        const volume = (item.highPriceVolume || 0) + (item.lowPriceVolume || 0);
        return sum + volume;
      }, 0);

      await db.insert(marketStats).values({
        totalItems,
        activeTraders: 24891,
        marketStatus: "Healthy",
        totalVolume: `${(totalVolume / 1000000).toFixed(1)}M GP`,
        lastUpdated: new Date(),
      });

      console.log(`Loaded ${totalItems} items from OSRS API`);
    } catch (error) {
      console.error("Failed to fetch OSRS data:", error);
      // Don't throw - let the app continue
    }
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getItems(filters?: {
    search?: string;
    members?: boolean;
    minPrice?: number;
    maxPrice?: number;
    minMargin?: number;
  }): Promise<Item[]> {
    const conditions = [
      // Filter out items without valid buy and sell prices
      isNotNull(items.avgHighPrice),
      isNotNull(items.avgLowPrice)
    ];

    if (filters) {
      if (filters.search) {
        conditions.push(ilike(items.name, `%${filters.search}%`));
      }
      
      if (filters.members !== undefined) {
        conditions.push(eq(items.members, filters.members));
      }
      
      if (filters.minPrice !== undefined) {
        conditions.push(gte(items.avgHighPrice, filters.minPrice));
      }
      
      if (filters.maxPrice !== undefined) {
        conditions.push(lte(items.avgHighPrice, filters.maxPrice));
      }
    }

    let result: Item[] = await db.select().from(items).where(and(...conditions)).orderBy(desc(items.avgHighPrice));

    // Apply margin filter in memory since it requires calculation
    if (filters?.minMargin !== undefined) {
      result = result.filter(item => {
        if (!item.avgHighPrice || !item.avgLowPrice) return false;
        
        // Use the same margin calculation logic as in other parts of the app
        // If buy and sell prices are the same, margin is 0 unless sell price > 100
        if (item.avgLowPrice === item.avgHighPrice) {
          const margin = item.avgHighPrice > 100 ? 0 : 0;
          return margin >= filters.minMargin!;
        }
        
        // Calculate margin with proper tax logic
        let margin: number;
        if (item.avgHighPrice > 100) {
          // Apply 2% Grand Exchange tax for items selling over 100 GP
          const taxAdjustedSellPrice = item.avgHighPrice * 0.98;
          margin = taxAdjustedSellPrice - item.avgLowPrice;
        } else {
          // No tax for items selling at or under 100 GP
          margin = item.avgHighPrice - item.avgLowPrice;
        }
        
        return margin >= filters.minMargin!;
      });
    }

    return result;
  }

  async getItem(id: string): Promise<Item | undefined> {
    const [item] = await db.select().from(items).where(eq(items.id, id));
    return item || undefined;
  }

  async createItem(insertItem: InsertItem): Promise<Item> {
    const [item] = await db.insert(items).values(insertItem).returning();
    return item;
  }

  async updateItem(id: string, updateData: Partial<InsertItem>): Promise<Item | undefined> {
    const [item] = await db.update(items).set(updateData).where(eq(items.id, id)).returning();
    return item || undefined;
  }

  async getMarketStats(): Promise<MarketStats | undefined> {
    const [stats] = await db.select().from(marketStats).orderBy(desc(marketStats.lastUpdated)).limit(1);
    return stats || undefined;
  }

  async updateMarketStats(insertStats: InsertMarketStats): Promise<MarketStats> {
    const [stats] = await db.insert(marketStats).values(insertStats).returning();
    return stats;
  }

  async getFavorites(userId: string): Promise<Favorite[]> {
    return await db.select().from(favorites).where(eq(favorites.userId, userId));
  }

  async addFavorite(insertFavorite: InsertFavorite): Promise<Favorite> {
    const [favorite] = await db.insert(favorites).values(insertFavorite).returning();
    return favorite;
  }

  async removeFavorite(userId: string, itemId: string): Promise<boolean> {
    const result = await db.delete(favorites).where(
      and(eq(favorites.userId, userId), eq(favorites.itemId, itemId))
    );
    return (result.rowCount || 0) > 0;
  }

  async logApiCall(insertApiCall: InsertApiCall): Promise<ApiCall> {
    const [apiCall] = await db.insert(apiCalls).values(insertApiCall).returning();
    return apiCall;
  }

  async getApiCallStats(): Promise<{ totalCalls: number; todayCalls: number; uniqueUsers: number }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [totalCallsResult] = await db.select({ count: sql<number>`count(*)` }).from(apiCalls);
    const [todayCallsResult] = await db.select({ count: sql<number>`count(*)` }).from(apiCalls).where(gte(apiCalls.timestamp, today));
    const [uniqueUsersResult] = await db.select({ count: sql<number>`count(distinct ${apiCalls.userId})` }).from(apiCalls).where(isNotNull(apiCalls.userId));

    return {
      totalCalls: totalCallsResult.count || 0,
      todayCalls: todayCallsResult.count || 0,
      uniqueUsers: uniqueUsersResult.count || 0,
    };
  }
}

export const storage = new DatabaseStorage();
import { type User, type InsertUser, type Item, type InsertItem, type MarketStats, type InsertMarketStats, type Favorite, type InsertFavorite } from "@shared/schema";
import { randomUUID } from "crypto";
import { osrsApi } from "./osrs-api";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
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
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private items: Map<string, Item>;
  private marketStats: MarketStats | undefined;
  private favorites: Map<string, Favorite>;

  constructor() {
    this.users = new Map();
    this.items = new Map();
    this.favorites = new Map();
    // Initialize async in background
    this.initializeData().catch(error => {
      console.error("Failed to initialize OSRS data:", error);
    });
  }

  private async initializeData() {
    // Initialize market stats
    this.marketStats = {
      id: randomUUID(),
      totalItems: 4296,
      activeTraders: 24891,
      totalVolume: "2.4B GP",
      marketStatus: "Healthy",
      lastUpdated: new Date(),
    };

    // Load real OSRS data
    await this.refreshItemData();
  }

  async refreshItemData(): Promise<void> {
    try {
      console.log("Fetching OSRS data...");
      const osrsItems = await osrsApi.fetchItemsWithPrices();
      
      // Clear existing items
      this.items.clear();
      
      // Convert OSRS items to our format and store them
      osrsItems.forEach(osrsItem => {
        const item: Item = {
          id: randomUUID(),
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
        };
        this.items.set(item.id, item);
      });

      // Update market stats with real data
      const totalItems = this.items.size;
      const itemsWithPrices = Array.from(this.items.values()).filter(item => item.avgHighPrice || item.avgLowPrice);
      const totalVolume = itemsWithPrices.reduce((sum, item) => {
        const volume = (item.highPriceVolume || 0) + (item.lowPriceVolume || 0);
        return sum + volume;
      }, 0);

      this.marketStats = {
        id: this.marketStats?.id || randomUUID(),
        activeTraders: this.marketStats?.activeTraders || 24891,
        marketStatus: this.marketStats?.marketStatus || "Healthy",
        totalItems,
        totalVolume: `${(totalVolume / 1000000).toFixed(1)}M GP`,
        lastUpdated: new Date(),
      };

      console.log(`Loaded ${totalItems} items from OSRS API`);
    } catch (error) {
      console.error("Failed to fetch OSRS data:", error);
      // Don't throw - let the app continue with empty data
    }
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getItems(filters?: {
    search?: string;
    members?: boolean;
    minPrice?: number;
    maxPrice?: number;
    minMargin?: number;
  }): Promise<Item[]> {
    let items = Array.from(this.items.values());

    if (filters) {
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        items = items.filter(item => 
          item.name.toLowerCase().includes(searchLower) ||
          (item.examine && item.examine.toLowerCase().includes(searchLower))
        );
      }
      
      if (filters.members !== undefined) {
        items = items.filter(item => item.members === filters.members);
      }
      
      if (filters.minPrice !== undefined) {
        items = items.filter(item => 
          item.avgLowPrice && item.avgLowPrice >= filters.minPrice!
        );
      }
      
      if (filters.maxPrice !== undefined) {
        items = items.filter(item => 
          item.avgHighPrice && item.avgHighPrice <= filters.maxPrice!
        );
      }
      
      if (filters.minMargin !== undefined) {
        items = items.filter(item => {
          if (!item.avgHighPrice || !item.avgLowPrice) return false;
          const margin = item.avgHighPrice - item.avgLowPrice;
          return margin >= filters.minMargin!;
        });
      }
    }

    // Filter out items without price data for better UX
    return items.filter(item => item.avgHighPrice || item.avgLowPrice);
  }

  async getItem(id: string): Promise<Item | undefined> {
    return this.items.get(id);
  }

  async createItem(item: InsertItem): Promise<Item> {
    const id = randomUUID();
    const newItem: Item = { 
      ...item, 
      id,
      lastUpdated: new Date(),
    };
    this.items.set(id, newItem);
    return newItem;
  }

  async updateItem(id: string, item: Partial<InsertItem>): Promise<Item | undefined> {
    const existingItem = this.items.get(id);
    if (!existingItem) return undefined;
    
    const updatedItem: Item = { 
      ...existingItem, 
      ...item,
      lastUpdated: new Date(),
    };
    this.items.set(id, updatedItem);
    return updatedItem;
  }

  async getMarketStats(): Promise<MarketStats | undefined> {
    return this.marketStats;
  }

  async updateMarketStats(stats: InsertMarketStats): Promise<MarketStats> {
    this.marketStats = {
      id: this.marketStats?.id || randomUUID(),
      ...stats,
      lastUpdated: new Date(),
    };
    return this.marketStats;
  }

  async getFavorites(userId: string): Promise<Favorite[]> {
    return Array.from(this.favorites.values()).filter(
      favorite => favorite.userId === userId
    );
  }

  async addFavorite(favorite: InsertFavorite): Promise<Favorite> {
    const id = randomUUID();
    const newFavorite: Favorite = { ...favorite, id };
    this.favorites.set(id, newFavorite);
    return newFavorite;
  }

  async removeFavorite(userId: string, itemId: string): Promise<boolean> {
    for (const [id, favorite] of Array.from(this.favorites.entries())) {
      if (favorite.userId === userId && favorite.itemId === itemId) {
        this.favorites.delete(id);
        return true;
      }
    }
    return false;
  }
}

export const storage = new MemStorage();

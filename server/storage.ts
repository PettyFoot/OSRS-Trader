import { type User, type InsertUser, type Item, type InsertItem, type MarketStats, type InsertMarketStats, type Favorite, type InsertFavorite } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getItems(filters?: {
    search?: string;
    type?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    minMargin?: number;
  }): Promise<Item[]>;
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
    this.initializeData();
  }

  private initializeData() {
    // Initialize market stats
    this.marketStats = {
      id: randomUUID(),
      totalItems: 4296,
      activeTraders: 24891,
      totalVolume: "2.4B GP",
      marketStatus: "Healthy",
      lastUpdated: new Date(),
    };

    // Initialize sample items
    const sampleItems: InsertItem[] = [
      {
        gameId: 10364,
        name: "3rd age amulet",
        type: "P2P",
        category: "Jewelry",
        buyLimit: 8,
        buyPrice: null,
        sellPrice: null,
        margin: null,
        icon: "shield-alt",
      },
      {
        gameId: 10362,
        name: "3rd age axe",
        type: "P2P",
        category: "Weapons",
        buyLimit: 40,
        buyPrice: null,
        sellPrice: null,
        margin: null,
        icon: "hammer",
      },
      {
        gameId: 10366,
        name: "3rd age bow",
        type: "P2P",
        category: "Weapons",
        buyLimit: 8,
        buyPrice: null,
        sellPrice: null,
        margin: null,
        icon: "bow-arrow",
      },
      {
        gameId: 10368,
        name: "3rd age cloak",
        type: "P2P",
        category: "Armor",
        buyLimit: 8,
        buyPrice: null,
        sellPrice: null,
        margin: null,
        icon: "user-shield",
      },
      {
        gameId: 23285,
        name: "3rd age druidic cloak",
        type: "P2P",
        category: "Armor",
        buyLimit: 8,
        buyPrice: null,
        sellPrice: null,
        margin: null,
        icon: "tshirt",
      },
      {
        gameId: 23283,
        name: "3rd age druidic robe bottoms",
        type: "P2P",
        category: "Armor",
        buyLimit: 4,
        buyPrice: null,
        sellPrice: null,
        margin: null,
        icon: "socks",
      },
      {
        gameId: 23281,
        name: "3rd age druidic robe top",
        type: "P2P",
        category: "Armor",
        buyLimit: 4,
        buyPrice: null,
        sellPrice: null,
        margin: null,
        icon: "shirt",
      },
      {
        gameId: 23279,
        name: "3rd age druidic staff",
        type: "P2P",
        category: "Weapons",
        buyLimit: 8,
        buyPrice: null,
        sellPrice: null,
        margin: null,
        icon: "magic",
      },
      {
        gameId: 13241,
        name: "3rd age felling axe",
        type: "P2P",
        category: "Tools",
        buyLimit: null,
        buyPrice: null,
        sellPrice: null,
        margin: null,
        icon: "axe",
      },
    ];

    sampleItems.forEach(item => {
      this.createItem(item);
    });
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
    type?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    minMargin?: number;
  }): Promise<Item[]> {
    let items = Array.from(this.items.values());

    if (filters) {
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        items = items.filter(item => 
          item.name.toLowerCase().includes(searchLower)
        );
      }
      
      if (filters.type && filters.type !== "All") {
        items = items.filter(item => item.type === filters.type);
      }
      
      if (filters.category && filters.category !== "All") {
        items = items.filter(item => item.category === filters.category);
      }
      
      if (filters.minPrice !== undefined) {
        items = items.filter(item => 
          item.buyPrice && parseFloat(item.buyPrice) >= filters.minPrice!
        );
      }
      
      if (filters.maxPrice !== undefined) {
        items = items.filter(item => 
          item.buyPrice && parseFloat(item.buyPrice) <= filters.maxPrice!
        );
      }
      
      if (filters.minMargin !== undefined) {
        items = items.filter(item => 
          item.margin && parseFloat(item.margin) >= filters.minMargin!
        );
      }
    }

    return items;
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
    for (const [id, favorite] of this.favorites.entries()) {
      if (favorite.userId === userId && favorite.itemId === itemId) {
        this.favorites.delete(id);
        return true;
      }
    }
    return false;
  }
}

export const storage = new MemStorage();

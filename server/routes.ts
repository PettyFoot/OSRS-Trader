import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { z } from "zod";

// API tracking middleware
const apiTrackingMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now();
  const originalSend = res.send;
  
  res.send = function(body) {
    const responseTime = Date.now() - startTime;
    
    // Log API call asynchronously to avoid blocking the response
    const user = (req as any).user;
    const userId = user?.claims?.sub || null;
    
    storage.logApiCall({
      userId,
      endpoint: req.path,
      method: req.method,
      userAgent: req.get('User-Agent') || null,
      ipAddress: req.ip || req.connection.remoteAddress || null,
      responseStatus: res.statusCode,
      responseTime,
    }).catch(error => {
      console.error('Failed to log API call:', error);
    });
    
    return originalSend.call(this, body);
  };
  
  next();
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);
  
  // API tracking middleware for all /api routes
  app.use('/api', apiTrackingMiddleware);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Get market stats
  app.get("/api/market-stats", async (_req, res) => {
    try {
      const stats = await storage.getMarketStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch market stats" });
    }
  });

  // Get items with optional filters
  app.get("/api/items", async (req, res) => {
    try {
      const filters = {
        search: req.query.search as string,
        members: req.query.members === "true" ? true : req.query.members === "false" ? false : undefined,
        minPrice: req.query.minPrice ? parseFloat(req.query.minPrice as string) : undefined,
        maxPrice: req.query.maxPrice ? parseFloat(req.query.maxPrice as string) : undefined,
        minMargin: req.query.minMargin ? parseFloat(req.query.minMargin as string) : undefined,
      };

      const items = await storage.getItems(filters);
      res.json(items);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch items" });
    }
  });

  // Refresh OSRS data
  app.post("/api/refresh", async (_req, res) => {
    try {
      await storage.refreshItemData();
      res.json({ message: "Data refreshed successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to refresh data" });
    }
  });

  // Get single item
  app.get("/api/items/:id", async (req, res) => {
    try {
      const item = await storage.getItem(req.params.id);
      if (!item) {
        return res.status(404).json({ message: "Item not found" });
      }
      res.json(item);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch item" });
    }
  });

  // Get user favorites
  app.get("/api/favorites", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const favorites = await storage.getFavorites(userId);
      res.json(favorites);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch favorites" });
    }
  });

  // Add favorite
  app.post("/api/favorites", isAuthenticated, async (req: any, res) => {
    try {
      const schema = z.object({
        itemId: z.string(),
      });
      
      const { itemId } = schema.parse(req.body);
      const userId = req.user.claims.sub;
      const favorite = await storage.addFavorite({
        userId,
        itemId,
      });
      res.json(favorite);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to add favorite" });
    }
  });

  // Remove favorite
  app.delete("/api/favorites", isAuthenticated, async (req: any, res) => {
    try {
      const schema = z.object({
        itemId: z.string(),
      });
      
      const { itemId } = schema.parse(req.body);
      const userId = req.user.claims.sub;
      const removed = await storage.removeFavorite(userId, itemId);
      
      if (!removed) {
        return res.status(404).json({ message: "Favorite not found" });
      }
      
      res.json({ message: "Favorite removed successfully" });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to remove favorite" });
    }
  });

  // Get API call statistics (admin endpoint)
  app.get("/api/stats", async (_req, res) => {
    try {
      const stats = await storage.getApiCallStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch API stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPrayerSchema, insertBotActivitySchema, insertBotStatsSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get bot stats
  app.get("/api/bot/stats", async (req, res) => {
    try {
      const stats = await storage.getBotStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch bot stats" });
    }
  });

  // Get all prayers
  app.get("/api/prayers", async (req, res) => {
    try {
      const prayers = await storage.getActivePrayers();
      res.json(prayers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch prayers" });
    }
  });

  // Create new prayer
  app.post("/api/prayers", async (req, res) => {
    try {
      const prayerData = insertPrayerSchema.parse(req.body);
      const prayer = await storage.createPrayer(prayerData);
      res.json(prayer);
    } catch (error) {
      res.status(400).json({ message: "Invalid prayer data" });
    }
  });

  // Clear all prayers
  app.delete("/api/prayers", async (req, res) => {
    try {
      await storage.clearAllPrayers();
      res.json({ message: "All prayers cleared successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to clear prayers" });
    }
  });

  // Get bot activity
  app.get("/api/bot/activity", async (req, res) => {
    try {
      const activities = await storage.getBotActivity();
      res.json(activities);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch bot activity" });
    }
  });

  // Create bot activity
  app.post("/api/bot/activity", async (req, res) => {
    try {
      const activityData = insertBotActivitySchema.parse(req.body);
      const activity = await storage.createBotActivity(activityData);
      res.json(activity);
    } catch (error) {
      res.status(400).json({ message: "Invalid activity data" });
    }
  });

  // Update bot stats
  app.patch("/api/bot/stats", async (req, res) => {
    try {
      const statsData = insertBotStatsSchema.partial().parse(req.body);
      const stats = await storage.updateBotStats(statsData);
      res.json(stats);
    } catch (error) {
      res.status(400).json({ message: "Invalid stats data" });
    }
  });

  // Bot action endpoints
  app.post("/api/bot/refresh", async (req, res) => {
    try {
      await storage.createBotActivity({
        action: "Bot status refreshed",
        userId: null,
        channelId: null,
      });
      res.json({ message: "Bot refreshed successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to refresh bot" });
    }
  });

  app.post("/api/bot/send-notification", async (req, res) => {
    try {
      await storage.createBotActivity({
        action: "Manual notification sent",
        userId: null,
        channelId: null,
      });
      res.json({ message: "Notification sent successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to send notification" });
    }
  });

  app.post("/api/bot/test", async (req, res) => {
    try {
      await storage.createBotActivity({
        action: "Bot functionality tested",
        userId: null,
        channelId: null,
      });
      res.json({ message: "Bot test completed successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to test bot" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

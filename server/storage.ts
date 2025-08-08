import { type User, type InsertUser, type Prayer, type InsertPrayer, type BotActivity, type InsertBotActivity, type BotStats, type InsertBotStats, users, prayers, botActivity, botStats } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Prayer methods
  getPrayers(): Promise<Prayer[]>;
  getActivePrayers(): Promise<Prayer[]>;
  createPrayer(prayer: InsertPrayer): Promise<Prayer>;
  clearAllPrayers(): Promise<void>;
  getPrayerById(id: string): Promise<Prayer | undefined>;
  
  // Bot activity methods
  getBotActivity(): Promise<BotActivity[]>;
  createBotActivity(activity: InsertBotActivity): Promise<BotActivity>;
  
  // Bot stats methods
  getBotStats(): Promise<BotStats>;
  updateBotStats(stats: Partial<InsertBotStats>): Promise<BotStats>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getPrayers(): Promise<Prayer[]> {
    return await db.select().from(prayers).orderBy(prayers.createdAt);
  }

  async getActivePrayers(): Promise<Prayer[]> {
    return await db.select().from(prayers).where(eq(prayers.isActive, true)).orderBy(prayers.createdAt);
  }

  async createPrayer(insertPrayer: InsertPrayer): Promise<Prayer> {
    const [prayer] = await db
      .insert(prayers)
      .values(insertPrayer)
      .returning();
    
    // Update stats
    await this.updateBotStats({ totalPrayers: (await this.getBotStats()).totalPrayers + 1 });
    
    // Add activity log
    await this.createBotActivity({
      action: `Prayer request submitted by ${insertPrayer.userName}`,
      userId: insertPrayer.userId,
      channelId: insertPrayer.channelId,
    });
    
    return prayer;
  }

  async clearAllPrayers(): Promise<void> {
    await db.delete(prayers);
    await this.createBotActivity({
      action: "Admin cleared all prayers",
      userId: null,
      channelId: null,
    });
  }

  async getPrayerById(id: string): Promise<Prayer | undefined> {
    const [prayer] = await db.select().from(prayers).where(eq(prayers.id, id));
    return prayer || undefined;
  }

  async getBotActivity(): Promise<BotActivity[]> {
    return await db.select().from(botActivity).orderBy(botActivity.timestamp).limit(10);
  }

  async createBotActivity(insertActivity: InsertBotActivity): Promise<BotActivity> {
    const [activity] = await db
      .insert(botActivity)
      .values(insertActivity)
      .returning();
    return activity;
  }

  async getBotStats(): Promise<BotStats> {
    // Get existing stats or create default
    const [stats] = await db.select().from(botStats).limit(1);
    
    if (!stats) {
      // Create initial stats
      const [newStats] = await db
        .insert(botStats)
        .values({
          totalPrayers: 0,
          activeUsers: 0,
          commandsUsed: 0,
          serverGuilds: 3,
        })
        .returning();
      
      // Initialize with some activity logs
      await this.initializeData();
      
      return newStats;
    }
    
    // Update active users count based on unique users with prayers
    const uniqueUsers = await db.select({ userId: prayers.userId }).from(prayers).groupBy(prayers.userId);
    const activeUsers = uniqueUsers.length;
    
    const [updatedStats] = await db
      .update(botStats)
      .set({ activeUsers, lastUpdated: new Date() })
      .where(eq(botStats.id, stats.id))
      .returning();
    
    return updatedStats;
  }

  async updateBotStats(statsUpdate: Partial<InsertBotStats>): Promise<BotStats> {
    const [stats] = await db.select().from(botStats).limit(1);
    
    if (!stats) {
      const [newStats] = await db
        .insert(botStats)
        .values({
          totalPrayers: 0,
          activeUsers: 0,
          commandsUsed: 0,
          serverGuilds: 3,
          ...statsUpdate,
        })
        .returning();
      return newStats;
    }
    
    const [updatedStats] = await db
      .update(botStats)
      .set({ ...statsUpdate, lastUpdated: new Date() })
      .where(eq(botStats.id, stats.id))
      .returning();
    
    return updatedStats;
  }

  private async initializeData() {
    // Add some initial bot activities
    const activities = [
      { action: "Bot started successfully", userId: null, channelId: null },
      { action: "Connected to Discord servers", userId: null, channelId: null },
      { action: "Scheduled notifications initialized", userId: null, channelId: null },
    ];

    for (const activity of activities) {
      await db.insert(botActivity).values(activity);
    }
  }
}

export const storage = new DatabaseStorage();

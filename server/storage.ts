import { type User, type InsertUser, type Article, type InsertArticle, type CivicAlert, type InsertCivicAlert, type Job, type InsertJob, type FactCheck, type InsertFactCheck, users, articles, civicAlerts, jobs, factChecks } from "@shared/schema";
import { randomUUID } from "crypto";
import { eq, desc } from "drizzle-orm";
import { db } from "./db";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;

  // Article methods
  getArticles(limit?: number, offset?: number, category?: string): Promise<Article[]>;
  getArticle(id: string): Promise<Article | undefined>;
  createArticle(article: InsertArticle): Promise<Article>;

  // Civic Alert methods
  getCivicAlerts(limit?: number): Promise<CivicAlert[]>;
  createCivicAlert(alert: InsertCivicAlert): Promise<CivicAlert>;

  // Job methods
  getJobs(limit?: number, type?: string): Promise<Job[]>;
  createJob(job: InsertJob): Promise<Job>;

  // Fact Check methods
  createFactCheck(factCheck: InsertFactCheck): Promise<FactCheck>;
  getFactChecksByUser(userId: string): Promise<FactCheck[]>;
}

export class SQLiteStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    try {
      const result = db.select().from(users).where(eq(users.id, id)).all();
      if (!result || result.length === 0) return undefined;
      return this.formatUser((result as any[])[0]);
    } catch (error) {
      console.error("[Storage] Error getting user:", error);
      return undefined;
    }
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    try {
      const result = db.select().from(users).where(eq(users.email, email)).all();
      if (!result || result.length === 0) return undefined;
      return this.formatUser((result as any[])[0]);
    } catch (error) {
      console.error("[Storage] Error getting user by email:", error);
      return undefined;
    }
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    try {
      const result = db.select().from(users).where(eq(users.username, username)).all();
      if (!result || result.length === 0) return undefined;
      return this.formatUser((result as any[])[0]);
    } catch (error) {
      console.error("[Storage] Error getting user by username:", error);
      return undefined;
    }
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    try {
      const id = randomUUID();
      const user = {
        id,
        ...insertUser,
        articlesRead: 0,
        factsChecked: 0,
        bookmarksCount: 0,
        createdAt: Date.now(),
      };

      db.insert(users).values(user as any).run();
      console.log("[Storage] User created successfully:", id);
      
      // Fetch the created user to ensure it's in the database
      const savedUser = await this.getUser(id);
      if (!savedUser) {
        throw new Error("Failed to save user to database");
      }
      return savedUser;
    } catch (error) {
      console.error("[Storage] Error creating user:", error);
      throw error;
    }
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    try {
      const cleanUpdates = { ...updates };
      delete (cleanUpdates as any).id;
      
      db.update(users).set(cleanUpdates as any).where(eq(users.id, id)).run();
      
      const result = db.select().from(users).where(eq(users.id, id)).all();
      
      if (!result || result.length === 0) return undefined;
      return this.formatUser((result as any[])[0]);
    } catch (error) {
      console.error("[Storage] Error updating user:", error);
      return undefined;
    }
  }

  async getArticles(limit = 10, offset = 0, category?: string): Promise<Article[]> {
    try {
      // Only return verified / approved articles to public
      let query: any = db
        .select()
        .from(articles)
        .where(eq(articles.verified, 1))
        .orderBy(desc(articles.publishedAt))
        .limit(limit)
        .offset(offset);

      if (category) {
        query = db
          .select()
          .from(articles)
          .where(eq(articles.category, category))
          .where(eq(articles.verified, 1))
          .orderBy(desc(articles.publishedAt))
          .limit(limit)
          .offset(offset);
      }

      const results = query.all() as any[];
      return results.map(article => this.formatArticle(article));
    } catch (error) {
      console.error("[Storage] Error getting articles:", error);
      return [];
    }
  }

  async getArticle(id: string): Promise<Article | undefined> {
    try {
      const result = db.select().from(articles).where(eq(articles.id, id)).all();
      if (!result || result.length === 0) return undefined;
      return this.formatArticle((result as any[])[0]);
    } catch (error) {
      console.error("[Storage] Error getting article:", error);
      return undefined;
    }
  }

  async createArticle(insertArticle: InsertArticle): Promise<Article> {
    const id = randomUUID();
    const article = {
      id,
      ...insertArticle,
      // If the article is verified (admin-created), publish now – otherwise keep publishedAt null so it's not public
      publishedAt: Number(insertArticle.verified) === 1 ? Date.now() : null,
      imageCredit: insertArticle.imageCredit || null,
      createdAt: Date.now(),
    };

    db.insert(articles).values(article as any).run();
    return this.formatArticle(article as any);
  }

  // Get pending (unverified) submissions
  async getPendingArticles(limit = 50, offset = 0): Promise<Article[]> {
    try {
      const results = db
        .select()
        .from(articles)
        .where(eq(articles.verified, 0))
        .orderBy(desc(articles.createdAt))
        .limit(limit)
        .offset(offset)
        .all() as any[];

      return results.map(article => this.formatArticle(article));
    } catch (error) {
      console.error("[Storage] Error getting pending articles:", error);
      return [];
    }
  }

  // Approve an article (set verified to 1 and update publishedAt)
  async approveArticle(id: string): Promise<Article | undefined> {
    try {
      db.update(articles).set({ verified: 1, publishedAt: Date.now() as any }).where(eq(articles.id, id)).run();
      const result = db.select().from(articles).where(eq(articles.id, id)).all() as any[];
      if (!result || result.length === 0) return undefined;
      return this.formatArticle(result[0]);
    } catch (error) {
      console.error("[Storage] Error approving article:", error);
      return undefined;
    }
  }

  // Reject an article (set verified to -1 so it's not public)
  async rejectArticle(id: string): Promise<boolean> {
    try {
      db.update(articles).set({ verified: -1 }).where(eq(articles.id, id)).run();
      return true;
    } catch (error) {
      console.error("[Storage] Error rejecting article:", error);
      return false;
    }
  }

  async getCivicAlerts(limit = 10): Promise<CivicAlert[]> {
    try {
      const results = (db.select().from(civicAlerts).where(eq(civicAlerts.isActive, 1)).orderBy(desc(civicAlerts.createdAt)).limit(limit).all()) as any[];

      return results.map(alert => this.formatCivicAlert(alert));
    } catch (error) {
      console.error("[Storage] Error getting civic alerts:", error);
      return [];
    }
  }

  async createCivicAlert(insertAlert: InsertCivicAlert): Promise<CivicAlert> {
    const id = randomUUID();
    const alert = {
      id,
      ...insertAlert,
      createdAt: Date.now(),
    };

    db.insert(civicAlerts).values(alert as any).run();
    return this.formatCivicAlert(alert as any);
  }

  async getJobs(limit = 10, type?: string): Promise<Job[]> {
    try {
      let query = db.select().from(jobs).orderBy(desc(jobs.postedAt)).limit(limit);

      if (type) {
        query = db.select().from(jobs).where(eq(jobs.type, type)).orderBy(desc(jobs.postedAt)).limit(limit);
      }

      const results = query.all() as any[];
      return results.map(job => this.formatJob(job));
    } catch (error) {
      console.error("[Storage] Error getting jobs:", error);
      return [];
    }
  }

  async createJob(insertJob: InsertJob): Promise<Job> {
    const id = randomUUID();
    const job = {
      id,
      ...insertJob,
      postedAt: Date.now(),
    };

    db.insert(jobs).values(job as any).run();
    return this.formatJob(job as any);
  }

  async createFactCheck(insertFactCheck: InsertFactCheck): Promise<FactCheck> {
    const id = randomUUID();
    const factCheck = {
      id,
      ...insertFactCheck,
      createdAt: Date.now(),
      sources: insertFactCheck.sources ? JSON.stringify(insertFactCheck.sources) : null,
    };

    db.insert(factChecks).values(factCheck as any).run();
    return this.formatFactCheck(factCheck as any);
  }

  async getFactChecksByUser(userId: string): Promise<FactCheck[]> {
    try {
      const results = (db.select().from(factChecks).where(eq(factChecks.userId, userId)).orderBy(desc(factChecks.createdAt)).all()) as any[];

      return results.map(fc => this.formatFactCheck(fc));
    } catch (error) {
      console.error("[Storage] Error getting fact checks:", error);
      return [];
    }
  }

  // Helper methods to format database results
  private formatUser(user: any): User {
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      password: user.password,
      firstName: user.firstName,
      lastName: user.lastName,
      location: user.location,
      role: user.role,
      articlesRead: user.articlesRead,
      factsChecked: user.factsChecked,
      bookmarksCount: user.bookmarksCount,
      createdAt: typeof user.createdAt === 'number' ? new Date(user.createdAt) : user.createdAt,
    };
  }

  private formatArticle(article: any): Article {
    return {
      id: article.id,
      title: article.title,
      excerpt: article.excerpt,
      content: article.content,
      category: article.category,
      source: article.source,
      author: article.author,
      imageUrl: article.imageUrl,
      imageCredit: article.imageCredit,
      verified: article.verified === 1 || article.verified === true,
      publishedAt: typeof article.publishedAt === 'number' ? new Date(article.publishedAt) : article.publishedAt,
      createdAt: typeof article.createdAt === 'number' ? new Date(article.createdAt) : article.createdAt,
    };
  }

  private formatCivicAlert(alert: any): CivicAlert {
    return {
      id: alert.id,
      title: alert.title,
      message: alert.message,
      type: alert.type,
      category: alert.category,
      actionText: alert.actionText,
      actionUrl: alert.actionUrl,
      isActive: alert.isActive === 1 || alert.isActive === true,
      createdAt: typeof alert.createdAt === 'number' ? new Date(alert.createdAt) : alert.createdAt,
    };
  }

  private formatJob(job: any): Job {
    return {
      id: job.id,
      title: job.title,
      company: job.company,
      location: job.location,
      type: job.type,
      description: job.description,
      requirements: job.requirements,
      salary: job.salary,
      applicationUrl: job.applicationUrl,
      postedAt: typeof job.postedAt === 'number' ? new Date(job.postedAt) : job.postedAt,
      expiresAt: job.expiresAt ? (typeof job.expiresAt === 'number' ? new Date(job.expiresAt) : job.expiresAt) : undefined,
    };
  }

  private formatFactCheck(fc: any): FactCheck {
    return {
      id: fc.id,
      userId: fc.userId,
      text: fc.text,
      result: fc.result,
      confidence: fc.confidence,
      explanation: fc.explanation,
      sources: fc.sources ? JSON.parse(fc.sources) : undefined,
      createdAt: typeof fc.createdAt === 'number' ? new Date(fc.createdAt) : fc.createdAt,
    };
  }
}

export const storage = new SQLiteStorage();
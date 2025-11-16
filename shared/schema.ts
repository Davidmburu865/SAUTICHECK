import { sql } from "drizzle-orm";
import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  location: text("location").default("Kenya"),
  role: text("role").notNull().default("user"), // user, admin
  articlesRead: integer("articles_read").default(0),
  factsChecked: integer("facts_checked").default(0),
  bookmarksCount: integer("bookmarks_count").default(0),
  createdAt: integer("created_at").default(sql`(cast((julianday('now') - 2440587.5)*86400000 as INTEGER))`),
});

export const articles = sqliteTable("articles", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull(),
  content: text("content").notNull(),
  category: text("category").notNull(), // Politics, Economy, Education, Health, Infrastructure
  source: text("source").notNull(),
  author: text("author"),
  imageUrl: text("image_url"),
  imageCredit: text("image_credit"),
  verified: integer("verified").default(1),
  publishedAt: integer("published_at").default(sql`(cast((julianday('now') - 2440587.5)*86400000 as INTEGER))`),
  createdAt: integer("created_at").default(sql`(cast((julianday('now') - 2440587.5)*86400000 as INTEGER))`),
});

export const civicAlerts = sqliteTable("civic_alerts", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type").notNull(), // info, warning, urgent
  category: text("category").notNull(),
  actionText: text("action_text"),
  actionUrl: text("action_url"),
  isActive: integer("is_active").default(1),
  createdAt: integer("created_at").default(sql`(cast((julianday('now') - 2440587.5)*86400000 as INTEGER))`),
});

export const jobs = sqliteTable("jobs", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  company: text("company").notNull(),
  location: text("location").notNull(),
  type: text("type").notNull(), // full-time, part-time, contract, internship
  description: text("description").notNull(),
  requirements: text("requirements").notNull(),
  salary: text("salary"),
  applicationUrl: text("application_url"),
  postedAt: integer("posted_at").default(sql`(cast((julianday('now') - 2440587.5)*86400000 as INTEGER))`),
  expiresAt: integer("expires_at"),
});

export const factChecks = sqliteTable("fact_checks", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id),
  text: text("text").notNull(),
  result: text("result").notNull(), // true, false, partly-true, unverified
  confidence: integer("confidence").notNull(), // 0-100
  explanation: text("explanation"),
  sources: text("sources"), // stored as JSON string
  createdAt: integer("created_at").default(sql`(cast((julianday('now') - 2440587.5)*86400000 as INTEGER))`),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  articlesRead: true,
  factsChecked: true,
  bookmarksCount: true,
});

export const insertArticleSchema = createInsertSchema(articles).omit({
  id: true,
  createdAt: true,
  publishedAt: true,
});

export const insertCivicAlertSchema = createInsertSchema(civicAlerts).omit({
  id: true,
  createdAt: true,
});

export const insertJobSchema = createInsertSchema(jobs).omit({
  id: true,
  postedAt: true,
});

export const insertFactCheckSchema = createInsertSchema(factChecks).omit({
  id: true,
  createdAt: true,
});

// Auth schemas
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const registerSchema = insertUserSchema.extend({
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export const factCheckRequestSchema = z.object({
  text: z.string().min(10, "Text must be at least 10 characters long"),
});

export const articleDraftSchema = z.object({
  prompt: z.string().min(10, "Prompt must be at least 10 characters long"),
  category: z.string().optional(),
});

// Types
export type User = {
  id: string;
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  location: string | null;
  role: string;
  articlesRead: number;
  factsChecked: number;
  bookmarksCount: number;
  createdAt: Date;
};

export type InsertUser = z.infer<typeof insertUserSchema>;
export type Article = {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  source: string;
  author: string | null;
  imageUrl: string | null;
  imageCredit: string | null;
  verified: boolean;
  publishedAt: Date;
  createdAt: Date;
};

export type InsertArticle = z.infer<typeof insertArticleSchema>;
export type CivicAlert = {
  id: string;
  title: string;
  message: string;
  type: string;
  category: string;
  actionText: string | null;
  actionUrl: string | null;
  isActive: boolean;
  createdAt: Date;
};

export type InsertCivicAlert = z.infer<typeof insertCivicAlertSchema>;
export type Job = {
  id: string;
  title: string;
  company: string;
  location: string;
  type: string;
  description: string;
  requirements: string;
  salary: string | null;
  applicationUrl: string | null;
  postedAt: Date;
  expiresAt?: Date;
};

export type InsertJob = z.infer<typeof insertJobSchema>;
export type FactCheck = {
  id: string;
  userId: string | null;
  text: string;
  result: string;
  confidence: number;
  explanation: string | null;
  sources?: Record<string, any>;
  createdAt: Date;
};

export type InsertFactCheck = z.infer<typeof insertFactCheckSchema>;
export type LoginRequest = z.infer<typeof loginSchema>;
export type RegisterRequest = z.infer<typeof registerSchema>;
export type FactCheckRequest = z.infer<typeof factCheckRequestSchema>;
export type ArticleDraftRequest = z.infer<typeof articleDraftSchema>;

import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import * as schema from "@shared/schema";

// Get the directory of this file
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Database path - store in server directory
const dbPath = path.join(__dirname, "sauti.db");

console.log(`[DB] Database path: ${dbPath}`);

// Create or open the SQLite database
const sqlite = new Database(dbPath);

// Enable foreign keys
sqlite.pragma("foreign_keys = ON");

// Create the drizzle instance
export const db = drizzle(sqlite, { schema });

// Initialize database tables
export function initializeDatabase() {
  try {
    console.log("[DB] Initializing database tables...");

    // Create tables if they don't exist
    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT NOT NULL UNIQUE,
        email TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        location TEXT DEFAULT 'Kenya',
        role TEXT NOT NULL DEFAULT 'user',
        articles_read INTEGER DEFAULT 0,
        facts_checked INTEGER DEFAULT 0,
        bookmarks_count INTEGER DEFAULT 0,
        created_at INTEGER DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as INTEGER))
      );

      CREATE TABLE IF NOT EXISTS articles (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        excerpt TEXT NOT NULL,
        content TEXT NOT NULL,
        category TEXT NOT NULL,
        source TEXT NOT NULL,
        author TEXT,
        image_url TEXT,
        image_credit TEXT,
        verified INTEGER DEFAULT 1,
        published_at INTEGER DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as INTEGER)),
        created_at INTEGER DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as INTEGER))
      );

      CREATE TABLE IF NOT EXISTS civic_alerts (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        type TEXT NOT NULL,
        category TEXT NOT NULL,
        action_text TEXT,
        action_url TEXT,
        is_active INTEGER DEFAULT 1,
        created_at INTEGER DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as INTEGER))
      );

      CREATE TABLE IF NOT EXISTS jobs (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        company TEXT NOT NULL,
        location TEXT NOT NULL,
        type TEXT NOT NULL,
        description TEXT NOT NULL,
        requirements TEXT NOT NULL,
        salary TEXT,
        application_url TEXT,
        posted_at INTEGER DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as INTEGER)),
        expires_at INTEGER
      );

      CREATE TABLE IF NOT EXISTS fact_checks (
        id TEXT PRIMARY KEY,
        user_id TEXT REFERENCES users(id),
        text TEXT NOT NULL,
        result TEXT NOT NULL,
        confidence INTEGER NOT NULL,
        explanation TEXT,
        sources TEXT,
        created_at INTEGER DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as INTEGER))
      );

      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
      CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
      CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category);
      CREATE INDEX IF NOT EXISTS idx_fact_checks_user_id ON fact_checks(user_id);
    `);

    // Run simple migrations if necessary (for local development)
    try {
      const articleCols = sqlite
        .prepare("PRAGMA table_info('articles')")
        .all() as Array<{ name: string }>;

      const hasImageCredit = articleCols.some((c) => c.name === "image_credit");

      if (!hasImageCredit) {
        console.log("[DB] Migrating articles table: adding 'image_credit' column...");
        sqlite.exec("ALTER TABLE articles ADD COLUMN image_credit TEXT;");
        console.log("[DB] Migration complete: 'image_credit' added");
      }
    } catch (migErr) {
      console.warn("[DB] Migration warning: could not check/add image_credit column:", migErr);
    }

    console.log("[DB] Database tables initialized successfully!");
  } catch (error) {
    console.error("[DB] Error initializing database:", error);
    throw error;
  }
}

// Seed default data
export async function seedDatabase() {
  try {
    const { randomUUID } = await import("crypto");

    console.log("[DB] Checking for existing admin user...");

    // Check if admin already exists
    const adminCheck = sqlite
      .prepare("SELECT COUNT(*) as count FROM users WHERE email = ?")
      .get("admin@sauticheck.com") as { count: number };

    if (adminCheck.count === 0) {
      console.log("[DB] Creating default admin user...");
      const adminId = randomUUID();
      const adminPassword =
        "$2b$10$mbTgI9Ke9PlA9LzSnBXyE.YDMtDpRVssEm4etuZSgnD/jJNNWHq6C"; // hash for 'admin123'

      sqlite
        .prepare(
          `INSERT INTO users (id, username, email, password, first_name, last_name, location, role)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          adminId,
          "admin",
          "admin@sauticheck.com",
          adminPassword,
          "Admin",
          "User",
          "HQ",
          "admin"
        );

      console.log("[DB] Admin user created!");
    } else {
      console.log("[DB] Admin user already exists, skipping...");
    }

    // Check if we have sample articles
    const articleCount = sqlite
      .prepare("SELECT COUNT(*) as count FROM articles")
      .get() as { count: number };

    if (articleCount.count === 0) {
      console.log("[DB] Seeding sample articles...");
      const { randomUUID } = await import("crypto");

      const articles = [
        {
          id: randomUUID(),
          title: "Kenya Parliament Passes New Economic Stimulus Package",
          excerpt:
            "The National Assembly approved a comprehensive economic stimulus package aimed at supporting small businesses and creating employment opportunities for youth across the country.",
          content:
            "The Kenyan Parliament has unanimously passed a landmark economic stimulus package...",
          category: "Politics",
          source: "The Daily Nation",
          author: "Jane Wanjiku",
          imageUrl:
            "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=600&h=300&fit=crop",
          imageCredit: "Unsplash",
          verified: 1,
          publishedAt: Date.now() - 2 * 60 * 60 * 1000,
        },
        {
          id: randomUUID(),
          title: "Nairobi County Unveils New Urban Development Plan",
          excerpt:
            "The county government announced a comprehensive urban development strategy focusing on affordable housing and improved transportation infrastructure.",
          content:
            "Nairobi County Governor announced a comprehensive urban development plan...",
          category: "Infrastructure",
          source: "Standard Digital",
          author: "Peter Maina",
          imageUrl:
            "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=600&h=300&fit=crop",
          imageCredit: "Unsplash",
          verified: 1,
          publishedAt: Date.now() - 4 * 60 * 60 * 1000,
        },
        {
          id: randomUUID(),
          title: "New University Scholarship Program Launched",
          excerpt:
            "The Ministry of Education announced a new scholarship initiative targeting students from marginalized communities across Kenya.",
          content:
            "The Ministry of Education has launched a comprehensive scholarship program...",
          category: "Education",
          source: "Capital FM",
          author: "Sarah Kiprotich",
          imageUrl:
            "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=600&h=300&fit=crop",
          imageCredit: "Unsplash",
          verified: 1,
          publishedAt: Date.now() - 6 * 60 * 60 * 1000,
        },
        {
          id: randomUUID(),
          title: "Healthcare Workers Strike Called Off",
          excerpt:
            "The Kenya Medical Practitioners union reached an agreement with the government ending the month-long strike action.",
          content:
            "After weeks of negotiations, the healthcare workers strike has been called off...",
          category: "Health",
          source: "Nation Media",
          author: "Dr. James Mwangi",
          imageUrl:
            "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=600&h=300&fit=crop",
          imageCredit: "Unsplash",
          verified: 1,
          publishedAt: Date.now() - 8 * 60 * 60 * 1000,
        },
        {
          id: randomUUID(),
          title: "Youth Employment Initiative Creates 10,000 Jobs",
          excerpt:
            "A new government initiative in partnership with private sector aims to create sustainable employment opportunities for young Kenyans.",
          content:
            "The government has launched an ambitious youth employment initiative...",
          category: "Economy",
          source: "Business Daily",
          author: "Mary Njoki",
          imageUrl:
            "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&h=300&fit=crop",
          imageCredit: "Unsplash",
          verified: 1,
          publishedAt: Date.now() - 12 * 60 * 60 * 1000,
        },
      ];

      const insertStmt = sqlite.prepare(`
        INSERT INTO articles (id, title, excerpt, content, category, source, author, image_url, image_credit, verified, published_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      for (const article of articles) {
        insertStmt.run(
          article.id,
          article.title,
          article.excerpt,
          article.content,
          article.category,
          article.source,
          article.author,
          article.imageUrl,
          article.imageCredit || null,
          article.verified,
          article.publishedAt
        );
      }

      console.log("[DB] Sample articles seeded!");
    }

    console.log("[DB] Database seeding completed!");
  } catch (error) {
    console.error("[DB] Error seeding database:", error);
    throw error;
  }
}

// Close database connection
export function closeDatabase() {
  sqlite.close();
}

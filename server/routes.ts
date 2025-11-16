import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import jwt from "jsonwebtoken";
import path from "path";
import fs from "fs";
import bcrypt from "bcryptjs";
import { loginSchema, registerSchema, factCheckRequestSchema, articleDraftSchema } from "@shared/schema";
import { z } from "zod";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// Middleware to verify JWT token
const authenticateToken = async (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const user = await storage.getUser(decoded.userId);
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid token' });
  }
};

// Mock AI fact checker (in real app, integrate with actual AI service)
const mockFactChecker = (text: string) => {
  const words = text.toLowerCase();
  let confidence = 75; // base confidence
  let result = "unverified";
  let explanation = "This claim requires further verification from authoritative sources.";

  // Simple keyword-based mock logic
  if (words.includes("fake") || words.includes("false") || words.includes("hoax")) {
    result = "false";
    confidence = 85;
    explanation = "This appears to contain false information based on available evidence.";
  } else if (words.includes("true") || words.includes("verified") || words.includes("confirmed")) {
    result = "true";
    confidence = 90;
    explanation = "This information appears to be accurate based on current evidence.";
  } else if (words.includes("partly") || words.includes("some") || words.includes("mixed")) {
    result = "partly-true";
    confidence = 70;
    explanation = "This claim contains some accurate information but may be missing context.";
  }

  return { result, confidence, explanation };
};

// Mock AI chatbot response generator
const generateChatbotResponse = (message: string) => {
  const lowerMessage = message.toLowerCase();
  
  // Greetings
  if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hujambo')) {
    return "Hujambo! I'm Sauti, your civic assistant. I can help you with fact-checking, civic information, voting procedures, government services, and navigating this platform. What would you like to know?";
  }
  
  // Fact-checking queries
  if (lowerMessage.includes('fact check') || lowerMessage.includes('verify') || lowerMessage.includes('true') || lowerMessage.includes('false')) {
    return "I can help you verify information! You can use our fact-checking tool on this platform, or ask me specific questions about claims you've heard. For the most accurate results, please provide the specific claim you'd like me to analyze.";
  }
  
  // Voting information
  if (lowerMessage.includes('vote') || lowerMessage.includes('election') || lowerMessage.includes('iebc')) {
    return "For voting information in Kenya, you can register with IEBC (Independent Electoral and Boundaries Commission). Check our civic alerts section for current registration deadlines and polling station information. You need a valid national ID and must be 18 or older to register.";
  }
  
  // Government services
  if (lowerMessage.includes('government') || lowerMessage.includes('service') || lowerMessage.includes('permit') || lowerMessage.includes('license')) {
    return "For government services in Kenya, you can visit eCitizen portal online or local Huduma Centers. Common services include permits, licenses, certificates, and tax services. Check our jobs section for current government opportunities too.";
  }
  
  // Platform navigation
  if (lowerMessage.includes('how') || lowerMessage.includes('navigate') || lowerMessage.includes('use')) {
    return "I can guide you through SautiCheck! We have: News Feed (latest verified civic news), Fact Checker (verify claims), Civic Alerts (important announcements), Jobs Hub (employment opportunities), and Bookmarks (save articles). What specific feature would you like help with?";
  }
  
  // News and information
  if (lowerMessage.includes('news') || lowerMessage.includes('information') || lowerMessage.includes('update')) {
    return "Stay informed with our verified news feed! We cover Politics, Economy, Education, Health, and Infrastructure. All articles are fact-checked and sourced from reliable media outlets. You can filter by category or bookmark articles for later reading.";
  }
  
  // Jobs
  if (lowerMessage.includes('job') || lowerMessage.includes('employment') || lowerMessage.includes('work') || lowerMessage.includes('career')) {
    return "Check our Jobs Hub for verified employment opportunities from trusted organizations like Safaricom, Equity Bank, and government agencies. We offer full-time, part-time, contract, and internship positions across Kenya.";
  }
  
  // Civic engagement
  if (lowerMessage.includes('civic') || lowerMessage.includes('participate') || lowerMessage.includes('community')) {
    return "Great to hear you want to engage civically! Check our Civic Alerts for public participation opportunities, budget hearings, and community meetings. Stay informed through our news feed and always verify information before sharing.";
  }
  
  // Default response
  return "I'm here to help with civic information, fact-checking, and navigating SautiCheck. You can ask me about voting procedures, government services, news verification, or how to use different features of this platform. What specific topic interests you?";
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const data = registerSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(data.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(data.password, 10);

      // Create user
      const user = await storage.createUser({
        username: data.username,
        email: data.email,
        password: hashedPassword,
        firstName: data.firstName,
        lastName: data.lastName,
        location: data.location || "Kenya",
        role: data.role || "user",
      });

      // Generate JWT token
      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });

      res.status(201).json({
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          location: user.location,
          role: user.role,
          articlesRead: user.articlesRead,
          factsChecked: user.factsChecked,
          bookmarksCount: user.bookmarksCount,
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const data = loginSchema.parse(req.body);

      // Find user
      const user = await storage.getUserByEmail(data.email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(data.password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Generate JWT token
      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });

      res.json({
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          location: user.location,
          role: user.role,
          articlesRead: user.articlesRead,
          factsChecked: user.factsChecked,
          bookmarksCount: user.bookmarksCount,
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/auth/me", authenticateToken, async (req: any, res) => {
    res.json({
      user: {
        id: req.user.id,
        username: req.user.username,
        email: req.user.email,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        location: req.user.location,
        role: req.user.role,
        articlesRead: req.user.articlesRead,
        factsChecked: req.user.factsChecked,
        bookmarksCount: req.user.bookmarksCount,
      },
    });
  });

  // Articles routes
  app.get("/api/articles", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const offset = parseInt(req.query.offset as string) || 0;
      const category = req.query.category as string;

      const articles = await storage.getArticles(limit, offset, category);
      res.json({ articles });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch articles" });
    }
  });

  app.get("/api/articles/:id", async (req, res) => {
    try {
      const article = await storage.getArticle(req.params.id);
      if (!article) {
        return res.status(404).json({ message: "Article not found" });
      }
      // If the article is not verified, only allow access for admins
      if (!article.verified) {
        try {
          const authHeader = req.headers['authorization'];
          if (!authHeader) return res.status(404).json({ message: 'Article not found' });

          const token = authHeader.split(' ')[1];
          if (!token) return res.status(404).json({ message: 'Article not found' });

          const decoded = jwt.verify(token, JWT_SECRET) as any;
          if (!decoded) return res.status(404).json({ message: 'Article not found' });

          const user = await storage.getUser(decoded.userId);
          if (!user) return res.status(404).json({ message: 'Article not found' });

          if (user.role !== 'admin') return res.status(404).json({ message: 'Article not found' });
        } catch (err) {
          // treat failures as not-found to avoid leaking existence
          return res.status(404).json({ message: 'Article not found' });
        }
      }
      res.json({ article });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch article" });
    }
  });

  // Upload image - accepts multipart form-data
  const uploadDir = path.join(import.meta.dirname, "uploads");
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
  let multerLib: any;
  try {
    multerLib = (await import("multer"))?.default || (await import("multer"));
  } catch (err) {
    console.error("Missing 'multer' module. Install it with 'npm install multer' and restart the dev server.");
    throw err;
  }

  const multerStorage = multerLib.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`),
  });
  const upload = multerLib({ storage: multerStorage });

  app.post('/api/articles/upload-image', authenticateToken, upload.single('image'), async (req: any, res) => {
    try {
      if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

      // Construct served URL for the uploaded file
      const filename = path.basename(req.file.path);
      // Use /uploads route we exposed via express.static
      const url = `/uploads/${filename}`;

      // credit for uploaded image
      const credit = req.user ? `Uploaded by ${req.user.username}` : 'User upload';
      res.json({ url, credit });
    } catch (err) {
      console.error('Image upload error:', err);
      res.status(500).json({ message: 'Failed to upload image' });
    }
  });

  // Allow authenticated users to submit articles for admin verification
  app.post("/api/articles/submit", authenticateToken, async (req: any, res) => {
    try {
      // create a pending article; ensure verified is 0 (pending)
      const payload = {
        ...req.body,
        author: req.user?.username || req.body.author || "",
        verified: 0,
      };

      const article = await storage.createArticle(payload);
      res.status(201).json({ article });
    } catch (error) {
      console.error("/api/articles/submit error:", error);
      res.status(500).json({ message: "Failed to submit article" });
    }
  });

  // AI Draft generator for article submissions
  app.post('/api/articles/draft', authenticateToken, async (req: any, res) => {
    try {
      const data = articleDraftSchema.parse(req.body);

      const apiKey = process.env.GROK_API_KEY;
      if (!apiKey) return res.status(500).json({ message: 'Grok API key not configured' });

      // Prompt the Grok model to produce a JSON with title, excerpt, content, category suggestion and source
      const systemMsg = `You are a helpful news writer. When given a short prompt, respond ONLY with a valid JSON object with the following keys: title, excerpt, content, category, source. Use Kenyan civic context when appropriate. Keep the content original and not copied from any specific article. The content values should be plain text (no markdown).`;

      const userMsg = `Generate a short informative news-style article from this prompt: "${data.prompt}". If category is provided, suggest that category or return a best-match category.`;

      const grokRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messages: [
            { role: 'system', content: systemMsg },
            { role: 'user', content: userMsg }
          ],
          model: 'llama-3.1-8b-instant',
          temperature: 0.3,
          max_tokens: 1500
        })
      });

      if (!grokRes.ok) {
        const text = await grokRes.text().catch(() => 'No body');
        console.error('/api/articles/draft grok error', grokRes.status, text);
        return res.status(502).json({ message: 'AI service unavailable' });
      }

      const grokData = await grokRes.json();
      const responseText = grokData.choices?.[0]?.message?.content || '';

      // Extract JSON object from AI response
      let draft: any = null;
      try {
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        const jsonStr = jsonMatch ? jsonMatch[0] : responseText;
        draft = JSON.parse(jsonStr);
      } catch (err) {
        console.error('Failed to parse AI draft:', responseText, err);
        return res.status(502).json({ message: 'Failed to generate draft' });
      }

      // If category was provided in request, prefer it
      if (data.category) {
        draft.category = data.category;
      }

      // Fallback fields
      draft.title = draft.title || (data.prompt.substring(0, 60) + '...');
      draft.excerpt = draft.excerpt || (data.prompt.substring(0, 160));
      draft.content = draft.content || data.prompt;
      draft.source = draft.source || 'User submission (AI-assisted)';

      // Suggest an image. If an Unsplash API key is configured, call the Unsplash Search API
      const unsplashKey = process.env.UNSPLASH_ACCESS_KEY;
      if (unsplashKey) {
        try {
          const searchQuery = (draft.title || data.prompt || data.category || 'Kenya news').substring(0, 120);
          const unsplashRes = await fetch(`https://api.unsplash.com/search/photos?query=${encodeURIComponent(searchQuery)}&per_page=1`, {
            headers: {
              Authorization: `Client-ID ${unsplashKey}`,
              "Accept-Version": "v1",
            },
          });

          if (unsplashRes.ok) {
            const unsplashJson = await unsplashRes.json();
            const first = unsplashJson.results && unsplashJson.results[0];
            if (first) {
              draft.imageUrl = first.urls?.regular || `https://source.unsplash.com/featured/800x400/?${encodeURIComponent(searchQuery)}`;
              draft.imageCredit = `Photo: ${first.user?.name} / Unsplash`;
              draft.imageCreditUrl = first.user?.links?.html || first.links?.html || null;
            } else {
              const keyword = (draft.title || data.prompt || data.category || 'Kenya news').split(' ')[0];
              draft.imageUrl = `https://source.unsplash.com/featured/800x400/?${encodeURIComponent(keyword)}`;
              draft.imageCredit = 'Unsplash';
                draft.imageCreditUrl = null;
            }
          } else {
            const keyword = (draft.title || data.prompt || data.category || 'Kenya news').split(' ')[0];
            draft.imageUrl = `https://source.unsplash.com/featured/800x400/?${encodeURIComponent(keyword)}`;
            draft.imageCredit = 'Unsplash';
            draft.imageCreditUrl = null;
          }
        } catch (err) {
          console.error('/api/articles/draft unsplash search error', err);
          const keyword = (draft.title || data.prompt || data.category || 'Kenya news').split(' ')[0];
          draft.imageUrl = `https://source.unsplash.com/featured/800x400/?${encodeURIComponent(keyword)}`;
          draft.imageCredit = 'Unsplash';
        }
      } else {
        // No Unsplash key — use source endpoint without attribution metadata
        const keyword = (draft.title || data.prompt || data.category || 'Kenya news').split(' ')[0];
        draft.imageUrl = `https://source.unsplash.com/featured/800x400/?${encodeURIComponent(keyword)}`;
        draft.imageCredit = 'Unsplash';
        draft.imageCreditUrl = null;
      }

      return res.json({ draft });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error('/api/articles/draft error', error);
      res.status(500).json({ message: 'Failed to generate draft' });
    }
  });

  // Track article view - increment article read count
  app.post("/api/articles/:id/view", authenticateToken, async (req: any, res) => {
    try {
      const article = await storage.getArticle(req.params.id);
      if (!article) {
        return res.status(404).json({ message: "Article not found" });
      }
      
      // Increment user's articles read count
      await storage.updateUser(req.user.id, {
        articlesRead: req.user.articlesRead + 1,
      });
      
      res.json({ success: true, articlesRead: req.user.articlesRead + 1 });
    } catch (error) {
      res.status(500).json({ message: "Failed to track article view" });
    }
  });

  // Civic alerts routes
  app.get("/api/civic-alerts", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const alerts = await storage.getCivicAlerts(limit);
      res.json({ alerts });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch civic alerts" });
    }
  });

  // Jobs routes
  app.get("/api/jobs", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const type = req.query.type as string;
      const jobs = await storage.getJobs(limit, type);
      res.json({ jobs });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch jobs" });
    }
  });

  // Fact check routes - Using Groq AI for advanced fact-checking
  app.post("/api/fact-check", authenticateToken, async (req: any, res) => {
    try {
      const data = factCheckRequestSchema.parse(req.body);
      
      // Use Groq AI for fact checking
      const apiKey = process.env.GROK_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ message: "Groq API key not configured" });
      }

      const grokRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: [
            {
              role: "system",
              content: `You are an expert fact-checker analyzing news and claims. For EVERY claim, you MUST:

1. STATE CLEARLY: Is this TRUE, FALSE, PARTLY-TRUE, or UNVERIFIED?
2. GIVE CONFIDENCE: A percentage (0-100) based on evidence
3. EXPLAIN THOROUGHLY with formatted sections

OUTPUT FORMAT - RESPOND WITH ONLY THIS JSON, NOTHING ELSE (NO MARKDOWN, USE \\n for line breaks):
{
  "result": "false",
  "confidence": 95,
  "title": "Claim: Kenya under attack from USA",
  "explanation": "## Claim Analysis\\nThis claim states that Kenya is currently under military attack from the United States. This is a serious geopolitical accusation that would constitute an act of war.\\n\\n## Evidence Check\\nThere is no credible evidence from any major international news source (Reuters, AP News, BBC, Al Jazeera, etc.) reporting any military attack by the USA on Kenya. Kenya and the USA maintain diplomatic relations, and Kenya hosts various US military cooperation programs, not conflict.\\n\\n## Factual Context\\nKenya and the US have a bilateral defense cooperation agreement. The US military presence in Kenya is through authorized bases and training missions focused on counter-terrorism in the region. There is no declaration of war, no combat operations, and no international incidents supporting this claim.\\n\\n## Why It's False\\nThis claim is demonstrably false because:\\n1. No credible news organization has reported such an attack\\n2. Kenya's government has not made any statements about being under attack\\n3. There is no evidence of military conflict\\n4. International relations between Kenya and USA remain cooperative\\n\\n## Conclusion\\nThis claim appears to be misinformation or conspiracy theory with no basis in documented reality. It can be rated as definitively FALSE with high confidence.",
  "keywords": ["Kenya", "USA", "military conflict", "misinformation", "geopolitics"],
  "sources_needed": ["Reuters", "BBC News", "Kenya Ministry of Foreign Affairs", "US State Department"]
}`
            },
            { role: "user", content: `ANALYZE THIS CLAIM: "${data.text}"\n\nRespond ONLY with JSON format shown above. Be thorough. Include detailed reasoning with ## section headers and numbered lists.` }
          ],
          model: "llama-3.1-8b-instant",
          temperature: 0.3,
          max_tokens: 2048
        })
      });

      if (!grokRes.ok) {
        const errorText = await grokRes.text().catch(() => "Unknown error");
        console.error(`Groq API error: ${grokRes.status} ${errorText}`);
        return res.status(502).json({ message: "Fact-checking service unavailable" });
      }

      const grokData = await grokRes.json();
      const responseText = grokData.choices?.[0]?.message?.content;

      if (!responseText) {
        console.error("Empty response from Groq:", grokData);
        return res.status(502).json({ message: "Invalid response from fact-checking service" });
      }

      console.log("Raw Groq response for claim:", data.text, "\nResponse:", responseText);

      // Parse the JSON response from Groq
      let factCheckResult;
      try {
        // Try to extract and parse JSON
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
          console.error("No JSON object found in response");
          throw new Error("No JSON found in response");
        }
        const jsonStr = jsonMatch[0];
        console.log("Extracted JSON:", jsonStr);
        factCheckResult = JSON.parse(jsonStr);
      } catch (parseError) {
        console.error("Failed to parse fact-check response:", responseText, "Parse error:", parseError);
        // Fallback: create a structured response from the text
        factCheckResult = {
          result: "unverified",
          confidence: 50,
          title: `Fact-check: ${data.text.substring(0, 50)}...`,
          explanation: responseText || "Unable to analyze this claim at this time.",
          keywords: [],
          sources_needed: []
        };
      }

      // Validate the result
      const validResults = ["true", "false", "partly-true", "unverified"];
      if (!validResults.includes(factCheckResult.result)) {
        factCheckResult.result = "unverified";
      }
      if (typeof factCheckResult.confidence !== "number" || factCheckResult.confidence < 0 || factCheckResult.confidence > 100) {
        factCheckResult.confidence = 50;
      }

      // Save fact check to storage
      const factCheck = await storage.createFactCheck({
        userId: req.user.id,
        text: data.text,
        result: factCheckResult.result,
        confidence: factCheckResult.confidence,
        explanation: factCheckResult.explanation || "Fact-check completed by Groq AI",
        sources: factCheckResult.sources_needed || [],
      });

      // Add enhanced metadata to response
      const enrichedFactCheck = {
        ...factCheck,
        title: factCheckResult.title || `Fact-check: ${data.text.substring(0, 50)}...`,
        keywords: factCheckResult.keywords || [],
        sources_recommended: factCheckResult.sources_needed || []
      };

      // Update user's fact check count
      await storage.updateUser(req.user.id, {
        factsChecked: req.user.factsChecked + 1,
      });

      res.json({ factCheck: enrichedFactCheck });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Fact-check error:", error && (error as any).message);
      res.status(500).json({ message: "Failed to perform fact check" });
    }
  });

  app.get("/api/fact-checks", authenticateToken, async (req: any, res) => {
    try {
      const factChecks = await storage.getFactChecksByUser(req.user.id);
      res.json({ factChecks });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch fact checks" });
    }
  });

  // Bookmark tracking endpoint
  app.post("/api/articles/:id/bookmark", authenticateToken, async (req: any, res) => {
    try {
      const article = await storage.getArticle(req.params.id);
      if (!article) {
        return res.status(404).json({ message: "Article not found" });
      }

      const action = req.body?.action || "add"; // add or remove
      let newCount = req.user.bookmarksCount || 0;
      
      if (action === "add") {
        newCount += 1;
      } else if (action === "remove" && newCount > 0) {
        newCount -= 1;
      }

      await storage.updateUser(req.user.id, {
        bookmarksCount: newCount,
      });

      res.json({ success: true, bookmarksCount: newCount });
    } catch (error) {
      res.status(500).json({ message: "Failed to update bookmark" });
    }
  });

  // Admin routes
  app.post("/api/admin/articles", authenticateToken, async (req: any, res) => {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }

    try {
      const article = await storage.createArticle(req.body);
      res.status(201).json({ article });
    } catch (error) {
      res.status(500).json({ message: "Failed to create article" });
    }
  });

  // Admin - list pending articles
  app.get("/api/admin/articles/pending", authenticateToken, async (req: any, res) => {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }

    try {
      const pending = await storage.getPendingArticles(50, 0);
      res.json({ pending });
    } catch (error) {
      console.error("/api/admin/articles/pending error:", error);
      res.status(500).json({ message: "Failed to fetch pending articles" });
    }
  });

  // Admin - approve an article
  app.post("/api/admin/articles/:id/approve", authenticateToken, async (req: any, res) => {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }

    try {
      const approved = await storage.approveArticle(req.params.id);
      if (!approved) return res.status(404).json({ message: "Article not found" });
      res.json({ article: approved });
    } catch (error) {
      console.error("/api/admin/articles/:id/approve error:", error);
      res.status(500).json({ message: "Failed to approve article" });
    }
  });

  // Admin - reject an article
  app.post("/api/admin/articles/:id/reject", authenticateToken, async (req: any, res) => {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }

    try {
      const rejected = await storage.rejectArticle(req.params.id);
      if (!rejected) return res.status(404).json({ message: "Article not found" });
      res.json({ success: true });
    } catch (error) {
      console.error("/api/admin/articles/:id/reject error:", error);
      res.status(500).json({ message: "Failed to reject article" });
    }
  });

  app.post("/api/admin/civic-alerts", authenticateToken, async (req: any, res) => {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }

    try {
      const alert = await storage.createCivicAlert(req.body);
      res.status(201).json({ alert });
    } catch (error) {
      res.status(500).json({ message: "Failed to create civic alert" });
    }
  });

  app.post("/api/admin/jobs", authenticateToken, async (req: any, res) => {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }

    try {
      const job = await storage.createJob(req.body);
      res.status(201).json({ job });
    } catch (error) {
      res.status(500).json({ message: "Failed to create job" });
    }
  });

  // Sauti Chatbot route
  app.post("/api/chat", authenticateToken, async (req: any, res) => {
    try {
      const { message } = req.body;
      if (!message || typeof message !== 'string') {
        return res.status(400).json({ message: "Message is required" });
      }

      // Only Groq AI responds
      const apiKey = process.env.GROK_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ message: "Groq API key not configured" });
      }

      const grokRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: [
            {
              role: "system",
              content: "You are Sauti, a friendly civic chatbot for Kenya. Provide concise, helpful responses (2-3 sentences for quick answers, or 3-5 bullet points for detailed topics). Focus on verified news, civic alerts, government services, and voting information. Use simple, accessible language. When relevant, include Kenyan context. Be conversational and encouraging about civic participation."
            },
            { role: "user", content: message }
          ],
          model: "llama-3.1-8b-instant"
        })
      });
      if (!grokRes.ok) {
        // capture response body (may be JSON or text) for debugging
        let bodyText = "";
        try {
          bodyText = await grokRes.text();
        } catch (e) {
          bodyText = `<failed to read grok response body: ${String(e)}>`;
        }
        console.error(`Grok API error: status=${grokRes.status} body=${bodyText}`);
        return res.status(502).json({ message: "Grok AI request failed", status: grokRes.status, body: bodyText });
      }

      let grokData: any;
      try {
        grokData = await grokRes.json();
      } catch (e) {
        const text = await grokRes.text().catch(() => "<unreadable>");
        console.error(`Failed to parse Grok response as JSON. raw=${text}`);
        return res.status(502).json({ message: "Grok AI response parse error", raw: text });
      }

      const response = grokData.choices?.[0]?.message?.content;
      if (!response) {
        console.error("Grok AI returned no content", { grokData });
        return res.status(502).json({ message: "Grok AI did not return a response.", grokData });
      }
      // Successful response
      res.json({ response });
    } catch (error) {
      console.error("/api/chat error:", error && (error.stack || error));
      res.status(500).json({ message: "Failed to process chat message", error: (error && error.message) || String(error) });
    }
  });

  // Debug-only: unauthenticated test endpoint to call Groq directly and return raw response
  app.post("/api/chat/test", async (req: any, res) => {
    try {
      const { message } = req.body;
      if (!message || typeof message !== 'string') {
        return res.status(400).json({ message: "Message is required" });
      }

      const apiKey = process.env.GROK_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ message: "Groq API key not configured" });
      }

      const grokRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: [
            {
              role: "system",
              content: "You are Sauti, a friendly civic chatbot for Kenya. Provide concise, helpful responses (2-3 sentences for quick answers, or 3-5 bullet points for detailed topics). Focus on verified news, civic alerts, government services, and voting information. Use simple, accessible language. When relevant, include Kenyan context. Be conversational and encouraging about civic participation."
            },
            { role: "user", content: message }
          ],
          model: "llama-3.1-8b-instant"
        })
      });

      const status = grokRes.status;
      const raw = await grokRes.text().catch(() => "<failed to read body>");
      let parsed: any = null;
      try {
        parsed = JSON.parse(raw);
      } catch (_) {
        // keep parsed null
      }

      if (!grokRes.ok) {
        console.error(`Grok test error status=${status} body=${raw}`);
        return res.status(502).json({ status, raw });
      }

      return res.json({ status, raw, parsed });
    } catch (err: any) {
      console.error('/api/chat/test error', err && (err.stack || err));
      res.status(500).json({ message: 'Test endpoint failed', error: (err && err.message) || String(err) });
    }
  });

  // Debug endpoint to test Groq API without authentication
  app.post("/api/chat/test", async (req: any, res) => {
    try {
      const message = (req.body && req.body.message) || "Hello from test";
      const apiKey = process.env.GROK_API_KEY;
      if (!apiKey) return res.status(500).json({ message: "Groq API key not configured" });

      const grokRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [
            { role: "system", content: "You are Sauti, a friendly civic chatbot for Kenya. Provide concise, helpful responses (2-3 sentences for quick answers, or 3-5 bullet points for detailed topics). Focus on verified news, civic alerts, government services, and voting information. Use simple, accessible language. When relevant, include Kenyan context. Be conversational and encouraging about civic participation." },
            { role: "user", content: message },
          ],
          model: "llama-3.1-8b-instant",
        }),
      });

      const raw = await grokRes.text();
      let json: any = null;
      try { json = JSON.parse(raw); } catch (e) { /* not JSON */ }

      return res.json({ status: grokRes.status, ok: grokRes.ok, raw, json });
    } catch (err) {
      console.error("/api/chat/test error:", err && (err.stack || err));
      return res.status(500).json({ message: "Test Grok request failed", error: (err && err.message) || String(err) });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

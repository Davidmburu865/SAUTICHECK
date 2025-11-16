# 🗄️ PostgreSQL Database Setup Guide for SautiCheck

## Overview
SautiCheck uses **PostgreSQL** with **Drizzle ORM** for type-safe database management. The app is configured to use **Neon** (serverless PostgreSQL) for easy cloud deployment.

## Current Database Configuration ✅

### Schema Already Defined
The database schema is already configured in `shared/schema.ts` with the following tables:

```typescript
// ✅ All tables are defined and ready to use
1. users           - User accounts and credentials
2. articles        - News articles and content
3. civicAlerts     - Civic alerts and notifications
4. jobs            - Job listings
5. factChecks      - Fact-check history and results
```

## Setup Instructions

### Option 1: Using Neon (Recommended for Cloud/Production) ⭐

#### Step 1: Create a Neon Account
```bash
1. Visit https://console.neon.tech
2. Sign up with your email
3. Create a new project
4. Select PostgreSQL version (recommended: latest)
5. Copy the connection string
```

#### Step 2: Add DATABASE_URL to .env
```bash
# In .env file, add:
DATABASE_URL=postgresql://user:password@host/database?sslmode=require
```

Example format:
```properties
DATABASE_URL=postgresql://neon_user:neon_password@ep-xyz-region.neon.tech/sauticheck?sslmode=require
# GROK_API_KEY -- DO NOT COMMIT YOUR SECRET
# Set your Grok API key in your local .env file: GROK_API_KEY=your_grok_api_key_here
JWT_SECRET=sauticheck-jwt-secret-key-2024-secure
```

#### Step 3: Push Schema to Database
# Example .env (DO NOT COMMIT)
```bash
npm run db:push
```

This command will:
- ✅ Create all tables defined in schema.ts
- ✅ Set up indexes and constraints
- ✅ Initialize the database structure

### Option 2: Using Local PostgreSQL (Development) 🛠️

#### Step 1: Install PostgreSQL
```bash
# Windows (using chocolatey)
choco install postgresql

# macOS (using homebrew)
brew install postgresql@15

# Ubuntu/Debian
sudo apt-get install postgresql postgresql-contrib
```

#### Step 2: Create Database
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE sauticheck;

# Create user (optional)
CREATE USER sauticheck_user WITH PASSWORD 'secure_password';
ALTER ROLE sauticheck_user SET client_encoding TO 'utf8';
ALTER ROLE sauticheck_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE sauticheck_user SET default_transaction_deferrable TO on;
GRANT ALL PRIVILEGES ON DATABASE sauticheck TO sauticheck_user;

# Exit
\q
```

#### Step 3: Add DATABASE_URL to .env
```properties
DATABASE_URL=postgresql://postgres:password@localhost:5432/sauticheck
# GROK_API_KEY -- DO NOT COMMIT YOUR SECRET
# GROK_API_KEY=your_grok_api_key_here
JWT_SECRET=sauticheck-jwt-secret-key-2024-secure
```

#### Step 4: Push Schema
```bash
npm run db:push
```

## Database Tables & Fields

### 1. **users** Table
Stores user account information and activity metrics

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL (bcryptjs hashed),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  location TEXT DEFAULT 'Kenya',
  role TEXT DEFAULT 'user', -- 'user' or 'admin'
  articles_read INTEGER DEFAULT 0,
  facts_checked INTEGER DEFAULT 0,
  bookmarks_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Features:**
- ✅ UUID primary key for security
- ✅ Password hashing with bcryptjs
- ✅ User activity tracking
- ✅ Role-based access control

### 2. **articles** Table
Stores news articles and civic information

```sql
CREATE TABLE articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL, -- Politics, Economy, Education, Health, Infrastructure
  source TEXT NOT NULL,
  author TEXT,
  image_url TEXT,
  verified BOOLEAN DEFAULT true,
  published_at TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Categories:**
- Politics
- Economy
- Education
- Health
- Infrastructure

### 3. **civic_alerts** Table
Stores important civic notifications

```sql
CREATE TABLE civic_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL, -- 'info', 'warning', 'urgent'
  category TEXT NOT NULL,
  action_text TEXT,
  action_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### 4. **jobs** Table
Stores employment listings

```sql
CREATE TABLE jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  company TEXT NOT NULL,
  location TEXT NOT NULL,
  type TEXT NOT NULL, -- 'full-time', 'part-time', 'contract', 'internship'
  description TEXT NOT NULL,
  requirements TEXT NOT NULL,
  salary TEXT,
  application_url TEXT,
  posted_at TIMESTAMP DEFAULT NOW(),
  expires_at TIMESTAMP
);
```

### 5. **fact_checks** Table
Stores fact-checking history and results

```sql
CREATE TABLE fact_checks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  text TEXT NOT NULL,
  result TEXT NOT NULL, -- 'true', 'false', 'partly-true', 'unverified'
  confidence INTEGER NOT NULL, -- 0-100
  explanation TEXT,
  sources JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);
```

## Authentication & Security

### User Registration
```javascript
// Users are created with:
1. Username (unique)
2. Email (unique)
3. Password (bcryptjs hashed, 10 salt rounds)
4. First Name
5. Last Name
6. Location (default: 'Kenya')
7. Role (default: 'user')
```

### Password Security
- ✅ Passwords hashed with bcryptjs (10 rounds)
- ✅ Never stored in plain text
- ✅ Salt added to prevent rainbow table attacks
- ✅ Unique per user

### JWT Authentication
```javascript
// Token structure:
{
  userId: string,
  email: string,
  role: string,
  iat: number,
  exp: number (7 days)
}

// Signed with JWT_SECRET from environment
```

## User Activity Tracking

### Real-time Counters

#### articles_read
- Incremented when user views an article
- Used for personalization and analytics
- Displayed on user dashboard

#### facts_checked
- Incremented when user submits a fact-check
- Stored as count in users table
- Details stored in fact_checks table

#### bookmarks_count
- Incremented when user bookmarks content
- Displayed on user profile
- Used for quick access to saved items

## Running Database Commands

### Initialize Database
```bash
npm run db:push
```

### Generate Migrations (after schema changes)
```bash
npx drizzle-kit generate
```

### View Database UI (optional)
```bash
npx drizzle-kit studio
```

This opens a web interface at `http://localhost:3000` to browse your database.

## Environment Variables Required

```properties
# Critical - Database connection
DATABASE_URL=postgresql://user:password@host/database

# AI Service
GROK_API_KEY=your_groq_api_key_here

# Authentication
JWT_SECRET=your_jwt_secret_key_here

# Optional - For production
NODE_ENV=production
```

## Verification Steps

### 1. Check if Database is Connected
```bash
# Start the dev server
npm run dev

# Look for this message in console:
# ✅ Database connected successfully
```

### 2. Test User Registration
```bash
curl -X POST http://localhost:5000/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123",
    "firstName": "Test",
    "lastName": "User"
  }'
```

### 3. Test Login
```bash
curl -X POST http://localhost:5000/api/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### 4. Verify Data Persistence
- Create a user account
- Add a fact-check
- Bookmark an article
- Log out and log back in
- Verify data is still there ✅

## Data Backup & Migration

### Backup Database
```bash
# For Neon
# Use Neon's built-in backup system in dashboard

# For local PostgreSQL
pg_dump -U postgres sauticheck > backup.sql
```

### Restore Database
```bash
psql -U postgres sauticheck < backup.sql
```

### Export Data
```bash
# Export users to CSV
\COPY users TO 'users.csv' WITH CSV HEADER;

# Export articles to CSV
\COPY articles TO 'articles.csv' WITH CSV HEADER;
```

## Performance Optimization

### Indexes (Already Configured)
```sql
-- Primary indexes on foreign keys
INDEX: fact_checks(user_id)

-- Unique indexes prevent duplicates
UNIQUE: users(email)
UNIQUE: users(username)
```

### Query Optimization Tips
1. Always use pagination for large result sets
2. Select only needed columns
3. Use WHERE clauses to filter data
4. Consider caching frequently accessed data

## Troubleshooting

### Connection Failed
```
Error: "connect ECONNREFUSED"
Solution: 
1. Check DATABASE_URL in .env
2. Verify PostgreSQL is running
3. Confirm database exists and user has permissions
```

### Table Already Exists
```
Error: "relation already exists"
Solution: Tables are already set up, skip db:push for existing DBs
```

### Permission Denied
```
Error: "permission denied for schema public"
Solution: Grant permissions:
GRANT ALL PRIVILEGES ON SCHEMA public TO your_user;
```

### Timeout Issues
```
Error: "query timeout"
Solution: 
1. Optimize database queries
2. Add indexes to frequently queried columns
3. Increase connection timeout in DATABASE_URL
```

## Best Practices

✅ **DO:**
- Always validate user input before storing
- Use parameterized queries (Drizzle does this automatically)
- Hash passwords with bcryptjs
- Implement rate limiting on auth endpoints
- Regular database backups
- Monitor query performance
- Use connection pooling

❌ **DON'T:**
- Store passwords in plain text
- Expose DATABASE_URL in code or git
- Use default credentials in production
- Skip SSL for production databases
- Skip input validation
- Store sensitive data without encryption

## Next Steps

1. ✅ Set up PostgreSQL or Neon
2. ✅ Add DATABASE_URL to .env
3. ✅ Run `npm run db:push`
4. ✅ Start the dev server: `npm run dev`
5. ✅ Test registration and login
6. ✅ Verify dashboard shows real user counts

## Files Involved

- `drizzle.config.ts` - Database configuration
- `shared/schema.ts` - Table definitions
- `server/storage.ts` - Database queries
- `server/routes.ts` - API endpoints
- `.env` - Environment variables

## Support & Documentation

- 📖 [Drizzle ORM Docs](https://orm.drizzle.team)
- 🐘 [PostgreSQL Docs](https://www.postgresql.org/docs)
- ☁️ [Neon Docs](https://neon.tech/docs)
- 🔐 [Bcryptjs Docs](https://github.com/dcodeIO/bcrypt.js)

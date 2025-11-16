# ✅ Database Setup Checklist

## Pre-Setup
- [ ] You have PostgreSQL installed OR Neon account created
- [ ] Node.js and npm are installed
- [ ] Project files are downloaded

## Quick Setup (5 minutes)

### Choose Your Database Provider

#### Option A: Neon (Cloud - Recommended) ☁️
```bash
1. [ ] Go to https://console.neon.tech
2. [ ] Create account and new project
3. [ ] Copy connection string
4. [ ] Paste in .env as DATABASE_URL
5. [ ] Run: npm run db:push
```

#### Option B: Local PostgreSQL 🖥️
```bash
1. [ ] Install PostgreSQL
2. [ ] Start PostgreSQL service
3. [ ] Create database: createdb sauticheck
4. [ ] Add DATABASE_URL to .env
5. [ ] Run: npm run db:push
```

## Configuration

### .env File Setup
```bash
[ ] Open .env file
[ ] Add: DATABASE_URL=postgresql://user:password@host/db
[ ] Add: GROK_API_KEY=your_key
[ ] Add: JWT_SECRET=your_secret
[ ] Save file
```

### Database Connection String Format
```
postgresql://username:password@hostname:port/database

Examples:
- Local: postgresql://postgres:password@localhost:5432/sauticheck
- Neon: postgresql://user:pass@ep-xyz.neon.tech/sauticheck?sslmode=require
```

## Deploy Schema

```bash
[ ] Run: npm run db:push
[ ] Wait for "✅ Tables created successfully"
[ ] Check for any error messages
[ ] Resolve errors if any
```

## Verify Setup

```bash
[ ] Start dev server: npm run dev
[ ] Check console for "✅ Database connected"
[ ] Go to http://localhost:5000
[ ] Try registering a new user
[ ] Verify user was created in database
[ ] Try logging in
[ ] Check user dashboard shows correct data
```

## Database Tables Created

- [ ] `users` - User accounts (with passwords hashed)
- [ ] `articles` - News articles
- [ ] `civic_alerts` - Civic notifications
- [ ] `jobs` - Job listings
- [ ] `fact_checks` - Fact-check history

## Data Security

- [ ] Passwords stored as bcryptjs hashes (not plain text)
- [ ] Database URL in .env (not in code)
- [ ] JWT tokens have 7-day expiry
- [ ] User sessions properly managed

## Test Real Data Tracking

```bash
[ ] Register a new user
[ ] View an article (articles_read increments)
[ ] Submit a fact-check (facts_checked increments)
[ ] Bookmark content (bookmarks_count increments)
[ ] Dashboard shows updated counts
[ ] Log out and back in - counts persist
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `connect ECONNREFUSED` | Check DATABASE_URL, restart PostgreSQL |
| `database does not exist` | Run `createdb sauticheck` (local) or use Neon |
| `permission denied` | Check user has database privileges |
| `relation already exists` | Tables already created, just run app |
| `SSL error` | Add `?sslmode=require` to connection string |

## Neon-Specific Steps

If using Neon:
```bash
1. [ ] Create account at console.neon.tech
2. [ ] Click "Create a project"
3. [ ] Select PostgreSQL version
4. [ ] Copy "Connection string" (starts with postgresql://)
5. [ ] Paste exactly as DATABASE_URL in .env
6. [ ] Include ?sslmode=require at the end
7. [ ] Run: npm run db:push
```

## PostgreSQL Local Steps

If using local PostgreSQL:
```bash
# Windows
[ ] Install PostgreSQL from postgresql.org
[ ] Remember the password for 'postgres' user
[ ] DATABASE_URL=postgresql://postgres:YourPassword@localhost:5432/sauticheck

# macOS
[ ] brew install postgresql
[ ] brew services start postgresql
[ ] createdb sauticheck
[ ] DATABASE_URL=postgresql://postgres@localhost:5432/sauticheck

# Linux
[ ] sudo apt-get install postgresql
[ ] sudo systemctl start postgresql
[ ] sudo -u postgres createdb sauticheck
[ ] DATABASE_URL=postgresql://postgres@localhost:5432/sauticheck
```

## Next: Run the Application

After all checkboxes are complete:

```bash
npm run dev
```

You should see:
```
✅ Server running on http://localhost:5000
✅ Database connected successfully
```

## Credentials Stored

User registration stores:
```
✅ Username (unique)
✅ Email (unique, for login)
✅ Password (hashed with bcryptjs, 10 rounds)
✅ First Name
✅ Last Name
✅ Location (default: Kenya)
✅ Role (default: user)
✅ Created timestamp
```

## Key Files

- `.env` - Database connection string
- `drizzle.config.ts` - Database config
- `shared/schema.ts` - Table definitions
- `server/storage.ts` - Database queries
- `server/routes.ts` - API endpoints

## Support

If you need help:
1. Check DATABASE_SETUP.md for detailed guide
2. Verify .env file has DATABASE_URL
3. Ensure PostgreSQL is running
4. Check error messages in console
5. Review troubleshooting section

---

**✅ Once all boxes are checked, your database is ready to use!**

# SQLite Database Setup for Sauti.Check

## Overview

This project now uses **SQLite** as the local database solution for storing all credentials, user data, articles, civic alerts, and job information. SQLite provides a zero-configuration, file-based relational database that's perfect for this application.

## Database Files

- **Location**: `server/sauti.db`
- **Type**: SQLite 3 database
- **Size**: Grows dynamically as data is added

## Setup Instructions

### 1. Install Dependencies

The following packages have been added to support SQLite:

```bash
npm install better-sqlite3
npm install drizzle-orm
npm install @types/better-sqlite3  # For TypeScript support
```

### 2. Database Initialization

The database is automatically initialized when the server starts. The `server/db.ts` file handles:

- Creating the SQLite database file if it doesn't exist
- Creating all necessary tables with proper schema
- Creating indexes for optimized queries
- Seeding default data (admin user, sample articles)

### 3. Starting the Server

```bash
npm run dev
```

The server will automatically:
1. Connect to or create the SQLite database
2. Initialize all tables
3. Seed sample data if tables are empty
4. Start listening on the configured port

## Database Schema

### Tables

#### Users
- Stores user credentials and profile information
- Fields: `id`, `username`, `email`, `password`, `firstName`, `lastName`, `location`, `role`, `articlesRead`, `factsChecked`, `bookmarksCount`, `createdAt`

#### Articles
- Stores news articles and civic information
- Fields: `id`, `title`, `excerpt`, `content`, `category`, `source`, `author`, `imageUrl`, `verified`, `publishedAt`, `createdAt`
- Categories: Politics, Economy, Education, Health, Infrastructure

#### CivicAlerts
- Important civic information and announcements
- Fields: `id`, `title`, `message`, `type`, `category`, `actionText`, `actionUrl`, `isActive`, `createdAt`

#### Jobs
- Employment opportunities
- Fields: `id`, `title`, `company`, `location`, `type`, `description`, `requirements`, `salary`, `applicationUrl`, `postedAt`, `expiresAt`
- Types: full-time, part-time, contract, internship

#### FactChecks
- Records of fact-checking operations
- Fields: `id`, `userId`, `text`, `result`, `confidence`, `explanation`, `sources`, `createdAt`
- Results: true, false, partly-true, unverified

### Default Admin User

- **Username**: `admin`
- **Email**: `admin@sauticheck.com`
- **Password**: `admin123`

## Configuration Files

### `server/db.ts`
Main database initialization and setup file. Contains:
- Database connection setup
- Table creation logic
- Data seeding functions
- Database utilities

### `shared/schema.ts`
Drizzle ORM schema definitions. Defines all table structures and type definitions.

### `drizzle.config.ts`
Drizzle Kit configuration for SQLite support.

### `server/storage.ts`
Storage layer implementation using SQLite. Provides all data access methods:
- User CRUD operations
- Article retrieval and filtering
- Civic alert management
- Job listings
- Fact check tracking

## Data Access Layer

The `SQLiteStorage` class provides a consistent interface for all database operations:

```typescript
// User operations
storage.getUser(id)
storage.getUserByEmail(email)
storage.getUserByUsername(username)
storage.createUser(data)
storage.updateUser(id, updates)

// Article operations
storage.getArticles(limit, offset, category)
storage.getArticle(id)
storage.createArticle(data)

// Civic Alert operations
storage.getCivicAlerts(limit)
storage.createCivicAlert(data)

// Job operations
storage.getJobs(limit, type)
storage.createJob(data)

// Fact Check operations
storage.createFactCheck(data)
storage.getFactChecksByUser(userId)
```

## Timestamps

All timestamps are stored as **milliseconds since epoch** (Unix timestamp in milliseconds) for consistency with JavaScript's `Date` object.

Conversion examples:
```typescript
// Store: Date.now()
// Retrieve and convert: new Date(timestampMs)
```

## Indexes

For optimal query performance, the following indexes are created:

- `idx_users_email` - Fast lookups by email
- `idx_users_username` - Fast lookups by username
- `idx_articles_category` - Fast filtering by category
- `idx_fact_checks_user_id` - Fast lookups by user

## Backup and Restore

### Backup
```bash
# Simply copy the database file
cp server/sauti.db server/sauti.db.backup
```

### Restore
```bash
# Replace the current database with backup
cp server/sauti.db.backup server/sauti.db
```

## Development Notes

1. **No network required**: SQLite doesn't need a server process
2. **Single file**: The entire database is one file that can be easily backed up
3. **ACID compliance**: All transactions are atomic, consistent, isolated, and durable
4. **Type-safe queries**: Drizzle ORM provides TypeScript types for all queries
5. **Automatic migrations**: Schema changes can be managed through Drizzle

## Troubleshooting

### Database locked error
If you see "database is locked" errors:
- Ensure only one process is using the database
- Check that the server process is not hanging
- Restart the server

### Permission errors
- Ensure the `server/` directory has write permissions
- Check that `sauti.db` file is not read-only

### Data not persisting
- Verify that the `server/sauti.db` file is being created
- Check server logs for initialization errors
- Ensure the application has write permissions to the server directory

## Migration to Production

When deploying to production:

1. Back up the current `sauti.db` file
2. Deploy the updated code
3. The database schema will automatically initialize if needed
4. Restore any backed-up data if necessary

## Future Enhancements

- Add migration system for schema changes
- Implement database connection pooling for concurrent access
- Add query logging and performance monitoring
- Implement automated backups
- Add database validation and integrity checks

## Support

For issues related to the database setup, check:
1. `server/db.ts` for initialization logic
2. `server/storage.ts` for query implementations
3. `shared/schema.ts` for schema definitions
4. Server logs for detailed error messages

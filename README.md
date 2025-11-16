# PennyLane Support Platform

A lightweight full-stack application that ingests the provided PennyLane challenge and support-conversation datasets, normalizes them with Prisma, and exposes a clean interface plus APIs for learners and support engineers.

## Tech stack & architecture

- **Next.js 16 / React 19** 
- **Prisma**
- **SQLite**
- **TypeScript + Zod**

### Directory map

`data/` Raw JSON exports provided in the prompt
`prisma/schema.prisma` Database schema & enums
`scripts/seed.ts` Imports both JSON files, populate relational tables
`src/app/` Next.js routes (UI + API) and global styles
`src/components/` Reusable UI widgets (cards, forms, support dashboard)
`src/lib/` Prisma client wrapper, form schemas, helper utilities

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure the database (optional)

SQLite is the default (no env needed). To use another database, create `.env`:

```bash
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DB_NAME?schema=public"
```

Run Prisma against your chosen DB with the same commands below.

### 3. Apply migrations & seed data

```bash
npx prisma migrate deploy

npm run seed
```

### 4. Start the dev server

```bash
npm run dev
```

The app runs at http://localhost:3000.

## Key features

- Browse all PennyLane coding challenges with metadata and hints
- Open new support conversations from the homepage or per-challenge view
- Dedicated support desk dashboard to assign, reply, and update statuses
- JSON APIs for challenges and conversations to integrate with other tools

## API overview
`GET /api/challenges` List challenges (filter via `search`, `difficulty`, `category`)
`GET /api/conversations` List support threads
`POST /api/conversations` Create a conversation
`PATCH /api/conversations/:id` Update status, priority, or assignment
`POST /api/conversations/:id/posts` Append a reply

## Available scripts

```bash
npm run dev     # next dev
npm run build   # next build
npm run start   # next start
npm run lint    # eslint . --ext .ts,.tsx
npm run seed    # tsx scripts/seed.ts
```

## Verification

```bash
npm run lint   # ESLint (flat config)
npm run build  # Ensures Next.js compiles in production mode
```



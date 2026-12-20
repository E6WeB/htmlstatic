# Neon

> Serverless managed Postgres with instant database branching and a generous free tier.

- **Official Website**: <a href="https://neon.com/" target="_blank" rel="noopener noreferrer">neon.com</a>
- **Category**: [Database & Backend-as-a-Service](../../README.md#database--backend-as-a-service)
- **Type**: Serverless Postgres Database
- **Pricing / License**: Open Source, Freemium

---

## Overview

Neon is a modern serverless Postgres platform that separates compute from storage, allowing databases to scale to zero when idle and spin back up in milliseconds. It pairs seamlessly with serverless API routes and edge functions serving Jamstack or static-first apps.

Its free tier includes generous project limits—1 GB storage per project, 100 projects, 10 branches per project, and 5 GB of S3-compatible object storage.

---

## Key Highlights & Features

- **Serverless & Scale-to-Zero**: Only uses compute when queries arrive.
- **Database Branching**: Spin up isolated Postgres branches for preview deployments.
- **Generous Free Tier**: Up to 100 projects, 1 GB storage per project, and 10 branches/project.
- **HTTP/Serverless Driver**: Query Postgres directly from edge runtimes like Cloudflare Workers.

---

## How It Works with Static Websites

Use Neon's serverless driver inside a companion edge or serverless function:

```javascript
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);
const rows = await sql`SELECT title, slug FROM posts ORDER BY created_at DESC LIMIT 10`;
```

---

## When to Use It

- Static-first sites backed by lightweight serverless APIs that need real relational SQL.
- Preview-branch workflows where every PR gets its own test database.
- Side projects hosting many small Postgres databases under one free account.


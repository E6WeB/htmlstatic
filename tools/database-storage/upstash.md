# Upstash

> Serverless Redis and key-value data platform with HTTP access and 500K free commands/month.

- **Official Website**: <a href="https://upstash.com/" target="_blank" rel="noopener noreferrer">upstash.com</a>
- **Category**: [Database & Backend-as-a-Service](../../README.md#database--backend-as-a-service)
- **Type**: Serverless Redis / Key-Value Store
- **Pricing / License**: Freemium

---

## Overview

Upstash offers serverless Redis designed specifically for edge and Jamstack architectures. Unlike traditional Redis servers that require persistent TCP connections, Upstash exposes a fast REST API that works from Cloudflare Workers, Vercel Edge Functions, Deno Deploy, and Netlify Functions.

Its free tier provides 500,000 commands per month and up to 256 MB of storage—perfect for page-view counters, rate limiting, caching, and lightweight feature flags on static sites.

---

## Key Highlights & Features

- **HTTP/REST API**: Query Redis from any serverless or edge runtime with zero connection pooling issues.
- **500K Free Commands/Month**: Plus up to 256 MB max database size on the free tier.
- **Global Replication**: Replicate reads across regions for ultra-low latency.
- **Ideal for Micro-State**: View counters, likes, leaderboards, caches, and API rate limiting.

---

## How It Works with Static Websites

Increment and read a counter from a serverless function using the Upstash Redis REST SDK:

```javascript
import { Redis } from '@upstash/redis';

const redis = Redis.fromEnv();
const views = await redis.incr('page:home:views');
```

---

## When to Use It

- Adding simple view counters, upvotes, or likes to a static blog via an edge function.
- Caching external API responses to stay within third-party rate limits.
- Rate-limiting contact form endpoints or serverless APIs.


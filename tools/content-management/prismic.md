# Prismic

> Headless CMS with slice-based page building and unlimited API calls on the free tier.

- **Official Website**: <a href="https://www.prismic.io/" target="_blank" rel="noopener noreferrer">prismic.io</a>
- **Category**: [Content Management](../../README.md#content-management)
- **Type**: Headless CMS
- **Pricing / License**: Freemium

---

## Overview

Prismic is a hosted headless CMS centered around "Slices"—reusable page sections that content editors can assemble into new landing pages without developer intervention.

Its free Community plan is great for solo creators, offering unlimited API calls, documents, custom types, assets, and locales for 1 user.

---

## Key Highlights & Features

- **Unlimited Free Usage (1 User)**: Unlimited API calls, documents, custom types, assets, and locales.
- **Slice Machine**: Define reusable UI sections locally and sync schemas with Prismic.
- **Hosted Image CDN**: Powered by Imgix for on-the-fly resizing and optimization.
- **Scheduled Publishing**: Queue content releases and trigger static rebuilds automatically.

---

## How It Works with Static Websites

Query your repository's REST API directly during build time or in vanilla JS:

```javascript
const repo = 'your-repo-name';
const apiMeta = await fetch(`https://${repo}.cdn.prismic.io/api/v2`).then(r => r.json());
const ref = apiMeta.refs[0].ref;
const docs = await fetch(`https://${repo}.cdn.prismic.io/api/v2/documents/search?ref=${ref}`).then(r => r.json());
```

---

## When to Use It

- Solo developers and freelancers building static sites with flexible landing pages.
- Projects wanting unlimited API calls and documents on a free CMS tier.
- Sites pairing static generation (Astro, Next.js, Nuxt, Eleventy) with scheduled publishing.


# Cosmic

> API-first headless CMS with REST and GraphQL APIs for modern static sites.

- **Official Website**: <a href="https://www.cosmicjs.com/" target="_blank" rel="noopener noreferrer">cosmicjs.com</a>
- **Category**: [Content Management](../../README.md#content-management)
- **Type**: Headless CMS
- **Pricing / License**: Freemium

---

## Overview

Cosmic is a cloud headless CMS designed to let developers and content editors collaborate seamlessly. Content lives in flexible "Buckets" with customizable object types, media hosting, and instant delivery through both REST and GraphQL APIs.

Its starter free tier makes it easy to wire structured blog posts, portfolios, or documentation into Astro, Eleventy, Next.js, or vanilla JavaScript sites.

---

## Key Highlights & Features

- **REST & GraphQL APIs**: Query content in whichever format fits your static build.
- **Hosted Media CDN**: Upload and deliver images alongside your structured entries.
- **Webhooks & Previews**: Automatically rebuild your static site when editors publish updates.
- **Clean Editorial UI**: Intuitive dashboard for non-technical content contributors.

---

## How It Works with Static Websites

Fetch published entries from Cosmic's REST API:

```javascript
const bucket = 'YOUR_BUCKET_SLUG';
const key = 'YOUR_READ_KEY';
const res = await fetch(`https://api.cosmicjs.com/v3/buckets/${bucket}/objects?read_key=${key}`);
const { objects } = await res.json();
```

---

## When to Use It

- Static sites with non-technical editors needing a friendly hosted CMS.
- Projects that want both REST and GraphQL endpoints out of the box.
- Small Jamstack apps managing blogs, landing pages, and media in one place.


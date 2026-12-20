# DatoCMS

> GraphQL-based headless CMS with built-in image optimization and fast global CDN.

- **Official Website**: <a href="https://www.datocms.com/" target="_blank" rel="noopener noreferrer">datocms.com</a>
- **Category**: [Content Management](../../README.md#content-management)
- **Type**: Headless CMS
- **Pricing / License**: Freemium

---

## Overview

DatoCMS is a streamlined GraphQL headless CMS built with static sites and Jamstack teams in mind. It offers a clean editing interface, modular content blocks, localization, and automatic responsive image handling via Imgix.

Its free tier includes 100K API calls per month, making it well-suited for small-to-medium static projects, portfolios, and documentation sites.

---

## Key Highlights & Features

- **GraphQL API**: Fetch the exact fields your static templates need in a single request.
- **Responsive Image Pipeline**: Automatically generates WebP/AVIF variants and blur-up placeholders.
- **SEO & Preview Tools**: Built-in metadata fields and live preview webhooks.
- **Clean Editor Experience**: Fast, intuitive UI for non-technical editors.

---

## How It Works with Static Websites

Send a GraphQL query to DatoCMS during your static site build:

```javascript
const res = await fetch('https://graphql.datocms.com/', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: 'Bearer YOUR_READONLY_TOKEN',
  },
  body: JSON.stringify({
    query: '{ allPosts { id title slug } }',
  }),
});
const { data } = await res.json();
```

---

## When to Use It

- Small static sites that prefer a clean GraphQL API over REST.
- Media-heavy portfolios needing responsive image placeholders automatically.
- Projects pairing headless content with Astro, Eleventy, or Hugo builds.


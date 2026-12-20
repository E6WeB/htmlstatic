# Hygraph

> GraphQL-native headless CMS and content federation platform with a free tier.

- **Official Website**: <a href="https://hygraph.com/" target="_blank" rel="noopener noreferrer">hygraph.com</a>
- **Category**: [Content Management](../../README.md#content-management)
- **Type**: Headless CMS
- **Pricing / License**: Freemium

---

## Overview

Hygraph (formerly GraphCMS) is a GraphQL-native headless CMS designed for structured content and API federation. It lets you model rich relationships between content types and pull data from external APIs alongside your CMS entries.

Its free tier is tailored for small projects, personal sites, and prototypes that want full GraphQL schema tooling without running a database.

---

## Key Highlights & Features

- **GraphQL-Native Architecture**: Auto-generated queries, mutations, and nested relational filtering.
- **Content Federation**: Combine CMS entries with external REST/GraphQL data sources.
- **Built-In Localization**: Serve structured content across multiple locales easily.
- **Webhooks for Static Builds**: Automatically rebuild your static site when content changes.

---

## How It Works with Static Websites

Query your Hygraph content endpoint using standard `fetch()`:

```javascript
const res = await fetch('YOUR_HYGRAPH_ENDPOINT', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    query: '{ posts { title slug excerpt } }',
  }),
});
const { data } = await res.json();
```

---

## When to Use It

- Static sites with strongly relational content models (authors, categories, docs, products).
- Developers who prefer working exclusively with GraphQL APIs.
- Projects combining CMS content with third-party APIs in a single query.


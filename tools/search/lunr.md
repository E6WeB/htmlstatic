# Lunr

> Lightweight, zero-server client-side full-text search library for static sites.

- **Official Website**: <a href="https://lunrjs.com/" target="_blank" rel="noopener noreferrer">lunrjs.com</a>
- **Category**: [Search](../../README.md#search)
- **Type**: Client-Side Search Library
- **Pricing / License**: Open Source, Free

---

## Overview

Lunr is a classic, lightweight JavaScript search library that brings full-text search—complete with stemming, relevance scoring, and fuzzy matching—directly into the browser with zero backend server or third-party API calls.

For static blogs and documentation sites, you can build the search index once during your build step (or on page load for smaller catalogs) and search instantly offline.

---

## Key Highlights & Features

- **Zero Server Needed**: Runs 100% in the browser with no external search hosting fees.
- **Small & Fast**: Lightweight dependency-free JavaScript library.
- **Full-Text Features**: Supports field boosting, wildcards, fuzzy matching, and stemming.
- **Pre-Built Indexes**: Serialize indexes to JSON during your static build for fast page loads.

---

## How It Works with Static Websites

Create and query a search index right in vanilla JavaScript:

```javascript
const idx = lunr(function () {
  this.ref('id');
  this.field('title');
  this.field('body');
  documents.forEach(doc => this.add(doc));
});

const results = idx.search('static hosting');
```

---

## When to Use It

- Small-to-medium static blogs, docs, and directories needing instant offline search.
- Privacy-focused sites avoiding external SaaS search APIs.
- Projects wanting full control over search scoring and UI markup.


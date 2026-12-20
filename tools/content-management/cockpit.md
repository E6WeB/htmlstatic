# Cockpit

> Self-hosted, open-source API-driven headless CMS with zero bloat.

- **Official Website**: <a href="https://getcockpit.com/" target="_blank" rel="noopener noreferrer">getcockpit.com</a>
- **Category**: [Content Management](../../README.md#content-management)
- **Type**: Self-Hosted Headless CMS
- **Pricing / License**: Open Source, Free

---

## Overview

Cockpit is a lightweight, self-hosted headless CMS built for developers who want complete ownership over their content and data. It manages structured collections, singletons, and media assets through a clean admin UI and exposes everything via fast JSON REST APIs.

Because it can run on SQLite with zero database server setup, it pairs neatly with static site generators and Jamstack builds.

---

## Key Highlights & Features

- **Open Source & Self-Hosted**: Full data ownership with no SaaS seat limits or vendor lock-in.
- **SQLite Support**: Drop onto a cheap VPS or local server with minimal setup.
- **Clean REST API**: Fetch collections, pages, and assets straight into your static build.
- **Localization & Roles**: Built-in multi-language fields and user permissions.

---

## How It Works with Static Websites

Fetch structured content from your Cockpit instance during your static site build:

```javascript
const res = await fetch('https://cms.yoursite.com/api/content/items/posts', {
  headers: { 'api-key': process.env.COCKPIT_API_KEY },
});
const posts = await res.json();
```

---

## When to Use It

- Teams wanting a self-hosted headless CMS without WordPress bloat.
- Static sites pulling structured content via REST API at build time.
- Projects requiring complete ownership and privacy over CMS data.


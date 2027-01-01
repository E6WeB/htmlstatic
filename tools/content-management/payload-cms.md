# Payload CMS

> Open-source, code-first TypeScript headless CMS with REST and GraphQL APIs, customizable admin UI, and flexible database support.

1. **Official Website**: <a href="https://payloadcms.com/" target="_blank" rel="noopener noreferrer">payloadcms.com</a>
2. **Category**: [Content Management](../../README.md#content-management)
3. **Type**: Open Source Headless CMS
4. **Pricing / License**: Open Source (MIT)

- **Tags**: `payload-cms`, `headless-cms`, `typescript`, `graphql`, `rest-api`, `self-hosted`, `nextjs`, `astro`, `open-source`
---

## Overview

**Payload CMS** is an open-source, TypeScript-first headless CMS and application framework. Instead of clicking through a hosted dashboard to define schemas, you define collections, fields, access control, and hooks directly in version-controlled TypeScript code.

For static and hybrid sites, Payload exposes fast REST and GraphQL APIs (plus local TypeScript APIs) so generators like Astro, Next.js, or Eleventy can pull structured content at build time.

---

## Key Highlights & Features

1. **Code-First TypeScript Schemas**: Define content models, validation, and permissions in TypeScript with end-to-end type safety.
2. **REST & GraphQL APIs**: Query collections, globals, and media assets from any static site generator at build time.
3. **Self-Hosted & Vendor-Free**: Run Payload on your own server or cloud with Postgres, SQLite, or MongoDB—no proprietary lock-in.
4. **Rich Lexical Editor & Media Management**: Includes a modern block-based rich text editor, image resizing, and upload handling.
5. **Webhooks & Rebuild Hooks**: Trigger static site rebuilds automatically whenever editors publish or update content.

---

## How It Works with Static Websites

Fetch published posts from Payload's REST API during your static site build:

```javascript
// Fetch published articles at build time (e.g., in Astro or Node.js)
const res = await fetch('https://cms.example.com/api/posts?where[_status][equals]=published');
const { docs: posts } = await res.json();
```

---

## When to Use It

1. Teams that want headless CMS content modeling tracked in Git alongside their codebase.
2. Static and Jamstack sites needing structured editorial workflows, role-based access, and automatic build webhooks.
3. Projects that require full self-hosting control over their database and media storage.

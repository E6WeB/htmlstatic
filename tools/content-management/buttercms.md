# ButterCMS

> API-first headless CMS and blogging engine built for fast website integration.

- **Official Website**: <a href="https://buttercms.com/" target="_blank" rel="noopener noreferrer">buttercms.com</a>
- **Category**: [Content Management](../../README.md#content-management)
- **Type**: Headless CMS
- **Pricing / License**: Freemium

---

## Overview

ButterCMS is a hosted, API-first headless CMS focused on simplicity for marketing sites, blogs, and landing pages. It includes a ready-to-use blogging engine, flexible page types, SEO fields, and webhooks for triggering automated static rebuilds.

Because it is completely decoupled from your frontend, it works with any static site generator or plain JavaScript frontend.

---

## Key Highlights & Features

- **Turnkey Blog Engine**: Ready-made posts, categories, tags, and RSS metadata out of the box.
- **Component-Based Pages**: Build reusable landing-page templates for marketing teams.
- **Clean REST API & SDKs**: Straightforward integration with Node, Astro, Next.js, and vanilla JS.
- **Webhooks & Scheduling**: Schedule posts and rebuild static output automatically on publish.

---

## How It Works with Static Websites

Pull blog posts from ButterCMS's API at build time or client side:

```javascript
const res = await fetch('https://api.buttercms.com/v2/posts/?auth_token=YOUR_READ_TOKEN');
const { data: posts } = await res.json();
```

---

## When to Use It

- Marketing and company static sites needing an easy blog for non-technical writers.
- Teams migrating off WordPress while keeping familiar blogging features.
- Projects that want clean SEO metadata fields and content scheduling built in.


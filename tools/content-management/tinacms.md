# TinaCMS

> Open-source, Git-backed headless CMS with visual editing for Markdown, MDX, and JSON.

- **Official Website**: <a href="https://tina.io/" target="_blank" rel="noopener noreferrer">tina.io</a>
- **Category**: [Content Management](../../README.md#content-management)
- **Type**: Git-Backed Headless CMS
- **Pricing / License**: Open Source, Freemium

---

## Overview

TinaCMS is an open-source headless CMS that stores your content directly inside your Git repository as Markdown, MDX, or JSON files. Unlike database-backed CMS platforms, your content stays version-controlled alongside your code.

It pairs smoothly with static site generators like Astro, Eleventy, Hugo, and Next.js, giving editors a visual sidebar to update pages and commit changes automatically. The free basic tier supports 2 users.

---

## Key Highlights & Features

- **Git-Backed Storage**: Content lives in your repo as plain Markdown, MDX, or JSON files.
- **Visual Editing**: Edit pages side by side with a live preview of your site.
- **Zero Lock-In**: Open-source core that can be self-hosted or paired with TinaCloud.
- **Free Starter Tier**: Includes 2 users on TinaCloud at no cost.

---

## How It Works with Static Websites

Define a content schema in `tina/config.ts` pointing at your static site's content folder:

```javascript
import { defineConfig } from 'tinacms';

export default defineConfig({
  branch: 'main',
  schema: {
    collections: [
      {
        name: 'post',
        label: 'Posts',
        path: 'content/posts',
        fields: [
          { type: 'string', name: 'title', label: 'Title', required: true },
          { type: 'rich-text', name: 'body', label: 'Body', isBody: true },
        ],
      },
    ],
  },
});
```

---

## When to Use It

- Static blogs and documentation sites that already store content in Git.
- Teams wanting visual live-preview editing without leaving Markdown/MDX.
- Projects avoiding external database lock-in.


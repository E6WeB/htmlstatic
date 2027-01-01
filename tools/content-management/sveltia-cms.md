# Sveltia CMS

> Fast, lightweight, open-source Git-based headless CMS designed as a modern drop-in replacement for Decap/Netlify CMS.

1. **Official Website**: <a href="https://github.com/sveltia/sveltia-cms" target="_blank" rel="noopener noreferrer">github.com/sveltia/sveltia-cms</a>
2. **Category**: [Content Management](../../README.md#content-management)
3. **Type**: Git-Based Headless CMS
4. **Pricing / License**: Open Source (MIT)

- **Tags**: `sveltia-cms`, `git-cms`, `headless-cms`, `decap-cms`, `markdown`, `static-site`, `github`, `open-source`
---

## Overview

**Sveltia CMS** is an open-source, lightweight Git-based headless CMS built with Svelte. Designed as a modern, actively maintained successor to Decap CMS (formerly Netlify CMS), it lets editors create and edit Markdown, JSON, YAML, and TOML content directly in your GitHub or GitLab repository via a fast browser UI—with zero backend database required.

---

## Key Highlights & Features

1. **Drop-In `config.yml` Compatibility**: Works with existing Decap/Netlify CMS configurations for a smooth migration.
2. **Lightweight & Fast**: Single-script admin UI (~500 KB) with instant search, sorting, and media management.
3. **Zero Database**: Stores all posts, pages, and assets as plain files in your Git repository.
4. **Rich Media & Stock Photo Support**: Built-in drag-and-drop uploads plus optional Pexels/Unsplash/Pixabay integration.
5. **Multilingual & GraphQL-Free**: Native i18n field support and direct Git commits without needing a separate CMS server.

---

## How It Works with Static Websites

Drop an `admin/index.html` file into your static site's `public/` or root folder alongside `admin/config.yml`:

```html
<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>Content Manager</title>
</head>
<body>
  <script src="https://unpkg.com/@sveltia/cms/dist/sveltia-cms.js"></script>
</body>
</html>
```

---

## When to Use It

1. Static websites (Astro, Hugo, Eleventy, Jekyll) hosted on GitHub Pages, Cloudflare Pages, or Netlify that need a visual editor.
2. Teams migrating off Decap CMS who want faster performance and active maintenance.
3. Projects that want content stored cleanly in Git without paying for a hosted CMS database.

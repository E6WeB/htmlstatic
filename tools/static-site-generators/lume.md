# Lume

> Fast, flexible open-source static site generator built on Deno with zero-config TypeScript, Markdown, and plugin support.

1. **Official Website**: <a href="https://lume.land/" target="_blank" rel="noopener noreferrer">lume.land</a>
2. **Category**: [Static Site Generators](../../README.md#static-site-generators)
3. **Type**: Static Site Generator (Deno)
4. **Pricing / License**: Open Source (MIT)

- **Tags**: `lume`, `deno`, `ssg`, `static-site-generator`, `typescript`, `markdown`, `plugins`, `open-source`
---

## Overview

**Lume** is an open-source static site generator for Deno inspired by Eleventy and Jekyll. It supports multiple template engines out of the box (Vento, Nunjucks, Eta, JSX, Markdown, YAML, JSON) and ships with built-in plugins for CSS, esbuild, Pagefind search, sitemaps, and RSS feeds—without needing a sprawling `node_modules` folder.

---

## Key Highlights & Features

1. **Deno-Native**: Runs on Deno with TypeScript support out of the box and zero `node_modules` bloat.
2. **Multi-Format Templates**: Mix Markdown, Vento, Nunjucks, JSX, and data files (`_data.json`, `_data.ts`) in one project.
3. **Rich Built-In Plugins**: Includes first-party plugins for Tailwind CSS, Lightning CSS, esbuild, image optimization, Pagefind, and feeds.
4. **Data Cascade**: Share layout, metadata, and helper functions cleanly across folders.
5. **Fast Dev Server**: Live-reloading local preview server with fast incremental rebuilds.

---

## How It Works with Static Websites

Initialize a Lume site with Deno and output pure static HTML to `_site/`:

```bash
# Create a new Lume project
deno run -A https://lume.land/init.ts

# Build static output
deno task build
```

---

## When to Use It

1. Developers who like Eleventy's template flexibility and want a modern Deno + TypeScript workflow.
2. Content-heavy static blogs, docs, and marketing sites that benefit from built-in asset and search plugins.
3. Projects that want minimal dependency overhead and fast CI builds.

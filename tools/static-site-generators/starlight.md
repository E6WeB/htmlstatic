# Starlight

> Official open-source documentation theme and toolkit built on Astro with built-in Pagefind search, i18n, dark mode, and MDX support.

1. **Official Website**: <a href="https://starlight.astro.build/" target="_blank" rel="noopener noreferrer">starlight.astro.build</a>
2. **Category**: [Static Site Generators](../../README.md#static-site-generators)
3. **Type**: Documentation Static Site Framework
4. **Pricing / License**: Open Source (MIT)

- **Tags**: `starlight`, `astro`, `documentation`, `ssg`, `markdown`, `mdx`, `pagefind`, `i18n`, `open-source`
---

## Overview

**Starlight** is the official full-featured documentation theme built on top of [Astro](astro.md). It gives developers a fast, accessible, zero-JS-by-default documentation site out of the box, complete with automatic sidebar navigation, built-in Pagefind static search, light/dark themes, and internationalization (i18n).

Because Starlight is an Astro integration, you can write documentation in Markdown or MDX while embedding interactive React, Vue, Svelte, or Solid components only where needed.

---

## Key Highlights & Features

1. **Built-in Static Search**: Includes Pagefind integration out of the box with zero external search service required.
2. **Internationalization (i18n)**: First-class support for multi-language documentation trees, fallback pages, and localized UI labels.
3. **Markdown & MDX Ready**: Supports frontmatter metadata, expressive code blocks, callout asides, tabs, and custom components.
4. **Accessible & Fast**: Ships semantic HTML with keyboard-navigable sidebars, table of contents, and minimal client-side JavaScript.
5. **Extensible via Astro**: Add custom CSS, override built-in components, or connect plugins and content collections.

---

## How It Works with Static Websites

Scaffold a new Starlight documentation site in seconds and build it to pure static HTML:

```bash
# Create a new Starlight project
npm create astro@latest -- --template starlight

# Build static output to dist/
npm run build
```

---

## When to Use It

1. Open-source libraries, APIs, and SaaS products that need fast, searchable documentation hosted on any static host.
2. Teams already using Astro who want a polished docs sub-site without building navigation, search, and theming from scratch.
3. Multi-language documentation sites that need built-in i18n routing and fallback handling.

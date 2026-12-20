# Skypack

> Native ES module JavaScript CDN delivering optimized npm packages to the browser.

- **Official Website**: <a href="https://www.skypack.dev/" target="_blank" rel="noopener noreferrer">skypack.dev</a>
- **Category**: [CDNs & Asset Libraries](../../README.md#cdns--asset-libraries)
- **Type**: ES Module CDN
- **Pricing / License**: Free

---

## Overview

Skypack serves npm packages directly as browser-ready ES modules (`import ... from 'https://cdn.skypack.dev/...'`). It automatically handles bare module specifiers and serves optimized, cacheable builds with no bundler required.

Its free tier covers up to 1 million requests per domain per month.

---

## Key Highlights & Features

- **Direct ES Module Imports**: Use modern `import` syntax straight in `<script type="module">`.
- **Automatic Package Optimization**: Converts CommonJS/npm dependencies into browser-compatible ESM.
- **No Build Step Needed**: Ideal for static HTML demos and rapid prototyping.
- **1M Free Requests/Domain/Month**: Generous quota for personal sites and experiments.

---

## How It Works with Static Websites

Import any compatible npm package directly inside a module script tag:

```html
<script type="module">
  import confetti from 'https://cdn.skypack.dev/canvas-confetti';
  confetti();
</script>
```

---

## When to Use It

- Quick static HTML prototypes and demos using native ES modules.
- Loading npm packages directly without installing Node.js or configuring Vite.
- Note: For high-traffic production sites, also consider pinning versions on [jsDelivr](jsdelivr.md) or [UNPKG](unpkg.md).


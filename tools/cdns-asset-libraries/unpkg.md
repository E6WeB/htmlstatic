# UNPKG

> Fast, global CDN for every package published on npm.

- **Official Website**: <a href="https://unpkg.com/" target="_blank" rel="noopener noreferrer">unpkg.com</a>
- **Category**: [CDNs & Asset Libraries](../../README.md#cdns--asset-libraries)
- **Type**: Public Asset CDN
- **Pricing / License**: Open Source, Free

---

## Overview

UNPKG is a lightweight, global CDN that mirrors every file in every package published to the npm registry. If a library exists on npm, it is immediately accessible via a predictable `unpkg.com/package@version/file` URL.

It is especially handy for static HTML sites and small scripts where you want to browse or reference package files directly without running `npm install` or configuring a bundler.

---

## Key Highlights & Features

- **Instant npm Access**: Every published npm package and version is available automatically.
- **Predictable URLs**: Simple `package@version/path` syntax with optional semver ranges.
- **Directory Browsing**: Append a trailing slash to inspect the files inside any npm package.
- **Zero Setup**: No account, API key, or configuration required.

---

## How It Works with Static Websites

Link directly to a versioned file inside any npm package:

```html
<script src="https://unpkg.com/htmx.org@1.9.12/dist/htmx.min.js" defer></script>
<script src="https://unpkg.com/alpinejs@3.14.1/dist/cdn.min.js" defer></script>
```

---

## When to Use It

- Dropping lightweight libraries (like htmx, Alpine.js, or Lucide) into static HTML via `<script>`.
- Quickly testing or referencing any npm package in CodePen, demos, or docs.
- Browsing the built distribution files of an npm package in your browser.


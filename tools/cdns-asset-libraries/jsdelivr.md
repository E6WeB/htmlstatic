# jsDelivr

> Fast, reliable open-source CDN for npm, GitHub, and WordPress packages.

- **Official Website**: <a href="https://www.jsdelivr.com/" target="_blank" rel="noopener noreferrer">jsdelivr.com</a>
- **Category**: [CDNs & Asset Libraries](../../README.md#cdns--asset-libraries)
- **Type**: Public Asset CDN
- **Pricing / License**: Open Source, Free

---

## Overview

jsDelivr is a free, production-ready CDN designed for open-source projects. It pulls files directly from npm, GitHub, and Deno/JSR registries and serves them through a multi-CDN network with automatic failover.

Because it supports version pinning, minification, and file combining via URL parameters, static sites can load JavaScript libraries and stylesheets without maintaining a local build step.

---

## Key Highlights & Features

- **Multi-CDN Redundancy**: Combines multiple global CDN providers with automatic failover for high availability.
- **npm & GitHub Support**: Load any published npm package or GitHub release straight from a URL.
- **On-the-Fly Minification**: Append `.min.js` or `.min.css` to automatically serve minified assets.
- **ESM Ready**: Use `+esm` suffix to import ES modules directly in `<script type="module">`.

---

## How It Works with Static Websites

Include any npm package directly in your HTML `<head>` or before `</body>`:

```html
<!-- CSS library from npm -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/picnic@7.1.0/picnic.min.css">

<!-- JavaScript ES module -->
<script type="module">
  import confetti from 'https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/+esm';
  confetti();
</script>
```

---

## When to Use It

- Hand-coded HTML sites that load CSS/JS libraries without npm or a bundler.
- Pinning exact library versions with strong global uptime and failover.
- Rapid prototyping where installing local packages is unnecessary.


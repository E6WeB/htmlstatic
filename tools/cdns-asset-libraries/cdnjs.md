# cdnjs

> Free, open-source CDN for JavaScript and CSS libraries powered by Cloudflare.

- **Official Website**: <a href="https://cdnjs.com/" target="_blank" rel="noopener noreferrer">cdnjs.com</a>
- **Category**: [CDNs & Asset Libraries](../../README.md#cdns--asset-libraries)
- **Type**: Public Asset CDN
- **Pricing / License**: Open Source, Free

---

## Overview

cdnjs is one of the oldest and most trusted public CDNs on the web, serving thousands of popular JavaScript, CSS, and font libraries. Backed by Cloudflare's global edge network, it delivers assets with low latency and high reliability.

Each library entry includes copy-ready `<script>` and `<link>` tags with Subresource Integrity (SRI) hashes, making it easy to load dependencies safely in static HTML pages.

---

## Key Highlights & Features

- **Cloudflare-Powered**: Served globally from Cloudflare's edge with HTTP/3 and strong caching.
- **Built-In SRI Hashes**: Copy integrity attributes straight from the catalog to protect against tampered assets.
- **Massive Library Catalog**: Hosts thousands of well-known frontend libraries and historical versions.
- **Zero Cost**: Completely free for personal and commercial static sites.

---

## How It Works with Static Websites

Copy a version-pinned snippet with its Subresource Integrity hash into your HTML:

```html
<link
  rel="stylesheet"
  href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css"
  integrity="sha512-SnH5WK+bZxgPHs44uWIX+LLJAJ9/2PkPKZ5QiAj6Ta86w+fsb2TkcmfRyVX3pBnMFcV7oQPJkl9QevSCWr3W6A=="
  crossorigin="anonymous"
  referrerpolicy="no-referrer"
/>
```

---

## When to Use It

- Adding popular, stable frontend libraries (icons, animations, utility CSS) to static sites.
- Projects requiring easy-to-copy SRI hashes for tighter security.
- Zero-build HTML templates that need fast, cached asset delivery.


# Microlink.io

> API to turn any URL into structured metadata, link previews, and screenshots.

- **Official Website**: <a href="https://microlink.io/" target="_blank" rel="noopener noreferrer">microlink.io</a>
- **Category**: [Images & Optimization](../../README.md#images--optimization)
- **Type**: Screenshot & Metadata API
- **Pricing / License**: Freemium

---

## Overview

Microlink.io extracts normalized Open Graph metadata, favicons, logos, PDF captures, and full-page screenshots from any public URL via a clean REST API.

Its free tier gives you 50 requests per day with no credit card required, making it handy for static directories, link-in-bio pages, blog link cards, and automated thumbnail generation.

---

## Key Highlights & Features

- **Zero-Setup REST API**: Pass any URL to get clean JSON metadata or a screenshot URL.
- **Rich Link Previews**: Automatically extracts title, description, publisher, logo, and preview image.
- **Browser Screenshots**: Capture responsive desktop/mobile screenshots of live web pages.
- **50 Free Requests/Day**: Easy to use for small sites, build scripts, and prototypes.

---

## How It Works with Static Websites

Embed a live screenshot or fetch Open Graph metadata for a link card:

```html
<!-- Direct screenshot image -->
<img
  src="https://api.microlink.io/?url=https://example.com&screenshot=true&embed=screenshot.url"
  alt="Website preview"
  loading="lazy"
/>
```

---

## When to Use It

- Building rich link preview cards in blogs, newsletters, or curated directories.
- Automating Open Graph thumbnail or website screenshot captures during static builds.
- Fetching normalized metadata without running your own headless browser.


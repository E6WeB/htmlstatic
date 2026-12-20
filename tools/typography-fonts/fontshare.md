# Fontshare

> Free, professional-grade webfont service curated by Indian Type Foundry.

- **Official Website**: <a href="https://www.fontshare.com/" target="_blank" rel="noopener noreferrer">fontshare.com</a>
- **Category**: [Typography & Web Fonts](../../README.md#typography--web-fonts)
- **Type**: Web Font Service
- **Pricing / License**: Free

---

## Overview

Fontshare is a completely free font service offering a curated collection of high-craft, modern typefaces designed by the Indian Type Foundry (ITF) and independent designers.

Every font on Fontshare is 100% free for both personal and commercial projects, and can either be loaded directly via their lightweight CSS API or downloaded for privacy-friendly self-hosting.

---

## Key Highlights & Features

- **100% Free Commercial Use**: No licensing fees, pageview limits, or tracking worries.
- **Curated Designer Quality**: Stands out from generic default fonts with crisp display and body families.
- **Hosted or Self-Hosted**: Include a single `<link>` tag or download `.woff2` files locally.
- **Variable Font Support**: Many families include variable weights for smaller payloads.

---

## How It Works with Static Websites

Drop a single stylesheet link into your HTML `<head>` and reference the font in CSS:

```html
<link href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700&display=swap" rel="stylesheet">
<style>
  body { font-family: 'Satoshi', sans-serif; }
</style>
```

---

## When to Use It

- Giving static landing pages, portfolios, or SaaS sites a distinctive modern look.
- Projects wanting high-end typography without paying for commercial font licenses.
- Self-hosting `.woff2` font files directly inside your static site repo.


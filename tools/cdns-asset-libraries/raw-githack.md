# raw.githack.com

> Serves raw files directly from Git repositories with proper MIME headers via Cloudflare.

- **Official Website**: <a href="https://raw.githack.com/" target="_blank" rel="noopener noreferrer">raw.githack.com</a>
- **Category**: [CDNs & Asset Libraries](../../README.md#cdns--asset-libraries)
- **Type**: Git File Proxy / CDN
- **Pricing / License**: Open Source, Free

---

## Overview

`raw.githack.com` is a simple, free utility that serves raw files from GitHub, GitLab, and Bitbucket directly with the right `Content-Type` headers (unlike `raw.githubusercontent.com`, which serves everything as `text/plain`).

It is best used for testing, demos, and lightweight open-source scripts, with a development URL (uncached) and a production URL (cached through Cloudflare).

---

## Key Highlights & Features

- **Correct MIME Types**: Serves `.js`, `.css`, `.html`, and `.svg` files so browsers execute and render them properly.
- **Dev & Prod Modes**: Instant updates for testing or Cloudflare-cached URLs for tagged releases.
- **Zero Setup**: Paste any GitHub, GitLab, or Bitbucket file URL to convert it immediately.
- **Open Source & Free**: Community-maintained utility with no account required.

---

## How It Works with Static Websites

Convert a raw GitHub file link into a cached CDN link (tag or commit hash recommended):

```html
<script src="https://rawcdn.githack.com/user/repo/v1.0.0/dist/widget.js"></script>
```

---

## When to Use It

- Quickly testing or sharing raw HTML, CSS, or JS files straight from a Git repo.
- Lightweight demos and CodePen embeds referencing a public GitHub file.
- Note: For mission-critical production traffic, prefer [jsDelivr](jsdelivr.md) or [cdnjs](cdnjs.md).


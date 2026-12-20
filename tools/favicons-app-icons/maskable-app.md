# Maskable.app Editor

> Browser-based editor to preview, pad, and export maskable PWA app icons.

- **Official Website**: <a href="https://maskable.app/editor/" target="_blank" rel="noopener noreferrer">maskable.app/editor</a>
- **Category**: [Favicons & App Icons](../../README.md#favicons--app-icons)
- **Type**: PWA Icon Editor
- **Pricing / License**: Open Source, Free

---

## Overview

Android launchers crop Progressive Web App (PWA) icons into circles, squircles, and rounded squares. Maskable.app Editor lets you preview your icon against every shape, adjust safe-zone padding and background color, and export a perfectly framed maskable PNG.

It runs completely in your browser with zero uploads to external servers.

---

## Key Highlights & Features

- **Live Shape Previews**: Test circle, rounded square, squircle, and teardrop crops instantly.
- **Safe-Zone Overlay**: Make sure logos never get awkwardly clipped on mobile home screens.
- **Padding & Background Controls**: Match your site's `theme_color` seamlessly.
- **Open Source & Free**: Zero signup, runs 100% locally in the browser.

---

## How It Works with Static Websites

Export your maskable PNG (e.g., `512×512`) and reference it in your `site.webmanifest`:

```json
{
  "src": "/icon-512-maskable.png",
  "sizes": "512x512",
  "type": "image/png",
  "purpose": "maskable"
}
```

---

## When to Use It

- Turning a static website into an installable Progressive Web App (PWA).
- Fixing clipped app icons on Android home screens.
- Previewing icon framing before shipping a release.


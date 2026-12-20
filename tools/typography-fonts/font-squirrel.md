# Font Squirrel

> Hand-picked free fonts licensed for commercial use plus a Webfont Generator.

- **Official Website**: <a href="https://www.fontsquirrel.com/" target="_blank" rel="noopener noreferrer">fontsquirrel.com</a>
- **Category**: [Typography & Web Fonts](../../README.md#typography--web-fonts)
- **Type**: Font Library & Generator
- **Pricing / License**: Free

---

## Overview

Font Squirrel curates high-quality, 100% free fonts that are verified for commercial use. Alongside its downloadable catalog, its well-known Webfont Generator converts licensed desktop font files (`.ttf`, `.otf`) into optimized `.woff2` webfont kits with ready-to-use `@font-face` CSS.

It is an especially useful resource for static site builders who prefer to self-host fonts locally for maximum speed and privacy.

---

## Key Highlights & Features

- **Commercial-Safe Catalog**: Hand-selected freeware fonts with clear licensing badges.
- **Webfont Generator**: Convert fonts into compressed `.woff2` files with generated CSS.
- **Ideal for Self-Hosting**: Zero external CDN requests, tracking, or font-loading flicker.
- **Font Identifier (Matcherator)**: Upload an image to discover similar free fonts.

---

## How It Works with Static Websites

Download a Webfont Kit, place the `.woff2` files in your `/fonts` folder, and declare `@font-face`:

```css
@font-face {
  font-family: 'MyLocalFont';
  src: url('/fonts/mylocalfont-regular.woff2') format('woff2');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
```

---

## When to Use It

- Self-hosting fonts locally in static sites with zero third-party network calls.
- Converting desktop fonts into optimized `.woff2` webfont kits.
- Finding reliable, commercially safe alternatives to paid typefaces.


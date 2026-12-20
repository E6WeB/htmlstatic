# Cloudinary

> Cloud media management for image and video upload, transformation, and CDN delivery.

- **Official Website**: <a href="https://cloudinary.com/" target="_blank" rel="noopener noreferrer">cloudinary.com</a>
- **Category**: [Images & Optimization](../../README.md#images--optimization)
- **Type**: Media CDN & Optimization
- **Pricing / License**: Freemium

---

## Overview

Cloudinary is a comprehensive media platform for hosting, transforming, and delivering images and videos over a global CDN. Adding simple URL directives like `f_auto,q_auto` automatically chooses the best file format and compression level for every browser.

The free tier provides 25 monthly credits (covering storage, bandwidth, and transformations), making it a reliable choice for static sites, portfolios, and content-heavy blogs.

---

## Key Highlights & Features

- **Smart Auto-Optimization**: `f_auto,q_auto` slashes payload sizes automatically with no visual loss.
- **Rich Transformation API**: Resize, smart-crop faces, apply overlays, and optimize videos via URL.
- **Global CDN Delivery**: Fast edge caching for both static images and short videos.
- **25 Free Monthly Credits**: Generous starter tier for personal and small business sites.

---

## How It Works with Static Websites

Reference your uploaded media with inline optimization flags:

```html
<img
  src="https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_800/sample.jpg"
  alt="Optimized image"
  width="800"
  loading="lazy"
/>
```

---

## When to Use It

- Static sites needing both image and video optimization from a single CDN.
- Keeping large media assets out of your Git repository.
- Generating dynamic social preview cards or smart-cropped thumbnails via URL.


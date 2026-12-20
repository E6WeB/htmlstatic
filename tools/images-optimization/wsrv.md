# wsrv.nl (weserv)

> Free, open-source on-the-fly image cache, resize, and optimization proxy.

- **Official Website**: <a href="https://wsrv.nl/" target="_blank" rel="noopener noreferrer">wsrv.nl</a>
- **Category**: [Images & Optimization](../../README.md#images--optimization)
- **Type**: Image Proxy & Optimization
- **Pricing / License**: Open Source, Free

---

## Overview

wsrv.nl (formerly `images.weserv.nl`) is a free, open-source image caching and resizing service powered by Cloudflare's global network and the high-speed `libvips` library.

With no signup or API key required, you can pass any public image URL through wsrv.nl to resize, crop, compress, and convert it to WebP or AVIF on the fly.

---

## Key Highlights & Features

- **Zero Signup & Free**: No account, API key, or configuration required.
- **On-the-Fly Resizing & Cropping**: Control width, height, fit, and quality with query parameters.
- **Modern Format Conversion**: Convert PNG/JPEG images directly to WebP (`output=webp`) or AVIF.
- **Global Cloudflare Cache**: Processed images are cached at the edge for fast repeat loads.

---

## How It Works with Static Websites

Wrap any public image URL with `wsrv.nl` transformation parameters:

```html
<img
  src="https://wsrv.nl/?url=yoursite.com/images/photo.jpg&w=800&output=webp&q=80"
  alt="Optimized photo"
  width="800"
  loading="lazy"
/>
```

---

## When to Use It

- Quickly optimizing and converting static images to WebP without a build pipeline.
- Resizing external or user-submitted image URLs dynamically in HTML.
- Small projects that want a free, zero-config image proxy.


# ImageKit

> Real-time image CDN with automatic compression, resizing, and format conversion.

- **Official Website**: <a href="https://imagekit.io/" target="_blank" rel="noopener noreferrer">imagekit.io</a>
- **Category**: [Images & Optimization](../../README.md#images--optimization)
- **Type**: Image CDN & Optimization
- **Pricing / License**: Freemium

---

## Overview

ImageKit is an image optimization and delivery CDN that automatically compresses images and serves modern formats like WebP and AVIF based on the visitor's browser. You can resize, crop, blur, or watermark images on the fly using URL parameters.

Its free plan includes 20 GB of bandwidth per month—plenty for most personal sites, blogs, and small storefronts—and can optimize assets directly from your existing host or S3 bucket.

---

## Key Highlights & Features

- **20 GB Free Bandwidth**: Generous monthly allowance with no credit card required to start.
- **Automatic Format Selection**: Delivers WebP or AVIF automatically to supported browsers.
- **URL-Based Transforms**: Resize, crop, and adjust quality directly in `<img src="...">` URLs.
- **Works With Existing Origins**: Proxy images straight from your static site or object storage.

---

## How It Works with Static Websites

Transform and optimize any image using query parameters in your HTML:

```html
<img
  src="https://ik.imagekit.io/your_id/hero.jpg?tr=w-1200,h-630,fo-auto,q-80"
  alt="Hero banner"
  width="1200"
  height="630"
  loading="lazy"
/>
```

---

## When to Use It

- Static sites with large hero images, galleries, or blog thumbnails slowing down LCP.
- Avoiding manual image resizing pipelines for multiple screen sizes.
- Serving WebP/AVIF automatically without maintaining separate files.


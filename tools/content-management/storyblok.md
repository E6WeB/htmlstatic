# Storyblok

> Headless CMS with a real-time visual editor and built-in image optimization.

- **Official Website**: <a href="https://www.storyblok.com/" target="_blank" rel="noopener noreferrer">storyblok.com</a>
- **Category**: [Content Management](../../README.md#content-management)
- **Type**: Headless CMS
- **Pricing / License**: Freemium

---

## Overview

Storyblok combines a component-based headless CMS with a true visual drag-and-drop editor. Non-technical editors can rearrange sections and preview updates live while developers keep full control over static HTML generation.

Its free Community tier includes 250 GB of traffic per month and up to 2,500 assets—more than enough for most small-to-medium static sites.

---

## Key Highlights & Features

- **Visual Component Editor**: Build reusable content blocks editors can click and edit live.
- **Built-In Image Optimizer**: Resize, crop, and convert images to WebP via URL parameters.
- **Generous Free Tier**: 250 GB monthly traffic and 2,500 assets on the Community plan.
- **Framework Agnostic**: Works cleanly with Astro, Eleventy, Hugo, or plain JavaScript `fetch()`.

---

## How It Works with Static Websites

Pull stories from Storyblok's Content Delivery API at build time or client side:

```javascript
const token = 'YOUR_PUBLIC_TOKEN';
const res = await fetch(`https://api.storyblok.com/v2/cdn/stories/home?token=${token}`);
const { story } = await res.json();
```

---

## When to Use It

- Client sites where non-technical editors want a visual drag-and-drop workflow.
- Multi-page static sites built from reusable landing-page sections.
- Projects that need a generous free bandwidth allowance and built-in image CDN.


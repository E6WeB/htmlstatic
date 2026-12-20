# Sanity

> Structured content platform with a customizable open-source studio and fast CDN API.

- **Official Website**: <a href="https://www.sanity.io/" target="_blank" rel="noopener noreferrer">sanity.io</a>
- **Category**: [Content Management](../../README.md#content-management)
- **Type**: Headless CMS
- **Pricing / License**: Freemium

---

## Overview

Sanity treats content as structured JSON data served through a globally distributed CDN API. Its editing environment, Sanity Studio, is open source and fully customizable in React.

The free tier is generous for static and Jamstack projects: unlimited projects, 3 non-admin users, 2 datasets, 500K API CDN requests, 10 GB bandwidth, and 5 GB of assets per project.

---

## Key Highlights & Features

- **Generous Free Tier**: Unlimited projects, 500K CDN requests/month, 10 GB bandwidth, and 5 GB assets.
- **Open-Source Studio**: Customize workflows, previews, and schemas freely.
- **GROQ & GraphQL APIs**: Query structured content at build time or dynamically in JavaScript.
- **Image Pipeline**: Built-in image CDN with cropping, hotspot framing, and WebP/AVIF transforms.

---

## How It Works with Static Websites

Fetch structured content directly from Sanity's HTTP CDN API during your static build or on the client:

```javascript
const PROJECT_ID = 'YOUR_PROJECT_ID';
const DATASET = 'production';
const QUERY = encodeURIComponent('*[_type == "post"]{title, slug}');
const url = `https://${PROJECT_ID}.api.sanity.io/v2024-01-01/data/query/${DATASET}?query=${QUERY}`;

const { result: posts } = await fetch(url).then(res => res.json());
```

---

## When to Use It

- Static sites with structured content (directories, portfolios, blogs, product catalogs).
- Teams that want real-time collaborative editing and a customizable CMS UI.
- Projects that benefit from an integrated image transformation CDN.


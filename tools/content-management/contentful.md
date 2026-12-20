# Contentful

> Cloud-native headless CMS for structured, multi-channel content delivery.

- **Official Website**: <a href="https://www.contentful.com/" target="_blank" rel="noopener noreferrer">contentful.com</a>
- **Category**: [Content Management](../../README.md#content-management)
- **Type**: Headless CMS
- **Pricing / License**: Freemium

---

## Overview

Contentful is one of the most established API-first headless CMS platforms. It separates content modeling from presentation so you can pull clean JSON entries into any static site generator or client-side script.

The free Community space includes 5 users, 25,000 records, 48 content types, and 2 locales—great for structured editorial sites and growing teams.

---

## Key Highlights & Features

- **Generous Community Plan**: 5 users, 25K records, 48 content types, and 2 locales free.
- **REST & GraphQL APIs**: Flexible API options backed by a global CDN.
- **Localization Support**: Manage multi-language content cleanly from a single space.
- **Rich Ecosystem**: Official SDKs, webhooks for automatic static rebuilds, and app integrations.

---

## How It Works with Static Websites

Retrieve entries using Contentful's Content Delivery API via `fetch()`:

```javascript
const spaceId = 'YOUR_SPACE_ID';
const token = 'YOUR_DELIVERY_TOKEN';
const url = `https://cdn.contentful.com/spaces/${spaceId}/entries?access_token=${token}&content_type=blogPost`;

const data = await fetch(url).then(res => res.json());
```

---

## When to Use It

- Editorial static sites needing strong content modeling and multiple user roles.
- Multi-language sites requiring built-in localization workflows.
- Teams triggering automated static rebuilds via webhooks on publish.


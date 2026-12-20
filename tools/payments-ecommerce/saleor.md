# Saleor

> Open-source, GraphQL-first headless e-commerce platform for high-performance storefronts.

- **Official Website**: <a href="https://saleor.io/" target="_blank" rel="noopener noreferrer">saleor.io</a>
- **Category**: [Payments & E-commerce](../../README.md#payments--e-commerce)
- **Type**: Headless Commerce Engine
- **Pricing / License**: Open Source, Freemium

---

## Overview

Saleor is a modern, open-source headless commerce engine powered by a GraphQL API. It is built for fast, omnichannel storefronts—letting you pair static or edge-rendered product pages with a robust backend for inventory, checkout, discounts, and multi-currency orders.

You can self-host Saleor for free or use Saleor Cloud for managed hosting.

---

## Key Highlights & Features

- **GraphQL-First API**: Fetch exact product, variant, and pricing fields in a single query.
- **Open Source & Extensible**: Full control over apps, webhooks, and payment gateways.
- **Multi-Channel Ready**: Manage multiple storefronts, currencies, and languages together.
- **Fast Storefront Pairing**: Designed to pair cleanly with Astro, Next.js, and static frontends.

---

## How It Works with Static Websites

Query products from Saleor's GraphQL endpoint during your static site build:

```javascript
const res = await fetch('https://demo.saleor.io/graphql/', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    query: '{ products(first: 6, channel: "default-channel") { edges { node { name slug } } } }',
  }),
});
const { data } = await res.json();
```

---

## When to Use It

- Larger Jamstack stores needing a scalable GraphQL commerce backend.
- Teams choosing between self-hosted open source and managed cloud hosting.
- Multi-region or multi-currency e-commerce catalogs.


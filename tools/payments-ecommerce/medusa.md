# Medusa

> Open-source, modular headless commerce engine for modern storefronts.

- **Official Website**: <a href="https://medusajs.com/" target="_blank" rel="noopener noreferrer">medusajs.com</a>
- **Category**: [Payments & E-commerce](../../README.md#payments--e-commerce)
- **Type**: Headless Commerce Engine
- **Pricing / License**: Open Source, Free

---

## Overview

Medusa is a flexible, open-source headless commerce platform built with Node.js and TypeScript. It gives developers full control over carts, checkout, order management, promotions, and multi-region currencies while letting you build any static or Jamstack storefront on top.

It is a popular open-source alternative to proprietary e-commerce platforms for teams that want custom commerce workflows without license fees.

---

## Key Highlights & Features

- **100% Open Source**: MIT-licensed core with zero transaction percentage fees from Medusa.
- **Modular Architecture**: Plug in Stripe, PayPal, shipping providers, and CMS tools cleanly.
- **API-First Storefront**: Pair with Astro, Next.js, or any static frontend via REST APIs.
- **Multi-Currency & Regions**: Built-in support for international catalogs and tax rules.

---

## How It Works with Static Websites

Fetch your product catalog from Medusa's Store API into your static build or client app:

```javascript
const res = await fetch('https://api.yourstore.com/store/products', {
  headers: { 'x-publishable-api-key': 'YOUR_PUBLISHABLE_KEY' },
});
const { products } = await res.json();
```

---

## When to Use It

- Custom Jamstack storefronts outgrowing simple payment links.
- Teams wanting full ownership of e-commerce data and checkout logic.
- Projects replacing WooCommerce or Shopify with an open-source headless backend.


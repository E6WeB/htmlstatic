# CartQL

> Lightweight GraphQL shopping cart and checkout API built for Jamstack sites.

- **Official Website**: <a href="https://cartql.com/" target="_blank" rel="noopener noreferrer">cartql.com</a>
- **Category**: [Payments & E-commerce](../../README.md#payments--e-commerce)
- **Type**: Shopping Cart API
- **Pricing / License**: Freemium

---

## Overview

CartQL gives static websites a simple, hosted shopping cart API powered by GraphQL. You manage your product catalog however you want (Markdown, JSON, headless CMS, or hardcoded HTML) and let CartQL handle cart state, quantities, totals, and checkout mutations.

It keeps e-commerce lightweight without forcing a monolithic store platform onto your static site.

---

## Key Highlights & Features

- **BYO Catalog**: Keep products inside your static site, Markdown files, or headless CMS.
- **Simple GraphQL API**: Add, update, and remove cart items with clean mutations.
- **No Heavy Platform Lock-In**: Lightweight layer focused solely on cart and checkout state.
- **Fast Integration**: Works smoothly with vanilla JavaScript `fetch()` or any SSG.

---

## How It Works with Static Websites

Add an item to a cart using a standard GraphQL `fetch()` request:

```javascript
await fetch('https://api.cartql.com', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    query: `mutation { addItem(input: { cartId: "cart-1", id: "sku-1", price: 1900, quantity: 1 }) { totalItems } }`,
  }),
});
```

---

## When to Use It

- Adding lightweight cart functionality to a static HTML or CMS-driven catalog.
- Developers who prefer GraphQL APIs over drop-in third-party cart overlays.
- Small digital or physical stores keeping frontend code minimal.


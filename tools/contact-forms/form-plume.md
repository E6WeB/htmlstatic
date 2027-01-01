# Form Plume

> Lightweight static-site form backend with email relays, spam protection, file uploads, and webhook support.

1. **Official Website**: <a href="https://formplume.com/" target="_blank" rel="noopener noreferrer">formplume.com</a>
2. **Category**: [Contact Forms](../../README.md#contact-forms)
3. **Type**: Hosted Static Form Backend
4. **Pricing / License**: Freemium

- **Tags**: `form-plume`, `contact-forms`, `form-backend`, `static-forms`, `webhooks`, `spam-protection`, `freemium`
---

## Overview

**Form Plume** is a lightweight form endpoint service designed for static HTML websites and Jamstack frontends. Point your HTML `<form>` `action` to your Form Plume endpoint to collect submissions, filter spam, and route notifications to email or webhooks—without building or maintaining a backend server.

---

## Key Highlights & Features

1. **Plain HTML & AJAX Ready**: Works with standard `<form method="POST">` tags as well as `fetch()` submissions.
2. **Spam Filtering**: Protects static contact forms from automated bot submissions.
3. **Email Notifications & Webhooks**: Forward new entries to your inbox or external automation tools.
4. **Dashboard & Submission History**: Review and manage received form messages in one place.
5. **Free Tier Included**: Start using it on personal and small static websites without upfront cost.

---

## How It Works with Static Websites

Connect any static HTML form using your Form Plume endpoint URL:

```html
<form action="https://formplume.com/f/YOUR_ENDPOINT_ID" method="POST">
  <input type="email" name="email" placeholder="you@example.com" required>
  <textarea name="message" placeholder="How can we help?" required></textarea>
  <button type="submit">Send</button>
</form>
```

---

## When to Use It

1. Static portfolio, documentation, and landing pages that need a quick contact form endpoint.
2. Jamstack sites deployed to GitHub Pages, Cloudflare Pages, or Wasmer Edge without server-side form handlers.
3. Projects that want simple email + webhook delivery with a free starter tier.

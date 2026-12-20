# KwesForms

> Feature-rich form endpoint with built-in validation designed for static sites.

- **Official Website**: <a href="https://kwesforms.com/" target="_blank" rel="noopener noreferrer">kwesforms.com</a>
- **Category**: [Contact Forms](../../README.md#contact-forms)
- **Type**: Form Endpoint Service
- **Pricing / License**: Freemium

---

## Overview

KwesForms goes beyond a basic form endpoint by adding both client-side and server-side validation, multi-step forms, spam protection, and webhooks via a lightweight drop-in script.

You keep full control over your HTML and CSS markup while KwesForms handles validation rules, error messages, and reliable submission delivery. The free plan includes 1 website and 50 monthly submissions.

---

## Key Highlights & Features

- **Dual Validation**: Declarative HTML attributes (`rules="required|email"`) enforce validation on client and server.
- **Full Design Control**: Write your own HTML/CSS—no rigid iframe embeds.
- **Spam Protection**: Automatic honeypot and anti-spam filtering built in.
- **Advanced Workflows**: Supports multi-step forms, conditional logic, and Zapier/webhook integrations.

---

## How It Works with Static Websites

Add the KwesForms script and declarative `rules` attributes to your HTML form:

```html
<form class="kwes-form" action="https://kwesforms.com/api/foreign/forms/YOUR_FORM_ID">
  <input type="text" name="name" rules="required" placeholder="Your name">
  <input type="email" name="email" rules="required|email" placeholder="Your email">
  <textarea name="message" rules="required" placeholder="Message"></textarea>
  <button type="submit">Submit</button>
</form>
<script src="https://kwesforms.com/v2/kwes-script.js" defer></script>
```

---

## When to Use It

- Static sites that want polished form validation without writing custom JavaScript.
- Multi-step quote or onboarding forms styled with your own CSS.
- Low-volume sites (under 50 submissions/month) needing strong UX out of the box.


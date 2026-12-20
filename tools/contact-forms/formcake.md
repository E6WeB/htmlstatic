# Formcake

> Developer-focused form backend with zero dependencies, unlimited forms, and a simple API.

- **Official Website**: <a href="https://formcake.com/" target="_blank" rel="noopener noreferrer">formcake.com</a>
- **Category**: [Contact Forms](../../README.md#contact-forms)
- **Type**: Form Endpoint Service
- **Pricing / License**: Freemium

---

## Overview

Formcake is a lightweight form backend built specifically for developers who want clean, predictable HTML form handling without bloated form builders. It accepts standard `POST` and JSON requests, provides a searchable submission log, and supports Zapier, email, and webhook actions.

You keep 100% control over your HTML markup and styling.

---

## Key Highlights & Features

- **Zero Dependencies**: Works with plain HTML forms, `fetch()`, or any static site generator.
- **Unlimited Forms**: Manage endpoints for multiple projects under one account.
- **Flexible Actions**: Trigger emails, Slack alerts, Zapier workflows, or custom webhooks.
- **Clean Developer API**: Inspect and export submissions easily.

---

## How It Works with Static Websites

Send a form straight to your Formcake endpoint URL:

```html
<form action="https://api.formcake.com/submissions/YOUR_FORM_ID" method="POST">
  <input type="email" name="email" placeholder="Your email" required>
  <textarea name="message" placeholder="Your message" required></textarea>
  <button type="submit">Send</button>
</form>
```

---

## When to Use It

- Developers building custom-styled forms who just want a clean backend endpoint.
- Multi-site portfolios managing several separate form endpoints.
- Automating form notifications via webhooks or Zapier.


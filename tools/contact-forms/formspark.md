# Formspark

> Developer-friendly form-to-email backend with unlimited forms on the free plan.

- **Official Website**: <a href="https://formspark.io/" target="_blank" rel="noopener noreferrer">formspark.io</a>
- **Category**: [Contact Forms](../../README.md#contact-forms)
- **Type**: Form Endpoint Service
- **Pricing / License**: Freemium

---

## Overview

Formspark is a clean, minimal form backend designed specifically for static websites and Jamstack stacks. It provides a single endpoint URL per form and forwards submissions to email, Slack, Zapier, Make, or custom webhooks.

Its free tier allows unlimited forms with up to 250 submissions per month, making it easy to manage contact forms, feedback widgets, and quote requests across multiple sites.

---

## Key Highlights & Features

- **Unlimited Forms**: Create as many form endpoints as you need on the free plan (250 submissions/month).
- **Spam Protection**: Supports Botpoison, reCAPTCHA, hCaptcha, and Cloudflare Turnstile.
- **Webhooks & Integrations**: Forward submissions to email, Slack, Discord, Zapier, or Make.
- **AJAX & Redirects**: Supports standard POST redirects and JSON responses via `fetch()`.

---

## How It Works with Static Websites

Send submissions to your Formspark form endpoint:

```html
<form action="https://submit-form.com/YOUR_FORM_ID" method="POST">
  <input type="text" name="name" placeholder="Name" required>
  <input type="email" name="email" placeholder="Email" required>
  <textarea name="message" placeholder="Message" required></textarea>
  <button type="submit">Send</button>
</form>
```

---

## When to Use It

- Multi-page or multi-site static portfolios needing several separate form endpoints.
- Sites that want native support for Turnstile, hCaptcha, or Botpoison spam protection.
- Teams routing submissions into Slack, Zapier, or custom webhooks.


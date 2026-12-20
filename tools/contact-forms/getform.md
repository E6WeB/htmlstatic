# Forminit (formerly Getform)

> Hosted form backend platform for static sites with spam filtering, webhooks, and Zapier.

- **Official Website**: <a href="https://forminit.com/" target="_blank" rel="noopener noreferrer">forminit.com</a>
- **Category**: [Contact Forms](../../README.md#contact-forms)
- **Type**: Form Endpoint Service
- **Pricing / License**: Freemium

---

## Overview

Forminit (formerly Getform) is a hosted form backend that lets you collect submissions from any static HTML form without writing server-side code. It captures form entries, filters spam, sends email notifications, and connects to webhooks and automation tools.

Point your form's `action` attribute to your endpoint URL and start receiving submissions immediately.

---

## Key Highlights & Features

- **Zero Backend Required**: Drop the endpoint into any static HTML, Astro, or Jamstack form.
- **Spam Protection**: Built-in filtering and CAPTCHA integrations to block bots.
- **File Uploads & Attachments**: Accept documents and images straight through contact forms.
- **Webhooks & Integrations**: Route submissions to email, Slack, Zapier, and custom webhooks.

---

## How It Works with Static Websites

Point your static HTML `<form>` at your Forminit endpoint URL:

```html
<form action="https://forminit.com/f/YOUR_FORM_ID" method="POST">
  <input type="text" name="name" placeholder="Your name" required>
  <input type="email" name="email" placeholder="Your email" required>
  <textarea name="message" placeholder="Message" required></textarea>
  <button type="submit">Send</button>
</form>
```

---

## When to Use It

- Static landing pages and client sites needing reliable form endpoints with webhooks.
- Forms that accept file uploads without maintaining storage buckets.
- Teams migrating off PHP mail scripts to a hosted backend.


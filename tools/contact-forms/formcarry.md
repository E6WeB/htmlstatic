# Formcarry

> Hassle-free HTML form endpoints with spam blocking, uploads, and submission dashboard.

- **Official Website**: <a href="https://formcarry.com/" target="_blank" rel="noopener noreferrer">formcarry.com</a>
- **Category**: [Contact Forms](../../README.md#contact-forms)
- **Type**: Form Endpoint Service
- **Pricing / License**: Freemium

---

## Overview

Formcarry provides simple, dependable form endpoints built for static websites and Jamstack apps. Submissions are stored in a clean web dashboard, scanned for spam, and forwarded via email, Slack, Google Sheets, or Zapier.

It supports both plain HTML `POST` forms and AJAX `fetch()` submissions with zero server code.

---

## Key Highlights & Features

- **Fast HTML Setup**: Paste a single endpoint URL into your form's `action` attribute.
- **Smart Spam Filtering**: Automatically blocks bot submissions and supports reCAPTCHA.
- **File Attachments**: Collect user uploads cleanly through standard multipart forms.
- **Automation Friendly**: Connect directly to Zapier, Slack, Webhooks, and Google Sheets.

---

## How It Works with Static Websites

Add your Formcarry endpoint URL to any HTML form:

```html
<form action="https://formcarry.com/s/YOUR_FORM_ID" method="POST" enctype="multipart/form-data">
  <input type="email" name="email" placeholder="you@example.com" required>
  <textarea name="message" placeholder="Your message" required></textarea>
  <button type="submit">Submit</button>
</form>
```

---

## When to Use It

- Client websites and agency landing pages needing clean dashboards and spam filtering.
- Static sites collecting file attachments alongside contact messages.
- Teams sending form leads directly to Slack or Zapier.


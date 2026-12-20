# Formsubmit.co

> Zero-registration HTML form-to-email endpoints that are free forever.

- **Official Website**: <a href="https://formsubmit.co/" target="_blank" rel="noopener noreferrer">formsubmit.co</a>
- **Category**: [Contact Forms](../../README.md#contact-forms)
- **Type**: Form Endpoint Service
- **Pricing / License**: Free

---

## Overview

Formsubmit.co lets you receive submissions from any static HTML form straight to your inbox without signing up, creating an API key, or writing backend code.

Simply point your form's `action` attribute to your email address. After a one-time confirmation click on the first submission, every future message is delivered directly to your email—with optional hidden fields for spam protection, custom redirects, and auto-responses.

---

## Key Highlights & Features

- **No Registration Required**: Start collecting form submissions immediately using just your email address.
- **Free Forever**: No monthly submission caps for standard contact forms.
- **Built-In Features**: Supports reCAPTCHA, honeypot spam traps, file attachments, and custom thank-you redirects.
- **AJAX Compatible**: Works seamlessly with `fetch()` for inline confirmation messages.

---

## How It Works with Static Websites

Point your HTML form directly to Formsubmit:

```html
<form action="https://formsubmit.co/you@example.com" method="POST">
  <input type="text" name="name" placeholder="Your name" required>
  <input type="email" name="email" placeholder="Your email" required>
  <textarea name="message" placeholder="Your message" required></textarea>
  <input type="hidden" name="_next" value="https://yoursite.com/thank-you/">
  <button type="submit">Send</button>
</form>
```

---

## When to Use It

- Simple portfolio, landing page, or small-business contact forms.
- Projects where you want zero accounts, dashboards, or API keys to manage.
- Quick prototypes that need working email delivery in under a minute.


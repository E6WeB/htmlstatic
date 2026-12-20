# StaticForms

> Simple, free HTML form-to-email endpoint with zero server-side code.

- **Official Website**: <a href="https://www.staticforms.dev/" target="_blank" rel="noopener noreferrer">staticforms.dev</a>
- **Category**: [Contact Forms](../../README.md#contact-forms)
- **Type**: Form Endpoint Service
- **Pricing / License**: Freemium

---

## Overview

StaticForms lets you wire any HTML contact form to your email address in seconds using a single access key. It requires no server-side code, making it ideal for static sites hosted on GitHub Pages, Netlify, Cloudflare Pages, or any static host.

It includes support for custom redirect URLs, honeypot fields, reCAPTCHA verification, and reply-to headers so you can respond to visitors straight from your email client.

---

## Key Highlights & Features

- **Fast Setup**: Add an endpoint URL and hidden `accessKey` input to start receiving emails.
- **Spam Controls**: Supports honeypot fields and reCAPTCHA to filter automated submissions.
- **Custom Redirects**: Send visitors to a branded thank-you page after submission.
- **Static-Host Friendly**: Works cleanly with plain HTML or JavaScript `fetch()` requests.

---

## How It Works with Static Websites

Add the StaticForms endpoint and hidden access key field to your form:

```html
<form action="https://api.staticforms.xyz/submit" method="POST">
  <input type="hidden" name="accessKey" value="YOUR_ACCESS_KEY">
  <input type="text" name="name" placeholder="Name" required>
  <input type="email" name="email" placeholder="Email" required>
  <textarea name="message" placeholder="Message" required></textarea>
  <input type="text" name="honeypot" style="display:none">
  <button type="submit">Submit</button>
</form>
```

---

## When to Use It

- Straightforward contact forms on personal, portfolio, or documentation sites.
- Developers who want direct email delivery with basic honeypot/reCAPTCHA filtering.
- Static sites moving off PHP mail scripts.


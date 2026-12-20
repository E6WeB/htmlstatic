# Form.taxi

> GDPR-compliant HTML form endpoint with email notifications, file uploads, and archive.

- **Official Website**: <a href="https://form.taxi/" target="_blank" rel="noopener noreferrer">form.taxi</a>
- **Category**: [Contact Forms](../../README.md#contact-forms)
- **Type**: Form Endpoint Service
- **Pricing / License**: Freemium

---

## Overview

Form.taxi is a privacy-focused, EU-hosted form endpoint service built specifically for static websites. It processes standard HTML forms with GDPR-compliant data handling, instant email notifications, spam filtering, and an optional submissions archive.

It works with any plain HTML form—no JavaScript or server-side scripts required.

---

## Key Highlights & Features

- **GDPR-Compliant EU Hosting**: Ideal for European and privacy-conscious static sites.
- **No JS Required**: Works with plain HTML `method="POST"` submissions and custom redirect pages.
- **Spam Protection**: Built-in honeypot support and captcha-free bot defense.
- **File Uploads & Archive**: Store attachments and review messages inside your dashboard.

---

## How It Works with Static Websites

Point your HTML form directly to your Form.taxi endpoint:

```html
<form action="https://form.taxi/s/YOUR_FORM_CODE" method="POST">
  <input type="text" name="name" placeholder="Name" required>
  <input type="email" name="email" placeholder="Email" required>
  <textarea name="message" placeholder="Message" required></textarea>
  <button type="submit">Send</button>
</form>
```

---

## When to Use It

- EU-targeted or privacy-focused static sites needing GDPR-friendly form handling.
- Simple plain-HTML contact forms without JavaScript dependencies.
- Projects wanting an affordable form archive and file upload endpoint.


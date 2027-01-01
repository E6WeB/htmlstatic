# FormsList

> Lightweight form backend for static HTML and Jamstack websites with spam filtering, file uploads, webhooks, and a clean submission dashboard.

1. **Official Website**: <a href="https://formslist.com/" target="_blank" rel="noopener noreferrer">formslist.com</a>
2. **Category**: [Contact Forms](../../README.md#contact-forms)
3. **Type**: Hosted Static Form Backend
4. **Pricing / License**: Freemium

- **Tags**: `formslist`, `contact-forms`, `form-backend`, `static-forms`, `webhooks`, `spam-protection`, `freemium`
---

## Overview

**FormsList** is a hosted form endpoint service built for static websites, landing pages, and Jamstack apps. Point any standard HTML `<form>` `action` attribute to your FormsList endpoint URL to collect submissions, receive email notifications, filter spam, and forward payloads to webhooks—without writing or hosting any backend code.

---

## Key Highlights & Features

1. **Drop-In HTML Endpoint**: Works with plain HTML `<form>` elements as well as `fetch()` AJAX submissions.
2. **Built-in Spam Protection**: Automatically filters bot submissions alongside honeypot and CAPTCHA options.
3. **Submission Dashboard & Export**: View, search, and manage form entries in a hosted dashboard.
4. **Email Notifications & Webhooks**: Get instant email alerts or forward form payloads to Slack, Zapier, or custom endpoints.
5. **Generous Free Tier**: Start collecting submissions on personal and small static sites at no cost.

---

## How It Works with Static Websites

Point your static HTML form directly to your FormsList endpoint:

```html
<form action="https://formslist.com/f/YOUR_FORM_ID" method="POST">
  <label>
    Email
    <input type="email" name="email" required>
  </label>
  <label>
    Message
    <textarea name="message" required></textarea>
  </label>
  <button type="submit">Send Message</button>
</form>
```

---

## When to Use It

1. Static landing pages, portfolios, and agency sites that need contact or lead forms without a server.
2. Jamstack projects that want a clean dashboard, spam filtering, and webhook forwarding out of the box.
3. Quick static prototypes where you want a working form endpoint in under two minutes.

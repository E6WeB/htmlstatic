# Resend

> Modern transactional email API built for developers with 3,000 free emails/month.

- **Official Website**: <a href="https://resend.com/" target="_blank" rel="noopener noreferrer">resend.com</a>
- **Category**: [Newsletters & Email](../../README.md#newsletters--email)
- **Type**: Transactional Email API
- **Pricing / License**: Freemium

---

## Overview

Resend is a developer-first email API designed to make sending transactional emails—like contact form notifications, magic links, and welcome messages—reliable and straightforward. It pairs cleanly with serverless functions on Cloudflare Workers, Netlify Functions, or Vercel.

Its free tier includes 3,000 emails per month (100/day) and support for 3 custom sending domains.

---

## Key Highlights & Features

- **3,000 Free Emails/Month**: Includes 100 emails/day and 3 custom domains on the free tier.
- **High Deliverability**: Built-in DKIM/SPF setup guidance and bounce/complaint webhooks.
- **Clean REST API & SDKs**: Simple JSON payload works from any serverless function or edge runtime.
- **React Email Support**: Optional templates for polished HTML emails.

---

## How It Works with Static Websites

Call Resend's API from a companion serverless function (never expose your API key in client-side HTML):

```javascript
await fetch('https://api.resend.com/emails', {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${env.RESEND_API_KEY}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    from: 'hello@yourdomain.com',
    to: ['you@example.com'],
    subject: 'New contact form message',
    html: '<p>Hello from your static site!</p>',
  }),
});
```

---

## When to Use It

- Static sites paired with Cloudflare Workers, Netlify Functions, or Vercel API routes.
- Sending custom-branded form notifications, receipts, or login magic links.
- Developers who want a clean, fast alternative to legacy SMTP providers.


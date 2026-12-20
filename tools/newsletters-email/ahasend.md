# AhaSend

> Reliable transactional email service with 1,000 free emails/month and unlimited domains.

- **Official Website**: <a href="https://ahasend.com/" target="_blank" rel="noopener noreferrer">ahasend.com</a>
- **Category**: [Newsletters & Email](../../README.md#newsletters--email)
- **Type**: Transactional Email Service
- **Pricing / License**: Freemium

---

## Overview

AhaSend is a focused transactional email delivery service offering SMTP and API sending with strong deliverability tooling, webhooks, and inbound message routing.

Its free tier stands out for flexibility: 1,000 emails per month with unlimited custom domains, unlimited team members, webhooks, and message routes—ideal for developers running multiple small static projects.

---

## Key Highlights & Features

- **Unlimited Domains on Free Tier**: Great for makers managing several static sites or side projects.
- **1,000 Free Emails/Month**: Includes unlimited team members, webhooks, and message routes.
- **API & SMTP Support**: Connect from any serverless function, CLI script, or automation tool.
- **Transparent Logs**: Inspect delivery events, bounces, and opens easily.

---

## How It Works with Static Websites

Trigger email sends via AhaSend's API from a serverless endpoint or edge worker:

```javascript
await fetch('https://api.ahasend.com/v1/email/send', {
  method: 'POST',
  headers: {
    'X-Api-Key': env.AHASEND_API_KEY,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    from: { email: 'noreply@yourdomain.com' },
    recipients: [{ email: 'you@example.com' }],
    content: { subject: 'New inquiry', text_body: 'Someone submitted your form.' },
  }),
});
```

---

## When to Use It

- Developers juggling multiple domains and small static sites on one free account.
- Transactional notifications triggered by edge workers or serverless functions.
- Lightweight projects needing webhooks and inbound message routing.


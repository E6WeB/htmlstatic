# HeroTofu

> Form backend with bot detection, encrypted archive, and flexible integrations.

- **Official Website**: <a href="https://herotofu.com/" target="_blank" rel="noopener noreferrer">herotofu.com</a>
- **Category**: [Contact Forms](../../README.md#contact-forms)
- **Type**: Form Endpoint Service
- **Pricing / License**: Freemium

---

## Overview

HeroTofu is a hosted form backend built for static websites, React/Astro apps, and marketing landing pages. It accepts standard HTML form posts or AJAX requests, runs automatic bot detection, and routes submissions to email, Slack, Zapier, or Make.

Every submission can also be stored in an encrypted archive so you never lose a message even if an email notification bounces. The free tier includes unlimited forms and 100 submissions per month.

---

## Key Highlights & Features

- **Unlimited Forms**: Create multiple endpoints for contact, feedback, and lead forms (100 submissions/month free).
- **Built-In Bot Detection**: Protects forms against spam without forcing annoying CAPTCHAs on visitors.
- **Encrypted Submission Archive**: Back up and review messages securely inside the HeroTofu dashboard.
- **Easy Integrations**: Route form data to email, Slack, Zapier, Make, or webhooks.

---

## How It Works with Static Websites

Point your static HTML form to your HeroTofu endpoint URL:

```html
<form action="https://public.herotofu.com/v1/YOUR_FORM_ID" method="POST">
  <input type="text" name="name" placeholder="Your name" required>
  <input type="email" name="email" placeholder="Your email" required>
  <textarea name="message" placeholder="Your message" required>
  </textarea>
  <button type="submit">Send</button>
</form>
```

---

## When to Use It

- Static sites that want bot protection without intrusive CAPTCHA challenges.
- Landing pages needing an encrypted backup archive of leads and inquiries.
- Multi-form setups that stay under 100 monthly submissions on the free plan.


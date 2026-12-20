# Pageclip

> Simple form backend and lightweight server for static HTML websites.

- **Official Website**: <a href="https://pageclip.co/" target="_blank" rel="noopener noreferrer">pageclip.co</a>
- **Category**: [Contact Forms](../../README.md#contact-forms)
- **Type**: Form Endpoint Service
- **Pricing / License**: Freemium

---

## Overview

Pageclip is a lightweight backend built specifically for static sites to collect form data without managing a server. Submissions appear in a clean dashboard, can be exported as CSV/JSON, and trigger instant email notifications.

The free plan includes 1 site, 1 form, and up to 1,000 monthly submissions—plenty for most personal sites and small business landing pages.

---

## Key Highlights & Features

- **Generous Free Quota**: Includes up to 1,000 submissions per month on 1 site and 1 form.
- **Drop-In AJAX Widget**: Optional lightweight script and CSS for smooth inline success states.
- **Dashboard & Exports**: Review submissions in a web inbox or export data as CSV/JSON.
- **API Access**: Fetch submitted records programmatically via Pageclip's REST API.

---

## How It Works with Static Websites

Add Pageclip's endpoint directly to your form (optionally include their script for AJAX handling):

```html
<form action="https://send.pageclip.co/YOUR_SITE_KEY" class="pageclip-form" method="post">
  <input type="text" name="name" placeholder="Your name" required>
  <input type="email" name="email" placeholder="you@example.com" required>
  <button type="submit" class="pageclip-form__submit">
    <span>Send</span>
  </button>
</form>
<script src="https://s.pageclip.co/v1/pageclip.js" charset="utf-8"></script>
```

---

## When to Use It

- Single-site static landing pages expecting higher monthly form volume (up to 1,000/month free).
- Sites that want a built-in submission inbox and CSV/JSON exports without a database.
- Quick contact forms with minimal JavaScript setup.


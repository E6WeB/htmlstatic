# Pulsetic

> Free uptime monitoring and customizable status pages with custom domains.

- **Official Website**: <a href="https://pulsetic.com/" target="_blank" rel="noopener noreferrer">pulsetic.com</a>
- **Category**: [Monitoring & Error Tracking](../../README.md#monitoring--error-tracking)
- **Type**: Uptime Monitoring & Status Pages
- **Pricing / License**: Freemium

---

## Overview

Pulsetic is a straightforward uptime monitoring service focused on reliability tracking and polished public status pages. It continuously pings your websites from regional servers and sends instant notifications whenever an outage occurs.

Its free plan is notably generous: 10 monitors, 6 months of uptime and log history, unlimited email alerts, and unlimited status pages with custom domain support.

---

## Key Highlights & Features

- **Generous Free Tier**: 10 monitors, 6 months of uptime history, and unlimited email alerts.
- **Custom Domain Status Pages**: Create unlimited branded status pages with your own domain.
- **Incident Badges**: Embed live uptime status badges directly in your site footer or README.
- **Multi-Region Checks**: Verify uptime across locations to reduce false-positive alerts.

---

## How It Works with Static Websites

No client-side script is needed to monitor uptime. Add your site URL in the Pulsetic dashboard, and optionally embed a live status badge in your static HTML:

```html
<a href="https://status.yoursite.com" target="_blank" rel="noopener noreferrer">
  <img src="https://api.pulsetic.com/badges/YOUR_BADGE_ID" alt="System Status">
</a>
```

---

## When to Use It

- Static websites and side projects wanting free status pages on custom domains.
- Monitoring external APIs, webhooks, or form endpoints alongside your main site.
- Keeping a 6-month historical log of uptime performance at zero cost.


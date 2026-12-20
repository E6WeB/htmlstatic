# PostHog

> All-in-one open-source product analytics suite with 1M free events per month.

- **Official Website**: <a href="https://posthog.com/" target="_blank" rel="noopener noreferrer">posthog.com</a>
- **Category**: [Analytics & Privacy](../../README.md#analytics--privacy)
- **Type**: Product Analytics & Surveys
- **Pricing / License**: Open Source, Freemium

---

## Overview

PostHog combines web and product analytics, session replay, feature flags, A/B testing, and in-app surveys inside one open-source platform. It drops into static sites via a single script snippet or lightweight JS package.

Its free tier is generous: up to 1 million tracked events per month, plus unlimited in-app surveys (250 free responses/month).

---

## Key Highlights & Features

- **1M Free Events/Month**: Plenty of headroom for growing static sites and web apps.
- **Built-In Surveys & Feature Flags**: Run quick feedback polls or toggle UI experiments (250 free survey responses/month).
- **Session Replay**: Understand how visitors interact with pages and forms.
- **Open Source**: Inspect the code or self-host if needed.

---

## How It Works with Static Websites

Paste your PostHog snippet inside the `<head>` of your static HTML:

```html
<script>
  !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){/* PostHog loader */})}(document,window.posthog||[]);
  posthog.init('YOUR_PROJECT_API_KEY', { api_host: 'https://us.i.posthog.com' });
</script>
```

---

## When to Use It

- Static sites evolving into interactive apps needing funnels, surveys, or feature flags.
- Teams wanting product analytics and session replay under one roof.
- High-traffic indie projects that benefit from 1M free monthly events.


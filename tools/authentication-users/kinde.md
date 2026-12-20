# Kinde

> Modern user authentication and feature management with 7,500 free monthly active users.

- **Official Website**: <a href="https://kinde.com/" target="_blank" rel="noopener noreferrer">kinde.com</a>
- **Category**: [Authentication & User Management](../../README.md#authentication--user-management)
- **Type**: Authentication Service
- **Pricing / License**: Freemium

---

## Overview

Kinde is a developer-friendly authentication and user management platform that lets you add login, signup, social OAuth, MFA, and passwordless flows to modern web apps without running your own auth server.

Its free plan includes up to 7,500 monthly active users (MAUs) plus basic roles, organizations, and feature flags—great for gated static sites and Jamstack apps.

---

## Key Highlights & Features

- **7,500 Free MAUs**: Generous starter tier for side projects and early products.
- **Hosted Login Flows**: Supports email/password, magic links, passkeys, and social logins.
- **Roles & Permissions**: Manage member tiers and gated content access cleanly.
- **Clean JS/TS SDKs**: Integrates easily with vanilla JavaScript, Astro, Vite, and React.

---

## How It Works with Static Websites

Initialize the Kinde JS SDK in your frontend to trigger login and read the authenticated user:

```javascript
import createKindeClient from '@kinde-oss/kinde-auth-pkce-js';

const kinde = await createKindeClient({
  client_id: 'YOUR_CLIENT_ID',
  domain: 'https://YOUR_SUBDOMAIN.kinde.com',
  redirect_uri: window.location.origin,
});

const user = await kinde.getUser();
```

---

## When to Use It

- Static/Jamstack apps adding member areas, logins, or role-based UI.
- Projects wanting generous free MAUs without managing passwords or OAuth tokens.
- Teams that appreciate built-in feature flags alongside auth.


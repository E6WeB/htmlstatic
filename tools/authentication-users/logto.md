# Logto

> Open-source identity and authentication platform with 5,000 free hosted MAUs.

- **Official Website**: <a href="https://logto.io/" target="_blank" rel="noopener noreferrer">logto.io</a>
- **Category**: [Authentication & User Management](../../README.md#authentication--user-management)
- **Type**: Identity & Auth Platform
- **Pricing / License**: Open Source, Freemium

---

## Overview

Logto is an open-source Auth0 alternative built on open standards (OIDC and OAuth 2.1). You can use Logto Cloud (free for up to 5,000 MAUs) or self-host the entire stack whenever you want full ownership.

It includes customizable sign-in screens, social connectors, MFA, and role-based access control that integrate smoothly with static frontends via PKCE.

---

## Key Highlights & Features

- **Open Source & Self-Hostable**: Run it yourself or use Logto Cloud free up to 5,000 MAUs.
- **Standards-Based (OIDC / OAuth 2.1)**: Clean compatibility with any frontend framework or API.
- **Customizable Sign-In UI**: Brand your login flow directly in the console.
- **RBAC & Multi-Tenancy**: Supports roles, permissions, and organizations.

---

## How It Works with Static Websites

Connect a static frontend using Logto's browser SDK with OAuth PKCE:

```javascript
import LogtoClient from '@logto/browser';

const logto = new LogtoClient({
  endpoint: 'https://YOUR_TENANT.logto.app/',
  appId: 'YOUR_APP_ID',
});

await logto.signIn('https://yoursite.com/callback');
```

---

## When to Use It

- Static frontends needing an open-source, standards-based authentication layer.
- Teams that want a free hosted start with the option to self-host later.
- Projects avoiding proprietary auth lock-in.


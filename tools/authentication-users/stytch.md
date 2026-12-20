# Stytch

> Auth and fraud prevention APIs with 10,000 free MAUs and enterprise SSO support.

- **Official Website**: <a href="https://www.stytch.com/" target="_blank" rel="noopener noreferrer">stytch.com</a>
- **Category**: [Authentication & User Management](../../README.md#authentication--user-management)
- **Type**: Authentication & Identity API
- **Pricing / License**: Freemium

---

## Overview

Stytch provides flexible authentication, session management, and bot/fraud prevention through clean APIs and prebuilt UI components. It supports passwordless email magic links, passkeys, OAuth, MFA, and B2B organizations.

Its free plan includes 10,000 monthly active users (MAUs), unlimited organizations, and 5 SSO/SCIM connections—making it one of the strongest free tiers in the auth space.

---

## Key Highlights & Features

- **10,000 Free MAUs**: One of the most generous free developer quotas available.
- **Passwordless-First**: Magic links, passkeys, OTP, and OAuth built in.
- **B2B Ready**: Unlimited organizations and 5 free SSO/SCIM connections.
- **Built-In Bot Protection**: Device fingerprinting and fraud defense included.

---

## How It Works with Static Websites

Drop in Stytch's JavaScript SDK to handle client-side login flows:

```javascript
import { StytchUIClient } from '@stytch/vanilla-js';

const stytch = new StytchUIClient('public-token-test-YOUR_TOKEN');
stytch.magicLinks.email.loginOrCreate('user@example.com');
```

---

## When to Use It

- Jamstack or static-first web apps wanting passwordless login or passkeys.
- B2B tools needing multi-tenant organizations on a free tier.
- Apps scaling past basic login limits without immediately paying for auth.


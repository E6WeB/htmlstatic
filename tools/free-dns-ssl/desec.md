# deSEC

> Free, open-source DNS hosting with DNSSEC and a modern REST API.

- **Official Website**: <a href="https://desec.io/" target="_blank" rel="noopener noreferrer">desec.io</a>
- **Category**: [Free DNS & SSL](../../README.md#free-dns--ssl)
- **Type**: DNS Hosting
- **Pricing / License**: Open Source, Free

---

## Overview

deSEC is a free, community-funded, open-source DNS hosting service built in Germany with a strong focus on security. Every domain gets automatic DNSSEC signing, IPv6 support, and a clean REST API for managing DNS records programmatically.

It pairs great with static site hosting when you want full, transparent control over your custom domain records and automated SSL validation (`TXT` records).

---

## Key Highlights & Features

- **Automatic DNSSEC**: Strong cryptographic protection enabled out of the box.
- **REST API & DDNS**: Automate DNS updates and Let's Encrypt DNS-01 challenges easily.
- **Open Source & Non-Profit**: Built transparently with zero ads or tracking.
- **Free Subdomains**: Includes optional free `dedyn.io` domains for testing and home labs.

---

## How It Works with Static Websites

Point your domain's nameservers to deSEC, then add your static host's DNS records:

```text
@     A      YOUR_HOST_IP
www   CNAME  your-site.pages.dev.
```

---

## When to Use It

- Privacy- and security-conscious developers managing custom domains for static sites.
- Automating DNS records and wildcard SSL certificates via REST API.
- Replacing bare-bones registrar DNS with fast, DNSSEC-enabled nameservers.


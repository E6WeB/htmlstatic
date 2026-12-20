# Hurricane Electric (dns.he.net)

> Free, reliable DNS hosting with Dynamic DNS, IPv6, and full record support.

- **Official Website**: <a href="https://dns.he.net/" target="_blank" rel="noopener noreferrer">dns.he.net</a>
- **Category**: [Free DNS & SSL](../../README.md#free-dns--ssl)
- **Type**: DNS Hosting
- **Pricing / License**: Free

---

## Overview

Hurricane Electric's Free DNS service (`dns.he.net`) is a long-running, rock-solid DNS provider supporting up to 50 domains for free. It handles standard records (`A`, `AAAA`, `CNAME`, `MX`, `TXT`, `SRV`, `CAA`), slave DNS, and Dynamic DNS updates.

While the interface is classic and no-frills, its global anycast network and uptime record make it a favorite among sysadmins and self-hosters.

---

## Key Highlights & Features

- **Up to 50 Free Domains**: Generous allowance for managing multiple side projects.
- **Dynamic DNS Built In**: Update IP addresses automatically via simple HTTP requests.
- **Full Record Support**: Includes `A`, `AAAA`, `CNAME`, `MX`, `TXT`, `CAA`, and IPv6 reverse DNS.
- **Proven Reliability**: Backed by Hurricane Electric's global IP backbone.

---

## How It Works with Static Websites

Delegate your domain's nameservers to Hurricane Electric and add records pointing to your static host:

1. Add your domain in the `dns.he.net` dashboard.
2. Create `A` / `CNAME` / `TXT` records required by GitHub Pages, Netlify, or your static host.
3. Wait for DNS propagation and enable automatic HTTPS on your host.

---

## When to Use It

- Managing many small domains on a single reliable free DNS account.
- Self-hosters and developers who need Dynamic DNS or IPv6-first tooling.
- Simple, fast, zero-upsell DNS management.


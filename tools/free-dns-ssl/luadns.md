# LuaDNS

> Free DNS hosting for up to 3 domains with Git-synced zone configurations.

- **Official Website**: <a href="https://www.luadns.com/" target="_blank" rel="noopener noreferrer">luadns.com</a>
- **Category**: [Free DNS & SSL](../../README.md#free-dns--ssl)
- **Type**: DNS Hosting
- **Pricing / License**: Freemium

---

## Overview

LuaDNS is a developer-oriented DNS hosting service that lets you manage DNS records through a web UI or programmable Lua configuration files stored in GitHub.

Its free plan supports up to 3 domains, making it a neat fit for developers who like keeping infrastructure—including domain records—version-controlled alongside their static sites.

---

## Key Highlights & Features

- **3 Free Domains**: Manage DNS for up to 3 personal or project domains at zero cost.
- **GitHub Integration**: Sync DNS zone files directly from a GitHub repository.
- **Programmable Zones**: Use simple Lua scripts for dynamic record rules if needed.
- **Standard Record Support**: Full support for `A`, `AAAA`, `CNAME`, `MX`, `TXT`, and `CAA`.

---

## How It Works with Static Websites

Define your static site's DNS records in the LuaDNS dashboard or in a Lua zone file:

```lua
a(_a, "YOUR_STATIC_HOST_IP", 300)
cname("www", "your-site.pages.dev.", 300)
```

---

## When to Use It

- Developers managing 1–3 domains who love Git-based workflows.
- Keeping DNS configuration version-controlled right beside your static site repo.
- Lightweight personal projects needing reliable custom domain routing.


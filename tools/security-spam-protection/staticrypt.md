# StatiCrypt

> Open-source client-side AES-256 encryption tool that password-protects static HTML pages without any backend server.

1. **Official Website**: <a href="https://robinmoisson.github.io/staticrypt/" target="_blank" rel="noopener noreferrer">robinmoisson.github.io/staticrypt</a>
2. **Category**: [Security & Spam Protection](../../README.md#security-spam-protection)
3. **Type**: Static HTML Encryption CLI & Web Tool
4. **Pricing / License**: Open Source (MIT)

- **Tags**: `staticrypt`, `password-protection`, `encryption`, `aes-256`, `static-html`, `privacy`, `cli`, `open-source`
---

## Overview

**StatiCrypt** lets you password-protect any static HTML file completely client-side using WebCrypto AES-256 encryption. You encrypt your HTML page at build time (via the CLI or browser tool), and visitors must enter the passphrase in the generated login prompt before the page decrypts in their browser—no server, database, or auth service required.

---

## Key Highlights & Features

1. **Zero-Server Password Protection**: Works on GitHub Pages, Cloudflare Pages, Netlify, S3, or any static host.
2. **AES-256 WebCrypto Encryption**: Encrypts the entire HTML payload so protected content is never exposed in source view without the passphrase.
3. **CLI & Browser Tool**: Encrypt single files in the browser or batch-encrypt directories in your build pipeline (`npx staticrypt`).
4. **Customizable Prompt**: Style the password form, custom title, and "Remember me" option to match your site.
5. **Shareable Short Links**: Optionally generate a link with the passphrase hash for frictionless private sharing.

---

## How It Works with Static Websites

Encrypt any built HTML file before deploying your static site:

```bash
# Password-protect a built static page
npx staticrypt dist/private/index.html -p "your-strong-passphrase"
```

---

## When to Use It

1. Client previews, internal team docs, or event pages hosted on public static hosting that need a simple passphrase gate.
2. Portfolios or case studies you want to keep private from search engines and casual visitors without adding an auth backend.
3. Quick static sites where setting up OAuth or edge middleware would be overkill.

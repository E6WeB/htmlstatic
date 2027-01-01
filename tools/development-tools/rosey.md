# Rosey

> Open-source post-build static site localization tool that translates any HTML output directory without locking you into a specific generator.

1. **Official Website**: <a href="https://rosey.app/" target="_blank" rel="noopener noreferrer">rosey.app</a>
2. **Category**: [Development Tools](../../README.md#development-tools)
3. **Type**: Static Site Localization CLI
4. **Pricing / License**: Open Source (MIT)

- **Tags**: `rosey`, `i18n`, `localization`, `translation`, `static-site`, `cli`, `cloudcannon`, `multilingual`, `open-source`
---

## Overview

**Rosey** is an open-source localization CLI built by CloudCannon that works as a post-build step on top of any static site generator—including Astro, Hugo, Eleventy, Jekyll, or hand-written HTML. Instead of forcing you to restructure templates for each framework's i18n plugin, Rosey scans your built HTML directory for `data-rosey` attributes, generates translation JSON files, and outputs localized static site directories.

---

## Key Highlights & Features

1. **SSG-Agnostic**: Works on the final built HTML output (`dist/`, `_site/`, `public/`), regardless of which generator produced it.
2. **Simple HTML Tagging**: Mark translatable elements with `data-rosey="key"` attributes directly in templates or components.
3. **JSON Translation Workflow**: Generates structured locale JSON files that translators, scripts, or CMS tools can update independently.
4. **Fast Rust CLI**: Processes large static sites quickly as a single-command build step in CI/CD.
5. **Clean Multi-Locale Output**: Writes separate localized routes (e.g., `/es/`, `/fr/`) ready for any static CDN.

---

## How It Works with Static Websites

Tag elements in your HTML and run Rosey after your static build finishes:

```html
<h1 data-rosey="hero-title">Build faster static websites</h1>
```

```bash
# Scan built HTML and generate locale files
npx rosey generate --source dist

# Build localized HTML directories
npx rosey build --source dist --dest dist-localized
```

---

## When to Use It

1. Static websites built with plain HTML or generators where framework-level i18n plugins feel overly complex.
2. Teams collaborating with external translators or translation pipelines using standard JSON files.
3. Multi-language marketing sites and documentation hubs deployed to static hosting.

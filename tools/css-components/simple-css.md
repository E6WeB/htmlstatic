# Simple.css

> Ultra-lightweight, classless CSS stylesheet (~4 KB) that turns plain semantic HTML into a clean, responsive website with automatic dark mode.

1. **Official Website**: <a href="https://simplecss.org/" target="_blank" rel="noopener noreferrer">simplecss.org</a>
2. **Category**: [CSS & UI Component Libraries](../../README.md#css-ui-component-libraries)
3. **Type**: Classless CSS Framework
4. **Pricing / License**: Open Source (MIT)

- **Tags**: `simple-css`, `classless-css`, `css-framework`, `minimal`, `dark-mode`, `semantic-html`, `lightweight`, `open-source`
---

## Overview

**Simple.css** is a tiny, classless CSS framework designed for developers who want plain semantic HTML to look polished right away without learning utility classes or writing layout CSS. Drop a single `<link>` tag into your HTML `<head>`, and headings, navigation bars, tables, forms, blockquotes, and code blocks automatically render with clean typography and responsive spacing.

---

## Key Highlights & Features

1. **Classless by Design**: Style `<header>`, `<nav>`, `<main>`, `<article>`, `<table>`, and `<form>` tags directly with zero CSS classes.
2. **Tiny Footprint (~4 KB)**: Loads almost instantaneously with no JavaScript or build pipeline required.
3. **Automatic Dark Mode**: Adapts cleanly to the visitor's `prefers-color-scheme` system setting using CSS custom properties.
4. **Easy Theme Overrides**: Customize accent colors, fonts, and widths by overriding a handful of `:root` CSS variables.
5. **Drop-In CDN or Self-Hosted**: Link from a CDN or copy a single `simple.min.css` file into your static site.

---

## How It Works with Static Websites

Add Simple.css to any static HTML page with a single stylesheet link:

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My Static Site</title>
  <link rel="stylesheet" href="https://cdn.simplecss.org/simple.min.css">
</head>
<body>
  <header><h1>My Site</h1></header>
  <main><p>Clean semantic HTML with zero CSS classes.</p></main>
</body>
</html>
```

---

## When to Use It

1. Personal blogs, project landing pages, documentation, and prototypes built with plain HTML or Markdown.
2. Developers who want near-instant page loads and zero CSS build tooling.
3. Static sites where accessibility and clean readability matter more than custom layout grids.

# Charts.css

> Pure CSS data visualization framework with zero JavaScript required.

- **Official Website**: <a href="https://chartscss.org/" target="_blank" rel="noopener noreferrer">chartscss.org</a>
- **Category**: [CSS & UI Component Libraries](../../README.md#css--ui-component-libraries)
- **Type**: CSS Charting Library
- **Pricing / License**: Open Source, Free

---

## Overview

Charts.css transforms plain, accessible HTML `<table>` elements into crisp bar, column, line, and area charts using pure CSS—no JavaScript charting bundle or `<canvas>` required.

Because your data remains inside semantic HTML tables, charts stay fast, responsive, SEO-friendly, and readable by screen readers.

---

## Key Highlights & Features

- **Zero JavaScript**: Pure CSS rendering keeps static sites blazingly fast.
- **Accessible by Default**: Built directly on standard HTML `<table>` markup.
- **Multiple Chart Types**: Supports bar, column, stacked, line, and area charts.
- **Customizable Styling**: Theme colors, labels, and animations with standard CSS variables.

---

## How It Works with Static Websites

Include `charts.min.css` and add classes to a normal HTML table:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/charts.css/dist/charts.min.css">
<table class="charts-css bar show-labels">
  <tr><th scope="row">2025</th><td style="--size: 0.6;">60%</td></tr>
  <tr><th scope="row">2026</th><td style="--size: 0.9;">90%</td></tr>
</table>
```

---

## When to Use It

- Static dashboards, reports, and blog posts needing simple, fast charts.
- Sites trying to avoid heavy JS charting libraries for basic bar/column graphs.
- Accessible websites that want semantic table data beneath every chart.


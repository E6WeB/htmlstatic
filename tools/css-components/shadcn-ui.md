# shadcn/ui

> Open-source collection of accessible, customizable UI components built with Tailwind CSS that you copy directly into your project.

1. **Official Website**: <a href="https://ui.shadcn.com/" target="_blank" rel="noopener noreferrer">ui.shadcn.com</a>
2. **Category**: [CSS & UI Component Libraries](../../README.md#css-ui-component-libraries)
3. **Type**: Copy-Paste Component Library & CLI
4. **Pricing / License**: Open Source (MIT)

- **Tags**: `shadcn-ui`, `tailwind-css`, `ui-components`, `accessibility`, `react`, `astro`, `design-system`, `open-source`
---

## Overview

**shadcn/ui** is not a traditional npm component package—it is an open-source collection of beautifully designed, accessible UI components that you add directly to your own codebase via its CLI. Because the component source files live inside your repository, you have full ownership over every class, markup element, and behavior.

It works seamlessly in Astro islands, Next.js static exports, and React-based static sites using Tailwind CSS and accessible primitives.

---

## Key Highlights & Features

1. **Full Code Ownership**: Components are copied into your `src/components/ui/` folder instead of hidden inside `node_modules`.
2. **Built-in Accessibility**: Uses proven accessible primitives for dialogs, dropdowns, popovers, tabs, and keyboard navigation.
3. **CLI & Registry Support**: Add individual components (`npx shadcn@latest add button`) or share custom component registries.
4. **Tailwind CSS Theming**: Uses CSS variables for clean light/dark mode and consistent design tokens.
5. **Framework & SSG Friendly**: Official guides cover Astro, Next.js, Vite, and Remix.

---

## How It Works with Static Websites

Initialize shadcn/ui in an Astro or React static site and pull in only the components you need:

```bash
# Initialize configuration and CSS variables
npx shadcn@latest init

# Add specific UI components directly to your source tree
npx shadcn@latest add button card dialog
```

---

## When to Use It

1. Static sites built with Astro, Next.js, or Vite + Tailwind CSS where you want full control over component markup and styles.
2. Teams building a custom design system without starting accessibility primitives from scratch.
3. Projects that want zero unused library bloat—only the components you add are compiled.

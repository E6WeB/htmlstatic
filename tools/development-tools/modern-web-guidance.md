# Modern Web Guidance

> Open-source AI coding agent skill and CLI from the Chrome, Edge, Firefox, and MDN teams that steers code toward modern, native web platform APIs.

1. **Official Website**: <a href="https://github.com/GoogleChrome/modern-web-guidance" target="_blank" rel="noopener noreferrer">github.com/GoogleChrome/modern-web-guidance</a>
2. **Category**: [Development Tools](../../README.md#development-tools)
3. **Type**: AI Agent Skill & Web Standards CLI
4. **Pricing / License**: Open Source

- **Tags**: `modern-web-guidance`, `web-standards`, `baseline`, `ai-coding-agent`, `chrome`, `mdn`, `legacy-scan`, `cli`, `performance`, `accessibility`, `open-source`
---

## Overview

Modern Web Guidance is an open-source (Apache-2.0) set of skills and CLI tools stewarded by the Google Chrome, Microsoft Edge, Mozilla Firefox, and MDN teams. It embeds curated web platform best practices, Baseline compatibility data, and modern implementation patterns directly into AI coding agents such as Cursor, Claude Code, GitHub Copilot, and Gemini CLI.

Because AI models often default to legacy JavaScript workarounds from older training data, Modern Web Guidance helps steer generated code toward fast, accessible, native browser APIs with lightweight fallbacks.

---

## Key Highlights & Features

1. **Token-Efficient Agent Guides**: Over 100 curated guides covering modern HTML, CSS, JavaScript, accessibility, forms, and Core Web Vitals.
2. **Native Web Platform Focus**: Promotes native `<dialog>`, Popover API, CSS Anchor Positioning, View Transitions, and modern DOM APIs over heavy third-party libraries.
3. **Built-in `legacy-scan` CLI**: Scans existing repositories (`npx modern-web-guidance@latest legacy-scan .`) to flag outdated JS/CSS patterns and suggest modern replacements.
4. **Multi-Agent Support**: Interactive installer (`npx modern-web-guidance@latest install`) works across major AI coding editors and CLI agents.
5. **Cross-Browser Stewardship**: Maintained collaboratively by Chrome, Edge, Firefox, and MDN engineers.

---

## How It Works with Static Websites

Run the CLI directly on any static HTML, CSS, or JavaScript project without installing global dependencies:

```bash
# Interactive skill installer for your AI coding agent
npx modern-web-guidance@latest install

# Scan your static site codebase for legacy patterns
npx modern-web-guidance@latest legacy-scan .

# Search curated modern web guides
npx modern-web-guidance@latest search "animate a dialog modal backdrop"
```

---

## When to Use It

1. Static website projects where you want minimal JavaScript and native browser features instead of heavy UI libraries.
2. Teams using AI coding agents who want generated HTML/CSS/JS to follow up-to-date Baseline web standards.
3. Auditing existing static sites with `legacy-scan` to modernize DOM manipulation, CSS layout, and performance patterns.


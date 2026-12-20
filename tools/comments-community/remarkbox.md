# Remarkbox

> Open-source, embeddable commenting platform with no ads or invasive tracking.

- **Official Website**: <a href="https://www.remarkbox.com/" target="_blank" rel="noopener noreferrer">remarkbox.com</a>
- **Category**: [Comments & Community](../../README.md#comments--community)
- **Type**: Commenting System
- **Pricing / License**: Open Source, Freemium

---

## Overview

Remarkbox is a lightweight, open-source commenting service built as a clean alternative to ad-heavy widgets like Disqus. It supports Markdown comments, email notifications, moderation tools, and passwordless authentication for commenters.

Its hosted tier uses a friendly pay-what-you-can model for personal and small sites, and you can also self-host the open-source codebase directly.

---

## Key Highlights & Features

- **No Ads or Tracking**: Clean, reader-respecting comment threads.
- **Markdown & Moderation**: Commenters can format code/links, and site owners get spam/moderation controls.
- **Pay-What-You-Can Hosting**: Accessible pricing for personal blogs and static sites.
- **Open Source**: Full source code available to inspect or self-host.

---

## How It Works with Static Websites

Paste the Remarkbox embed snippet wherever you want comments to appear:

```html
<div id="remarkbox-div"></div>
<script>
  var rb_owner_key = "YOUR_OWNER_KEY";
  var thread_uri = window.location.href;
  var thread_title = window.document.title;
</script>
<script src="https://my.remarkbox.com/static/js/iframe-resizer/iframeResizer.min.js"></script>
```

---

## When to Use It

- Static blogs and essays that want comments without Disqus ads or GitHub-account barriers.
- Creators looking for a simple, privacy-friendly hosted comment service.
- Developers who prefer open-source software with a self-hosting option.


# GraphComment

> Embeddable discussion and commenting platform built for community engagement.

- **Official Website**: <a href="https://graphcomment.com/" target="_blank" rel="noopener noreferrer">graphcomment.com</a>
- **Category**: [Comments & Community](../../README.md#comments--community)
- **Type**: Commenting System
- **Pricing / License**: Freemium

---

## Overview

GraphComment is a hosted commenting platform designed to turn static blog posts and articles into structured community discussions. Its "Bubble Flow" layout keeps nested replies readable instead of collapsing into messy indentation trees.

It drops into any static HTML site with a single JavaScript snippet and includes moderation, reactions, social login, and SEO-friendly syncing options.

---

## Key Highlights & Features

- **Structured Reply Threads**: Clean "Bubble Flow" UI keeps long conversations easy to follow.
- **Community Tools**: Voting, badges, user profiles, and moderation dashboards built in.
- **Easy Embed**: Works on any static HTML page with a single `<script>` tag.
- **Freemium Tier**: Free starter plan for personal blogs and small websites.

---

## How It Works with Static Websites

Add the GraphComment container and loader script to your blog post template:

```html
<div id="graphcomment"></div>
<script type="text/javascript">
  var __semio__params = {
    graphcommentId: "YOUR_WEBSITE_ID",
    behaviour: { uid: window.location.pathname }
  };
  (function() {
    var gc = document.createElement('script');
    gc.type = 'text/javascript'; gc.async = true;
    gc.src = 'https://integration.graphcomment.com/gc_graphlogin.js?' + Date.now();
    (document.getElementsByTagName('head')[0] || document.getElementsByTagName('body')[0]).appendChild(gc);
  })();
</script>
```

---

## When to Use It

- Content-focused blogs and publications wanting active reader discussions.
- Sites whose readers don't have GitHub accounts (unlike Utterances or Giscus).
- Teams needing built-in moderation, voting, and community profiles.


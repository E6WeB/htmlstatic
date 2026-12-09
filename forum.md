# StaticStack Community Forum — Suggestions & Improvements

Based on the current implementation in `community/forum.js`, `community/assets/app.js`, and `community/sql/schema.sql` (which already includes categories, upvotes, pinning, locking, accepted replies, topic editing, and admin moderation/reports), here are the highest-impact next improvements.

---

## 1. High-Impact UX & Core Missing Features

### Edit Replies (`edit_reply`)
- **Current gap:** `community/forum.js` supports `edit_topic`, `delete_topic`, and `delete_reply`, but users cannot edit a reply after posting.
- **Suggestion:** Add an `edit_reply` action (author or admin only, with an `edited_at` timestamp or `(edited)` indicator) so users can fix typos or code snippets without deleting and reposting.

### Thread Filtering: Unanswered, Solved & My Discussions
- **Current gap:** Discussions can be filtered by category and searched, but there is no quick way to find open questions or your own posts.
- **Suggestion:** Add quick filter pills above the topic list:
  - **All**
  - **Unanswered** (`reply_count = 0` and not locked)
  - **Solved** (`accepted_reply_id IS NOT NULL`)
  - **My Posts** (when signed in)

### Pagination / "Load More"
- **Current gap:** As the forum grows beyond a couple dozen topics, loading everything in a single query will slow down initial render.
- **Suggestion:** Add cursor- or offset-based pagination (`?limit=20&offset=0`) in `action=topics` and a clean **"Load more discussions"** button at the bottom of the list.

### Markdown Composer & Code UX
- **Write / Preview toggle:** Let users preview rendered Markdown before submitting a topic or reply.
- **Copy Code button:** Inject a small **Copy** button on `<pre><code>` blocks in `community/topic.html` so users can copy HTML/CSS/JS snippets in one click.
- **Draft autosave (`localStorage`):** Save unsent topic/reply drafts locally by route/topic ID so an accidental refresh or OAuth redirect doesn't lose a long post.

---

## 2. Engagement & Retention

### In-App Notifications
- **Why:** Right now, a user has no way to know someone replied to their question or marked their reply as the accepted solution unless they manually revisit the thread.
- **Suggestion:** Add a `forum_notifications` table (`user_id`, `type`, `topic_id`, `reply_id`, `is_read`, `created_at`) triggered on:
  - New reply to a topic you authored
  - Your reply being marked as `accepted_reply_id`
  - `@username` mention in a topic or reply
- Surface an unread badge on the Community rail icon or next to the user badge in the header.

### Public Member Profiles (Modal or `/community/user`)
- **Why:** Clicking an author's name currently doesn't show their activity or contributions.
- **Suggestion:** Show a lightweight profile view with:
  - Join date, topic count, reply count, and **Accepted Solutions** count
  - Recent discussions & replies
  - Optional toggle to share their **My Static Stack** (`/stack/`) publicly

---

## 3. Directory Synergy (Connecting Tools ↔ Forum)

### Link Topics to Directory Tools
- **Suggestion:** Add an optional `tool_slug` column to `forum_topics` and a searchable tool picker (powered by `/asset/json/tools-data.json`) in the "Start a Discussion" modal.
- **Payoff:**
  - Topic cards can render a clickable tool chip (e.g. `Astro`, `Lumos Framework`, `Formspree`).
  - Individual tool pages (`/tools/<category>/<slug>`) can show a **"Discuss in Community"** button and a **"Related Discussions"** count/list right alongside `tool-comments.js`.

---

## 4. SEO, Sharing & Security Hardening

### Dynamic Open Graph / Meta Tags for Topic URLs
- **Current gap:** `community/topic.html` is a static shell, so sharing `/community/topic?id=12` on Discord, X, or Slack shows generic meta tags instead of the actual discussion title and excerpt.
- **Suggestion:** In `serve.js` (or your Wasmer Edge handler), intercept `/community/topic` requests with an `id` query param and inject the topic's `<title>`, `og:title`, and `og:description` server-side before sending the HTML.

### Community RSS Feed (`/community/feed.xml`)
- Expose the latest 20 public (`is_hidden = FALSE`) topics as an RSS/Atom feed so developers can subscribe to new discussions and announcements.

### API Rate Limiting & Spam Protection
- **Current gap:** `create_topic`, `reply`, `vote`, and `report` rely on authentication but don't enforce per-user cooldowns.
- **Suggestion:** Add lightweight PostgreSQL or in-memory rate limits (e.g., max 1 topic per 60s, max 1 reply per 15s, max 10 reports/hour per user) and enforce `maxlength` validation consistently on both client and server.

---

## Suggested Implementation Order

1. **Quick wins:** Copy Code button, draft autosave, `edit_reply`, and Unanswered/Solved filters.
2. **Trust & safety:** Server-side rate limiting + dynamic OG tags for shared topic links.
3. **Growth loop:** `tool_slug` linking between `/tools/*` pages and `/community/`, followed by in-app notifications.


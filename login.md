# Facebook Login Integration Game Plan

A step-by-step plan to add **Facebook Login** alongside the existing **GitHub OAuth** flow on StaticStack (`https://www.staticstack.app/`).

---

## Phase 1: Meta Developer App Setup (External)

Before writing code, configure the app in the [Meta for Developers](https://developers.facebook.com/) dashboard:

1. **Create a Meta App** (Type: *Consumer* / *Authenticate and request data from users with Facebook Login*).
2. **Add the "Facebook Login" product** and configure **Valid OAuth Redirect URIs**:
   - Production: `https://www.staticstack.app/community/oauth?provider=facebook` (or a dedicated `/community/oauth/facebook` callback if preferred—avoid query params if Meta strips them; a dedicated callback path or `state`-encoded provider is safer).
   - Local dev (if testing locally): `http://localhost:<port>/community/oauth/facebook`
3. **Collect Credentials**:
   - `FACEBOOK_APP_ID`
   - `FACEBOOK_APP_SECRET`
4. **Required Compliance URLs** (Meta requires these before switching the app from *Development* to *Live* mode):
   - **Privacy Policy URL** (e.g., `https://www.staticstack.app/privacy` or a section on an existing page)
   - **Data Deletion Callback URL** (or User Data Deletion Instructions URL)
5. **Switch App Mode to Live** once testing with your own Meta developer account succeeds.

---

## Phase 2: Database Schema Migration (`community/sql/schema.sql`)

Currently, `forum_users` requires a non-null `github_id`:

```sql
github_id BIGINT NOT NULL UNIQUE
```

Update `forum_users` so it supports multiple OAuth providers without breaking existing GitHub users:

1. **Make `github_id` nullable** and add `facebook_id` + `provider` (and optionally `email` if you plan to support account linking later):
   ```sql
   ALTER TABLE forum_users
     ALTER COLUMN github_id DROP NOT NULL,
     ADD COLUMN IF NOT EXISTS facebook_id TEXT UNIQUE,
     ADD COLUMN IF NOT EXISTS auth_provider TEXT NOT NULL DEFAULT 'github';
   ```
2. **Update `community/sql/schema.sql`** so fresh installs match the migrated schema.
3. *(Optional)* Decide on **account linking**:
   - **Simple approach (recommended first):** Keep GitHub and Facebook accounts separate unless explicitly linked later in a profile settings UI.
   - **Email-matching approach:** Only link automatically if both providers return a **verified** email; otherwise keep them separate to prevent account takeover.

---

## Phase 3: Backend OAuth & Session Updates (`community/forum.js`)

All authenticated features (Forum, My Static Stack `/stack/`, and Tool Comments) already share the `staticstack_forum_session` HMAC cookie and `forum_users.id`.

1. **Environment Variables**:
   - Add `FACEBOOK_APP_ID` and `FACEBOOK_APP_SECRET` (do not hardcode production secrets in source).
2. **Add Facebook OAuth Flow** alongside GitHub in `community/forum.js`:
   - **Login redirect** (`/community/oauth?action=login&provider=facebook&redirect=...`):
     - Redirect to `https://www.facebook.com/v20.0/dialog/oauth` with `client_id`, `redirect_uri`, `state` (HMAC-signed or CSRF-protected, carrying `redirect`), and `scope=public_profile`.
   - **Callback handler**:
     - Exchange `code` at `https://graph.facebook.com/v20.0/oauth/access_token`.
     - Fetch profile from `https://graph.facebook.com/me?fields=id,name,picture.type(large)&access_token=...`.
3. **Handle Missing `@login` Username**:
   - Facebook does not provide a username handle. Generate a deterministic, URL-safe `login` (e.g., `fb_<facebook_id>` or a deduplicated slug) so existing queries and UI references to `user.login` never break.
4. **Upsert into `forum_users`**:
   - For GitHub: `ON CONFLICT (github_id) DO UPDATE ...`
   - For Facebook: `ON CONFLICT (facebook_id) DO UPDATE ...`
   - Store `avatar_url` from `picture.data.url`. (Note: Facebook CDN picture URLs can expire over time; either refresh `avatar_url` on every login or proxy/cache if needed.)
5. **Harden Admin Check (`verifySession`)**:
   - Currently `data.admin = ADMIN_GITHUB_LOGIN !== '' && login === ADMIN_GITHUB_LOGIN;`.
   - Restrict this so `admin` is only granted when `data.provider === 'github'` (or `is_admin` from DB), preventing any handle collision.
   - Include `provider` and `avatar_url` in the signed session payload returned by `/community/oauth?action=me` (or equivalent session endpoint).

---

## Phase 4: Frontend UI & Avatar Fixes

Update the three frontend scripts that currently assume GitHub-only auth:

1. **Left-Rail & `/stack/` (`asset/js/stack.js`)**:
   - **Fix hardcoded GitHub avatar**: Replace `'https://github.com/' + encodeURIComponent(currentUser.login) + '.png?size=64'` with `currentUser.avatar_url` (falling back to the GitHub URL only when `avatar_url` is absent).
   - **Update login UI**: Replace single `"Sign in with GitHub"` links/popups with a choice of **Sign in with GitHub** (`/community/oauth?action=login&provider=github...`) and **Sign in with Facebook** (`/community/oauth?action=login&provider=facebook...`).
   - **Handle display**: Show `display_name` cleanly when a user has a synthetic `fb_...` login instead of showing `@fb_123456`.
2. **Tool Comments (`asset/js/tool-comments.js`)**:
   - Update the unauthenticated prompt (`"Sign in once with GitHub..."`) to mention GitHub or Facebook and provide both buttons.
   - `tool-comments.js` already checks `c.avatar_url` first, so once `avatar_url` is stored in `forum_users`, comment avatars will render automatically.
3. **Community Forum (`community/assets/app.js`)**:
   - Update the `"Sign in with GitHub"` header button to offer both GitHub and Facebook sign-in (e.g., two compact buttons or a small sign-in dropdown/modal).
   - Update error messages in `community/forum.js` (e.g., `"Sign in with GitHub to do that."` -> `"Sign in to do that."`).

---

## Phase 5: Verification & Rollout Checklist

- [ ] Run DB migration on PostgreSQL (`forum_users` schema).
- [ ] Set `FACEBOOK_APP_ID` and `FACEBOOK_APP_SECRET` in the hosting environment (Wasmer / `.env`).
- [ ] Test **Facebook Login** in Meta *Development* mode with a test/developer account:
  - [ ] Popup login completes and posts `staticstack-oauth-success` back to the opener.
  - [ ] Left-rail avatar and `/stack/` profile display the Facebook name and picture.
  - [ ] Bookmarking a tool on `/stack/` persists across page reloads.
  - [ ] Posting a tool comment renders the Facebook name and avatar.
  - [ ] Creating a forum topic, replying, and voting work.
  - [ ] Existing GitHub login still works and admin privileges remain restricted to `ADMIN_GITHUB_LOGIN`.
- [ ] Publish Privacy Policy & Data Deletion URLs, switch Meta App to **Live** mode, and re-test with a non-developer Facebook account.
- [ ] Run `npm run build` and deploy.


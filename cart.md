# Step-by-Step Guide: Adding a Multi-Item Embedded Stripe Cart & Checkout to Any Website

This guide shows how to add a single-page, multi-item **Stripe Embedded Checkout** ("cart-like" experience) to a static or server-rendered website. Customers land on `/checkout/?plan=pro-site&billing=monthly`, can optionally check extra add-on services (mixing **Monthly** subscriptions and **One-Time** purchases in the same checkout), and pay directly on your domain without leaving your site.

---

## Architecture Overview

1. **Frontend (`/checkout/` on `https://www.example.com`):**
   - Reads `?plan=...&billing=monthly|onetime` from the URL.
   - Lets the customer switch their primary plan, toggle Monthly vs. One-Time billing, and check optional add-ons.
   - Sends the selected items (`[{ plan, billing }, ...]`) to your backend API to get a `clientSecret`, then mounts Stripe's Embedded Checkout iframe on the page.
2. **Backend API (`https://pay-api.example.com`):**
   - Stores the authoritative product catalog and prices on the server (so prices cannot be tampered with in the browser).
   - Calls Stripe's `POST /v1/checkout/sessions` with `ui_mode=embedded` and dynamic `price_data` (no need to manually create Products/Prices in Stripe Dashboard).
   - Enforces strict CORS and IP rate limiting to prevent bot abuse.

---

## Prerequisites

- A **Stripe** account with:
  - **Publishable key** (`pk_live_YOUR_PUBLISHABLE_KEY` or `pk_test_...`)
  - **Secret key** (`sk_live_YOUR_SECRET_KEY` or `sk_test_...`)
- **Node.js 20+** for the lightweight Express API
- Hosting for your static site and your Node API (e.g., Wasmer Edge, Cloudflare, Render, Railway, or a VPS)

---

## Step 1: Create the Backend Stripe API

Create a new folder (for example, `my-stripe-api/`) with `package.json` and `server.js`.

### `package.json`

```json
{
  "name": "my-stripe-api",
  "version": "1.0.0",
  "type": "module",
  "main": "server.js",
  "scripts": {
    "start": "node server.js"
  },
  "dependencies": {
    "express": "^5.1.0"
  }
}
```

Install dependencies:

```bash
npm install
```

### `server.js`

```js
import express from 'express';

const app = express();
const port = process.env.PORT || 3000;
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || '';
const PUBLIC_SITE_URL = (process.env.PUBLIC_SITE_URL || 'https://www.example.com').replace(/\/+$/, '');

// 1. Authoritative server-side catalog (prices in USD cents)
const CATALOG = {
  'starter-site': {
    image: '/images/starter-site.webp',
    name: 'Starter Website Plan',
    monthly: 7500,    // $75.00/mo
    onetime: 82500,   // $825.00 one-time
    monthlyDesc: '5-page responsive website, hosting, SSL, and 30 days support. Billed monthly.',
    onetimeDesc: '5-page responsive website, hosting, SSL, and 30 days support. One-time payment.',
  },
  'pro-site': {
    image: '/images/pro-site.webp',
    name: 'Professional Website Plan',
    monthly: 12500,   // $125.00/mo
    onetime: 137500,  // $1,375.00 one-time
    monthlyDesc: '10-page custom CMS website, advanced SEO, analytics, and 90 days support. Billed monthly.',
    onetimeDesc: '10-page custom CMS website, advanced SEO, analytics, and 90 days support. One-time payment.',
  },
  'seo-addon': {
    image: '/images/seo-addon.webp',
    name: 'Local SEO Package',
    monthly: 17500,   // $175.00/mo
    onetime: 192500,  // $1,925.00 one-time
    monthlyDesc: 'Local SEO, Google Business Profile optimization, and monthly reporting. Billed monthly.',
    onetimeDesc: 'Local SEO setup, schema markup, and Google Business Profile optimization. One-time payment.',
  },
  'care-plan': {
    image: '/images/care-plan.webp',
    name: 'Website Care & Maintenance',
    monthly: 4900,    // $49.00/mo
    onetime: 53900,   // $539.00 one-time
    monthlyDesc: 'Backups, security monitoring, and monthly updates. Billed monthly.',
    onetimeDesc: 'Annual maintenance & security monitoring bundle. One-time payment.',
  },
};

// 2. Strict CORS — only allow your own frontend domains
const ALLOWED_ORIGINS = new Set([
  'https://example.com',
  'https://www.example.com',
]);

app.set('trust proxy', 1);

// 3. Simple in-memory IP rate limiter (adjust limit/window as needed)
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const RATE_LIMIT_MAX = 15; // e.g. 15 checkout refreshes per IP per hour
const rateBuckets = new Map();

function checkoutRateLimit(req, res, next) {
  const now = Date.now();
  const key = req.ip || req.socket?.remoteAddress || 'unknown';
  let bucket = rateBuckets.get(key);
  if (!bucket || now >= bucket.resetAt) {
    bucket = { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
  }
  bucket.count += 1;
  rateBuckets.set(key, bucket);

  if (rateBuckets.size > 500) {
    for (const [k, v] of rateBuckets.entries()) {
      if (now >= v.resetAt) rateBuckets.delete(k);
    }
  }

  if (bucket.count > RATE_LIMIT_MAX) {
    const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
    res.setHeader('Retry-After', String(retryAfter));
    return res.status(429).json({
      error: 'Too many checkout requests. Please wait a bit and try again.',
    });
  }
  next();
}

app.use((req, res, next) => {
  const origin = req.get('origin');
  res.setHeader('Vary', 'Origin');
  if (origin) {
    if (!ALLOWED_ORIGINS.has(origin)) {
      return res.status(403).json({ error: 'Origin not allowed.' });
    }
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.use(express.json({ limit: '4kb' }));

// 4. Build and create the Stripe Embedded Checkout session
async function createEmbeddedSession(items) {
  if (!STRIPE_SECRET_KEY) {
    throw Object.assign(new Error('STRIPE_SECRET_KEY is not configured.'), { status: 500 });
  }
  if (!Array.isArray(items) || items.length === 0 || items.length > 10) {
    throw Object.assign(new Error('Select between 1 and 10 items.'), { status: 400 });
  }

  const normalized = items.map((item) => {
    const planId = String(item.plan || '');
    const plan = CATALOG[planId];
    if (!plan) {
      throw Object.assign(new Error(`Unknown plan id: ${planId}`), { status: 400 });
    }
    const billing = item.billing === 'monthly' ? 'monthly' : item.billing === 'onetime' ? 'onetime' : null;
    if (!billing) {
      throw Object.assign(new Error('Invalid billing mode. Use monthly or onetime.'), { status: 400 });
    }
    return { planId, plan, billing };
  });

  const hasMonthly = normalized.some((entry) => entry.billing === 'monthly');
  const hasOneTime = normalized.some((entry) => entry.billing === 'onetime');

  const params = new URLSearchParams();
  // Stripe allows mixing recurring + one-time line_items in mode=subscription
  params.append('mode', hasMonthly ? 'subscription' : 'payment');
  if (!hasMonthly) {
    params.append('customer_creation', 'always');
  }
  params.append('ui_mode', 'embedded');
  params.append('return_url', `${PUBLIC_SITE_URL}/thank-you.html?session_id={CHECKOUT_SESSION_ID}`);

  // Optional: capture phone number, full name, and custom Pay button color
  params.append('phone_number_collection[enabled]', 'true');
  params.append('custom_fields[0][key]', 'full_name');
  params.append('custom_fields[0][label][type]', 'custom');
  params.append('custom_fields[0][label][custom]', 'Full name');
  params.append('custom_fields[0][type]', 'text');
  params.append('custom_fields[0][optional]', 'false');
  params.append('branding_settings[button_color]', '#1d4ed8');

  normalized.forEach(({ planId, plan, billing }, index) => {
    const isMonthly = billing === 'monthly';
    const prefix = `line_items[${index}]`;

    params.append(`${prefix}[price_data][currency]`, 'usd');
    params.append(`${prefix}[price_data][unit_amount]`, String(plan[billing]));
    params.append(
      `${prefix}[price_data][product_data][name]`,
      `${plan.name} (${isMonthly ? 'Monthly' : 'One-Time'})`
    );
    params.append(
      `${prefix}[price_data][product_data][description]`,
      isMonthly ? plan.monthlyDesc : plan.onetimeDesc
    );
    if (plan.image) {
      params.append(`${prefix}[price_data][product_data][images][0]`, encodeURI(`${PUBLIC_SITE_URL}${plan.image}`));
    }
    params.append(`${prefix}[quantity]`, '1');
    if (isMonthly) {
      params.append(`${prefix}[price_data][recurring][interval]`, 'month');
    }
    params.append(`metadata[item_${index}]`, `${planId}:${billing}`);
  });

  if (hasMonthly && hasOneTime) {
    params.append(
      'custom_text[submit][message]',
      'One-time items are charged today; monthly items renew automatically each month.'
    );
  } else if (hasMonthly) {
    params.append('custom_text[submit][message]', 'Recurring monthly subscription billed automatically via Stripe.');
  } else {
    params.append('custom_text[submit][message]', 'Single upfront payment — no recurring charges.');
  }

  const response = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${STRIPE_SECRET_KEY}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  });

  const data = await response.json();
  if (!response.ok) {
    throw Object.assign(new Error(data?.error?.message || 'Stripe error'), { status: 502 });
  }
  return data;
}

app.get('/', (_req, res) => {
  res.json({ ok: true, plans: Object.keys(CATALOG) });
});

app.post('/api/embedded-checkout', checkoutRateLimit, async (req, res) => {
  try {
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    const data = await createEmbeddedSession(items);
    if (!data.client_secret) {
      throw Object.assign(new Error('Stripe did not return a client_secret.'), { status: 502 });
    }
    return res.json({ clientSecret: data.client_secret });
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message || 'Checkout error' });
  }
});

app.listen(port, () => {
  console.log(`Stripe checkout API listening on port ${port}`);
});
```

---

## Step 2: Set Your Secret Key & Deploy the API

Never put `sk_live_...` in frontend code or commit it to Git. Set it as an environment variable/secret on your API host:

```bash
STRIPE_SECRET_KEY=sk_live_YOUR_SECRET_KEY
PUBLIC_SITE_URL=https://www.example.com
```

Verify your deployed API works:

```bash
curl -X POST "https://pay-api.example.com/api/embedded-checkout" \
  -H "Content-Type: application/json" \
  -d '{"items":[{"plan":"pro-site","billing":"onetime"},{"plan":"seo-addon","billing":"monthly"}]}'
```

It should return `{"clientSecret":"cs_live_..."}`.

---

## Step 3: Create the `/checkout/` Page on Your Website

Create `/checkout/index.html` (or `src/pages/checkout.astro` / React / Next.js page). Include `<meta name="robots" content="noindex, nofollow, noarchive">` in `<head>`.

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow, noarchive" />
  <title>Checkout — MyCompany</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 0; background: #f8fafc; color: #0f172a; }
    .checkout-wrap { max-width: 1120px; margin: 40px auto; padding: 0 20px; display: grid; grid-template-columns: 1fr; gap: 28px; }
    @media (min-width: 960px) { .checkout-wrap { grid-template-columns: 1fr 1.15fr; align-items: start; } }
    .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; margin-bottom: 20px; }
    .card h2 { margin: 0 0 12px; font-size: 1.1rem; }
    .spotlight { background: #eff6ff; border: 1px solid #bfdbfe; border-left: 4px solid #1d4ed8; border-radius: 8px; padding: 14px; margin-bottom: 16px; }
    .spotlight-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
    .spotlight-price { font-size: 1.35rem; font-weight: 800; color: #1d4ed8; white-space: nowrap; }
    .pills { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; background: #f1f5f9; padding: 4px; border-radius: 8px; margin-top: 8px; }
    .pill { border: none; background: transparent; padding: 8px; border-radius: 6px; font-weight: 600; cursor: pointer; }
    .pill.active { background: #1d4ed8; color: #fff; }
    .addons-list { display: flex; flex-direction: column; gap: 8px; }
    .addon-item { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px; border: 1px solid #e2e8f0; border-radius: 8px; background: #f8fafc; }
    .addon-item.selected { border-color: #1d4ed8; background: #eff6ff; }
    .addon-left { display: flex; align-items: center; gap: 10px; cursor: pointer; }
    .summary-lines { list-style: none; padding: 0; margin: 0 0 12px; border-bottom: 1px solid #e2e8f0; }
    .summary-lines li { display: flex; justify-content: space-between; padding: 6px 0; font-size: 0.92rem; }
    .summary-total { display: flex; justify-content: space-between; font-weight: 700; font-size: 1.05rem; }
    .status { text-align: center; padding: 16px; color: #475569; }
    .status.is-error { color: #b91c1c; background: #fef2f2; border-radius: 8px; }
  </style>
</head>
<body>
  <div class="checkout-wrap">
    <!-- Left Column: Plan + Optional Add-Ons + Summary -->
    <div>
      <div class="card">
        <h2>1. Selected Plan</h2>
        <div class="spotlight">
          <div class="spotlight-top">
            <div>
              <small id="spot-cat">Website Design</small>
              <div id="spot-name" style="font-weight:700;font-size:1.05rem;">Professional Website Plan</div>
            </div>
            <div id="spot-price" class="spotlight-price">$125/mo</div>
          </div>
        </div>
        <label>
          <span style="display:block;font-size:0.8rem;font-weight:700;margin-bottom:6px;">Change Plan</span>
          <select id="primary-plan" style="width:100%;padding:8px;border-radius:6px;border:1px solid #cbd5e1;"></select>
        </label>
        <div class="pills">
          <button type="button" id="bill-monthly" class="pill">Monthly</button>
          <button type="button" id="bill-onetime" class="pill">One-Time</button>
        </div>
      </div>

      <div class="card">
        <h2>2. Add Other Services (Optional)</h2>
        <div id="addons-list" class="addons-list"></div>
      </div>

      <div class="card">
        <h2>Order Summary</h2>
        <ul id="summary-lines" class="summary-lines"></ul>
        <div id="summary-totals"></div>
      </div>
    </div>

    <!-- Right Column: Embedded Stripe Checkout -->
    <div class="card">
      <div id="checkout-status" class="status">Loading secure Stripe checkout...</div>
      <div id="stripe-checkout"></div>
    </div>
  </div>

  <script src="https://js.stripe.com/v3/"></script>
  <script>
    (function () {
      const API_URL = 'https://pay-api.example.com/api/embedded-checkout';
      const PUBLISHABLE_KEY = 'pk_live_YOUR_PUBLISHABLE_KEY';

      const PLANS = [
        { id: 'starter-site', category: 'Website Design', name: 'Starter Website Plan', monthly: 75, onetime: 825 },
        { id: 'pro-site', category: 'Website Design', name: 'Professional Website Plan', monthly: 125, onetime: 1375 },
        { id: 'seo-addon', category: 'SEO', name: 'Local SEO Package', monthly: 175, onetime: 1925 },
        { id: 'care-plan', category: 'Maintenance', name: 'Website Care & Maintenance', monthly: 49, onetime: 539 },
      ];

      const params = new URLSearchParams(window.location.search);
      const initialPlan = PLANS.some((p) => p.id === params.get('plan')) ? params.get('plan') : 'pro-site';
      const initialBilling = params.get('billing') === 'onetime' ? 'onetime' : 'monthly';

      const state = {
        primaryPlan: initialPlan,
        primaryBilling: initialBilling,
        addons: new Map(),
      };

      const primarySelect = document.getElementById('primary-plan');
      const billMonthlyBtn = document.getElementById('bill-monthly');
      const billOnetimeBtn = document.getElementById('bill-onetime');
      const addonsList = document.getElementById('addons-list');
      const summaryLines = document.getElementById('summary-lines');
      const summaryTotals = document.getElementById('summary-totals');
      const statusEl = document.getElementById('checkout-status');

      const stripe = window.Stripe ? window.Stripe(PUBLISHABLE_KEY) : null;
      let embeddedCheckout = null;
      let mountSeq = 0;

      PLANS.forEach((p) => {
        const opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = `${p.name} ($${p.monthly}/mo or $${p.onetime.toLocaleString()})`;
        if (p.id === state.primaryPlan) opt.selected = true;
        primarySelect.appendChild(opt);
      });

      function updateHeader() {
        const plan = PLANS.find((p) => p.id === state.primaryPlan);
        const isMonthly = state.primaryBilling === 'monthly';
        billMonthlyBtn.classList.toggle('active', isMonthly);
        billOnetimeBtn.classList.toggle('active', !isMonthly);
        if (plan) {
          document.getElementById('spot-cat').textContent = plan.category;
          document.getElementById('spot-name').textContent = plan.name;
          document.getElementById('spot-price').textContent = isMonthly
            ? `$${plan.monthly.toLocaleString()}/mo`
            : `$${plan.onetime.toLocaleString()} one-time`;
        }
      }

      function renderAddons() {
        addonsList.innerHTML = '';
        PLANS.filter((p) => p.id !== state.primaryPlan).forEach((p) => {
          const isSelected = state.addons.has(p.id);
          const billing = state.addons.get(p.id) || state.primaryBilling;

          const row = document.createElement('div');
          row.className = 'addon-item' + (isSelected ? ' selected' : '');

          const left = document.createElement('label');
          left.className = 'addon-left';
          const cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.checked = isSelected;

          const select = document.createElement('select');
          select.innerHTML = `
            <option value="monthly" ${billing === 'monthly' ? 'selected' : ''}>$${p.monthly}/mo</option>
            <option value="onetime" ${billing === 'onetime' ? 'selected' : ''}>$${p.onetime.toLocaleString()} one-time</option>
          `;

          cb.addEventListener('change', () => {
            if (cb.checked) state.addons.set(p.id, select.value);
            else state.addons.delete(p.id);
            renderAddons();
            refreshCheckout();
          });

          select.addEventListener('change', () => {
            state.addons.set(p.id, select.value);
            renderAddons();
            refreshCheckout();
          });

          left.appendChild(cb);
          left.insertAdjacentHTML('beforeend', `<span><strong>${p.name}</strong><br><small>${p.category}</small></span>`);
          row.appendChild(left);
          row.appendChild(select);
          addonsList.appendChild(row);
        });
      }

      function getSelectedItems() {
        const items = [{ plan: state.primaryPlan, billing: state.primaryBilling }];
        state.addons.forEach((billing, planId) => {
          if (planId !== state.primaryPlan) items.push({ plan: planId, billing });
        });
        return items;
      }

      function renderSummary() {
        const items = getSelectedItems();
        let dueToday = 0;
        let monthlyTotal = 0;
        summaryLines.innerHTML = '';

        items.forEach((item) => {
          const plan = PLANS.find((p) => p.id === item.plan);
          if (!plan) return;
          const amount = item.billing === 'monthly' ? plan.monthly : plan.onetime;
          dueToday += amount;
          if (item.billing === 'monthly') monthlyTotal += amount;

          const li = document.createElement('li');
          li.innerHTML = `<span>${plan.name} (${item.billing})</span><strong>$${amount.toLocaleString()}${item.billing === 'monthly' ? '/mo' : ''}</strong>`;
          summaryLines.appendChild(li);
        });

        summaryTotals.innerHTML = `
          <div class="summary-total"><span>Due Today</span><span>$${dueToday.toLocaleString()}</span></div>
          ${monthlyTotal > 0 ? `<div style="display:flex;justify-content:space-between;color:#475569;font-size:0.88rem;margin-top:4px;"><span>Recurring Monthly</span><span>$${monthlyTotal.toLocaleString()}/mo</span></div>` : ''}
        `;
      }

      async function refreshCheckout() {
        updateHeader();
        renderSummary();
        if (!stripe) {
          statusEl.textContent = 'Stripe failed to load.';
          statusEl.classList.add('is-error');
          return;
        }

        const seq = ++mountSeq;
        statusEl.style.display = 'block';
        statusEl.classList.remove('is-error');
        statusEl.textContent = 'Updating Stripe checkout...';

        if (embeddedCheckout) {
          embeddedCheckout.destroy();
          embeddedCheckout = null;
        }

        try {
          const res = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ items: getSelectedItems() }),
          });
          const data = await res.json();
          if (seq !== mountSeq) return;
          if (!res.ok || !data.clientSecret) throw new Error(data.error || 'Could not start checkout.');

          embeddedCheckout = await stripe.initEmbeddedCheckout({
            fetchClientSecret: async () => data.clientSecret,
          });
          if (seq !== mountSeq) {
            embeddedCheckout.destroy();
            embeddedCheckout = null;
            return;
          }
          statusEl.style.display = 'none';
          embeddedCheckout.mount('#stripe-checkout');
        } catch (err) {
          if (seq !== mountSeq) return;
          statusEl.textContent = err.message || 'Unable to load Stripe checkout.';
          statusEl.classList.add('is-error');
        }
      }

      primarySelect.addEventListener('change', () => {
        state.primaryPlan = primarySelect.value;
        state.addons.delete(state.primaryPlan);
        renderAddons();
        refreshCheckout();
      });
      billMonthlyBtn.addEventListener('click', () => { state.primaryBilling = 'monthly'; refreshCheckout(); });
      billOnetimeBtn.addEventListener('click', () => { state.primaryBilling = 'onetime'; refreshCheckout(); });

      renderAddons();
      refreshCheckout();
    })();
  </script>
</body>
</html>
```

---

## Step 4: Link Your Pricing Pages

Point your pricing page CTA buttons to `/checkout/` with query parameters:

```html
<a href="/checkout/?plan=pro-site&billing=monthly">Choose Monthly ($125/mo)</a>
<a href="/checkout/?plan=pro-site&billing=onetime">Pay One-Time ($1,375)</a>
```

---

## Step 5: Enable Apple Pay & Block Search Crawlers

1. **Enable Apple Pay / Wallets (Free):**
   - In Stripe Dashboard, go to **Settings → Payments → Payment method domains** (do **not** use the paid $10/month "Custom Domains" add-on — that's only for Stripe-hosted pages).
   - Add `www.example.com` and verify it.
2. **Exclude `/checkout/` from Search Crawlers:**
   - Add `Disallow: /checkout/` to your `robots.txt`:
     ```txt
     User-agent: *
     Allow: /
     Disallow: /checkout/
     Disallow: /thank-you/
     ```
   - Exclude `/checkout/` from your `sitemap.xml`.

---

## Security Checklist

- Never expose `sk_live_...` in client-side JS or commit it to Git.
- Always compute prices on the server (`CATALOG`) — never trust prices sent from the browser.
- Keep `ALLOWED_ORIGINS` locked to your exact production domains.
- Adjust `RATE_LIMIT_MAX` based on how often users toggle add-ons (if you use a very low limit like `3/hour`, consider adding an **"Update Checkout"** button so users pick all add-ons first before calling the API).


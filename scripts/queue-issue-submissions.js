/**
 * Issue Submission Monitor:
 * Inspects open GitHub issues on E6WeB/htmlstatic (single ISSUE_NUMBER on issues.opened,
 * or all open submission issues on schedule/workflow_dispatch).
 * - Skips issues already in README.md or already in the Google Sheet Queue tab
 * - Verifies the submitted URL responds (< 400)
 * - Appends live submissions to Queue with Status = "pending"
 * - Replies on the GitHub issue notifying the author
 */

const path = require('path');
const { loadCatalog } = require('../src/data/parse-readme');
const { getAccessToken, getValues, appendValues, ensureSheet } = require('./gsheets-client');

const ROOT_DIR = path.resolve(__dirname, '..');
const REPO = process.env.GITHUB_REPOSITORY || 'E6WeB/htmlstatic';

function extractSection(body, names) {
  const text = String(body || '').replace(/\r\n/g, '\n');
  for (const n of names) {
    const re = new RegExp(`###\\s+${n}\\s*\\n+([\\s\\S]*?)(?=\\n+###\\s+|$)`, 'i');
    const m = text.match(re);
    if (m && m[1].trim() && !/^_?No response_?$/i.test(m[1].trim())) {
      return m[1].trim();
    }
  }
  return '';
}

function slugify(str) {
  return String(str).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function normalizeUrl(u) {
  return String(u || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/+$/, '');
}

function resolveCategory(raw, categories) {
  const catByTitle = new Map(categories.map((c) => [c.title.toLowerCase(), c]));
  const c = String(raw || '').trim().toLowerCase();
  if (catByTitle.has(c)) return catByTitle.get(c);
  if (c.includes('developer tools') || c.includes('development')) return catByTitle.get('development tools');
  if (c.includes('color')) return catByTitle.get('colors & accessibility');
  if (c.includes('contact')) return catByTitle.get('contact forms');
  if (c.includes('css')) return catByTitle.get('css & ui component libraries');
  if (c.includes('image')) return catByTitle.get('images & optimization');
  if (c.includes('interactive')) return catByTitle.get('interactive scripts & animation');
  if (c.includes('typography') || c.includes('font')) return catByTitle.get('typography & web fonts');
  if (c.includes('content') || c.includes('cms')) return catByTitle.get('content management');
  if (c.includes('static site')) return catByTitle.get('static site generators');
  if (c.includes('security')) return catByTitle.get('security & spam protection');
  return catByTitle.get('development tools');
}

async function fetchSiteCheck(url) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'User-Agent': 'StaticStack-Bot/1.0' },
    });
    clearTimeout(timer);
    if (res.status < 200 || res.status >= 400) return { alive: false, text: '' };
    const html = await res.text();
    const title = (html.match(/<title[^>]*>([^<]+)<\/title>/i) || [])[1] || '';
    const desc =
      (html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
        html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i) ||
        [])[1] || '';
    return { alive: true, text: `${title} ${desc}`.replace(/\s+/g, ' ').trim() };
  } catch {
    return { alive: false, text: '' };
  }
}

const SCOPE_KEYWORDS = /\b(static|html|css|javascript|typescript|jamstack|ssg|astro|hugo|jekyll|eleventy|11ty|next\.?js|nuxt|web|website|frontend|ui|component|tailwind|svg|icon|favicon|font|typography|image|webp|compress|seo|sitemap|analytics|form|cms|headless|markdown|mdx|hosting|deploy|cdn|dns|ssl|api|dev|developer|code|cli|accessibility|contrast|search|auth|payment|ecommerce|newsletter|email|chat|map|video|monitor|security|captcha|template|builder|preview|har|clamp|color)\b/i;
const OFF_TOPIC_KEYWORDS = /\b(casino|gambling|betting|crypto\s*trading|forex|porn|adult|dating\s*app|weight\s*loss|steroids|development\s*agency|web\s*agency|shopify\s*agency|get\s*a\s*quote|free\s*audit|fiverr|upwork|hire\s*us|book\s*a\s*call)\b/i;

function isWithinScope(rawName, body, siteText, rawCategory, categories) {
  const combined = `${rawName} ${body} ${siteText}`;
  if (OFF_TOPIC_KEYWORDS.test(combined)) return false;
  const catMatches = categories.some((c) => c.title.toLowerCase() === String(rawCategory || '').trim().toLowerCase());
  return SCOPE_KEYWORDS.test(combined) || (catMatches && String(body || '').trim().length > 20);
}

async function githubApi(method, endpoint, body = null) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'StaticStack-Issue-Monitor',
    'Content-Type': 'application/json',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  const res = await fetch(`https://api.github.com${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`GitHub API ${method} ${endpoint} failed (${res.status}): ${await res.text()}`);
  return res.json();
}

async function hasBotComment(issueNumber) {
  const comments = await githubApi('GET', `/repos/${REPO}/issues/${issueNumber}/comments?per_page=100`);
  return comments.some((c) => /placed in our queue|added to StaticStack|wasn't reachable|already listed in StaticStack|valid `https:\/\/` website URL|fit our catalog scope/i.test(c.body || ''));
}

async function main() {
  const { categories, allTools } = loadCatalog(ROOT_DIR);
  const existingSlugs = new Set(allTools.map((t) => t.slug.toLowerCase()));
  const existingNames = new Set(allTools.map((t) => t.name.toLowerCase()));
  const existingUrls = new Set(allTools.map((t) => normalizeUrl(t.websiteUrl)));

  const token = await getAccessToken();
  await ensureSheet(
    'Queue',
    ['Official URL', 'Tool Title', 'Tool Category', 'Category Slug', 'Slug', 'Status', 'Queued Date'],
    token
  );
  const queueRows = await getValues('Queue!A5:G1000', token);
  for (const row of queueRows) {
    if (row[0]) existingUrls.add(normalizeUrl(row[0]));
    if (row[1]) existingNames.add(String(row[1]).toLowerCase());
    if (row[4]) existingSlugs.add(String(row[4]).toLowerCase());
  }

  let issuesToCheck = [];
  if (process.env.ISSUE_NUMBER) {
    issuesToCheck.push(await githubApi('GET', `/repos/${REPO}/issues/${process.env.ISSUE_NUMBER}`));
  } else {
    const allOpen = await githubApi('GET', `/repos/${REPO}/issues?state=open&per_page=50`);
    issuesToCheck = allOpen.filter((iss) => !iss.pull_request);
  }

  const today = new Date().toISOString().slice(0, 10);
  const toAppend = [];

  for (const iss of issuesToCheck) {
    if (iss.pull_request) continue;
    const rawName =
      extractSection(iss.body, ['Tool or Site Name', 'Tool Name']) ||
      String(iss.title || '').replace(/^(\[Submission\]:|Add tool:)\s*/i, '').trim();
    const urlMatch = String(iss.body || '').match(/https?:\/\/[^\s\)\]>"]+/);
    const url = (extractSection(iss.body, ['Official Website URL']) || (urlMatch ? urlMatch[0] : ''))
      .trim()
      .replace(/[.,;]+$/, '');

    if (!rawName || /^demo$/i.test(rawName)) continue;
    if (await hasBotComment(iss.number)) continue;

    if (!url) {
      await githubApi('POST', `/repos/${REPO}/issues/${iss.number}/comments`, {
        body: `Thanks for submitting **${rawName}**! We couldn't find a valid \`https://\` website URL in your issue. Please update the issue with the official URL so we can check and queue it.\n\nIf you feel you have not broken any submission rules, please reach out via our contact form: https://www.staticstack.app/contact\n\n— Static-Bot`,
      });
      console.log(`Notified #${iss.number} (${rawName}) that URL was missing.`);
      continue;
    }

    const slug = slugify(rawName);
    const normUrl = normalizeUrl(url);
    if (!slug || existingSlugs.has(slug) || existingNames.has(rawName.toLowerCase()) || existingUrls.has(normUrl)) {
      await githubApi('POST', `/repos/${REPO}/issues/${iss.number}/comments`, {
        body: `Thanks for submitting **${rawName}**! This tool is already listed in StaticStack or already in our publishing queue.\n\nIf you feel you have not broken any submission rules, please reach out via our contact form: https://www.staticstack.app/contact\n\n— Static-Bot`,
      });
      console.log(`Notified #${iss.number} (${rawName}) that it is already listed/queued.`);
      continue;
    }

    const siteCheck = await fetchSiteCheck(url);
    if (!siteCheck.alive) {
      await githubApi('POST', `/repos/${REPO}/issues/${iss.number}/comments`, {
        body: `Thanks for submitting **${rawName}**! We tried checking \`${url}\`, but the URL wasn't reachable. Please reply with an updated link if it moves or comes back online.\n\nIf you feel you have not broken any submission rules, please reach out via our contact form: https://www.staticstack.app/contact\n\n— Static-Bot`,
      });
      console.log(`Notified #${iss.number} (${rawName}) that URL was unreachable.`);
      continue;
    }

    const rawCategory = extractSection(iss.body, ['Category']);
    if (!isWithinScope(rawName, iss.body, siteCheck.text, rawCategory, categories)) {
      await githubApi('POST', `/repos/${REPO}/issues/${iss.number}/comments`, {
        body: `Thanks for submitting **${rawName}**! StaticStack focuses specifically on tools, APIs, and resources for building, designing, hosting, and maintaining static websites (HTML/CSS/JS/Jamstack). Based on the description and site, this doesn't appear to fit our catalog scope, so it wasn't added to the queue.\n\nIf you feel you have not broken any submission rules, please reach out via our contact form: https://www.staticstack.app/contact\n\n— Static-Bot`,
      });
      console.log(`Notified #${iss.number} (${rawName}) that submission is outside StaticStack scope.`);
      continue;
    }

    const cat = resolveCategory(rawCategory, categories);
    existingSlugs.add(slug);
    existingNames.add(rawName.toLowerCase());
    existingUrls.add(normUrl);

    toAppend.push([url, rawName, cat.title, cat.slug, slug, 'pending', today]);

    await githubApi('POST', `/repos/${REPO}/issues/${iss.number}/comments`, {
      body: `Thanks for submitting **${rawName}**! Your tool has been placed in our queue and will be added to StaticStack soon.\n\n— Static Stack`,
    });
    await githubApi('PATCH', `/repos/${REPO}/issues/${iss.number}`, {
      state: 'closed',
      state_reason: 'completed',
    });
    console.log(`Queued and closed #${iss.number} (${rawName}) -> ${cat.title}`);
  }

  if (toAppend.length > 0) {
    await appendValues('Queue!A4', toAppend, token);
    console.log(`Appended ${toAppend.length} issue submission(s) to Queue.`);
  } else {
    console.log('No new issue submissions to queue.');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

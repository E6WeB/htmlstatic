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

async function checkUrlAlive(url) {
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
    return res.status >= 200 && res.status < 400;
  } catch {
    return false;
  }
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
  return comments.some((c) => /placed in our queue|added to StaticStack|wasn't reachable/i.test(c.body || ''));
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
  const queueRows = await getValues('Queue!A2:G1000', token);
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

    if (!url || !rawName || /^demo$/i.test(rawName)) continue;

    const slug = slugify(rawName);
    const normUrl = normalizeUrl(url);
    if (!slug || existingSlugs.has(slug) || existingNames.has(rawName.toLowerCase()) || existingUrls.has(normUrl)) {
      continue;
    }

    if (await hasBotComment(iss.number)) continue;

    const alive = await checkUrlAlive(url);
    if (!alive) {
      await githubApi('POST', `/repos/${REPO}/issues/${iss.number}/comments`, {
        body: `Thanks for submitting **${rawName}**! We tried checking \`${url}\`, but the URL wasn't reachable. Please reply with an updated link if it moves or comes back online.\n\n— Static Stack`,
      });
      console.log(`Notified #${iss.number} (${rawName}) that URL was unreachable.`);
      continue;
    }

    const cat = resolveCategory(extractSection(iss.body, ['Category']), categories);
    existingSlugs.add(slug);
    existingNames.add(rawName.toLowerCase());
    existingUrls.add(normUrl);

    toAppend.push([url, rawName, cat.title, cat.slug, slug, 'pending', today]);

    await githubApi('POST', `/repos/${REPO}/issues/${iss.number}/comments`, {
      body: `Thanks for submitting **${rawName}**! Your tool has been placed in our queue and will be added to StaticStack soon.\n\n— Static Stack`,
    });
    console.log(`Queued #${iss.number} (${rawName}) -> ${cat.title}`);
  }

  if (toAppend.length > 0) {
    await appendValues('Queue!A1', toAppend, token);
    console.log(`Appended ${toAppend.length} issue submission(s) to Queue.`);
  } else {
    console.log('No new issue submissions to queue.');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

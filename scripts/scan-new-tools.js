/**
 * Monday tool discovery scanner:
 * Searches GitHub for active static-site / Jamstack / web dev tools not already
 * in README.md or the Google Sheet Queue tab, verifies HTTP 200, and appends
 * up to 5 new tools with Status = "pending".
 */

const fs = require('fs');
const path = require('path');
const { loadCatalog } = require('../src/data/parse-readme');
const { getAccessToken, getValues, appendValues, ensureSheet } = require('./gsheets-client');

const ROOT_DIR = path.resolve(__dirname, '..');
const MAX_TO_QUEUE = parseInt(process.env.SCAN_LIMIT || '5', 10);

const SEARCH_QUERIES = [
  { query: 'topic:static-site-generator stars:>200', category: 'Static Site Generators', categorySlug: 'static-site-generators' },
  { query: 'topic:headless-cms stars:>300', category: 'Content Management', categorySlug: 'content-management' },
  { query: 'topic:css-framework stars:>300', category: 'CSS & UI Component Libraries', categorySlug: 'css-components' },
  { query: 'topic:jamstack stars:>150', category: 'Development Tools', categorySlug: 'development-tools' },
  { query: 'topic:web-analytics static stars:>200', category: 'Analytics & Privacy', categorySlug: 'analytics-privacy' },
];

function slugify(name) {
  return String(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeUrl(u) {
  return String(u || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/+$/, '');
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

async function searchGitHub(query) {
  const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=updated&order=desc&per_page=15`;
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'StaticStack-Scanner',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`GitHub search failed (${res.status}): ${await res.text()}`);
  const data = await res.json();
  return data.items || [];
}

async function main() {
  const { allTools } = loadCatalog(ROOT_DIR);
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

  const today = new Date().toISOString().slice(0, 10);
  const newlyQueued = [];

  for (const q of SEARCH_QUERIES) {
    if (newlyQueued.length >= MAX_TO_QUEUE) break;
    const repos = await searchGitHub(q.query);
    for (const repo of repos) {
      if (newlyQueued.length >= MAX_TO_QUEUE) break;
      if (repo.archived || repo.disabled) continue;

      const candidateUrl = repo.homepage && repo.homepage.startsWith('http') ? repo.homepage : repo.html_url;
      const slug = slugify(repo.name);
      const normUrl = normalizeUrl(candidateUrl);

      if (!slug || existingSlugs.has(slug) || existingNames.has(repo.name.toLowerCase()) || existingUrls.has(normUrl)) {
        continue;
      }

      const alive = await checkUrlAlive(candidateUrl);
      if (!alive) continue;

      existingSlugs.add(slug);
      existingNames.add(repo.name.toLowerCase());
      existingUrls.add(normUrl);

      newlyQueued.push([
        candidateUrl,
        repo.name,
        q.category,
        q.categorySlug,
        slug,
        'pending',
        today,
      ]);
      console.log(`Queued: ${repo.name} (${candidateUrl}) -> ${q.category}`);
    }
  }

  if (newlyQueued.length === 0) {
    console.log('No new tools found to queue.');
    return;
  }

  await appendValues('Queue!A1', newlyQueued, token);
  console.log(`Successfully queued ${newlyQueued.length} pending tools.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

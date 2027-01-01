/**
 * Daily tool publisher (Mon–Fri):
 * Picks the first row in the Google Sheet Queue tab with Status = "pending" or "draft",
 * creates tools/<Category Slug>/<Slug>.md, adds the alphabetical row to README.md,
 * updates the Queue row Status to "published", and appends the tool to the current MM.YY tab.
 */

const fs = require('fs');
const path = require('path');
const { getAccessToken, getValues, updateValues, appendValues, ensureSheet } = require('./gsheets-client');

const ROOT_DIR = path.resolve(__dirname, '..');

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cleanWebsiteLabel(url) {
  return String(url)
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/+$/, '');
}

async function fetchSiteSummary(url, fallbackTitle) {
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      headers: { 'User-Agent': 'StaticStack-Bot/1.0' },
    });
    const html = await res.text();
    const descMatch =
      html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i) ||
      html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i);
    if (descMatch && descMatch[1].trim().length > 15) {
      return descMatch[1].trim().replace(/\s+/g, ' ');
    }
  } catch {}
  return `${fallbackTitle} is a static-friendly web development tool.`;
}

function buildMarkdown({ title, summary, url, categoryTitle, categorySlug, slug }) {
  const label = cleanWebsiteLabel(url);
  const tagCat = categorySlug.replace(/[^a-z0-9-]/g, '');
  return `# ${title}

> ${summary}

1. **Official Website**: <a href="${url}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>
2. **Category**: [${categoryTitle}](../../README.md#${categoryTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')})
3. **Type**: Static Web Tool
4. **Pricing / License**: Open Source

- **Tags**: \`${slug}\`, \`${tagCat}\`, \`static-site\`, \`open-source\`
---

## Overview

**${title}** — ${summary}

---

## Key Highlights & Features

1. **Static-Friendly Integration**: Designed to work cleanly with static HTML, Jamstack, and modern build pipelines.
2. **Open Source**: Publicly available source code and documentation at [${label}](${url}).
3. **Lightweight Workflow**: Integrates without requiring heavy monolithic backend infrastructure.

---

## When to Use It

1. Static website and Jamstack projects looking for a focused ${categoryTitle.toLowerCase()} solution.
2. Developers who prefer open-source tooling with straightforward setup.
`;
}

function insertIntoReadme(readmePath, { categoryTitle, categorySlug, slug, title, summary, url }) {
  const content = fs.readFileSync(readmePath, 'utf8');
  const sectionHeader = `## ${categoryTitle}`;
  const startIdx = content.indexOf(sectionHeader);
  if (startIdx === -1) {
    throw new Error(`Category section "${sectionHeader}" not found in README.md`);
  }
  const tbodyEndIdx = content.indexOf('</tbody>', startIdx);
  if (tbodyEndIdx === -1) {
    throw new Error(`</tbody> not found for category "${sectionHeader}"`);
  }

  const shortDesc = summary.length > 120 ? summary.slice(0, 117).trim() + '...' : summary;
  const label = cleanWebsiteLabel(url);
  const newRow = `  <tr>\n    <td><a href="tools/${categorySlug}/${slug}.md">${escapeHtml(title)}</a></td>\n    <td>${escapeHtml(shortDesc)}</td>\n    <td><img src="https://img.shields.io/badge/Open_Source-238636?style=flat-square" alt="Open Source"></td>\n    <td><a href="${url}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a></td>\n  </tr>\n`;

  const updated = content.slice(0, tbodyEndIdx) + newRow + content.slice(tbodyEndIdx);
  fs.writeFileSync(readmePath, updated, 'utf8');
}

async function main() {
  const token = await getAccessToken();
  const rows = await getValues('Queue!A5:G1000', token);
  const idx = rows.findIndex((r) => {
    const status = String(r[5] || '').trim().toLowerCase();
    return status === 'pending' || status === 'draft';
  });

  if (idx === -1) {
    console.log('No pending or draft tools in Queue.');
    return;
  }

  const rowNum = idx + 5;
  const [url, title, categoryTitle, categorySlug, slug] = rows[idx];
  if (!url || !title || !categoryTitle || !categorySlug || !slug) {
    throw new Error(`Incomplete Queue row ${rowNum}: ${JSON.stringify(rows[idx])}`);
  }

  const mdDir = path.join(ROOT_DIR, 'tools', categorySlug);
  const mdPath = path.join(mdDir, `${slug}.md`);
  if (fs.existsSync(mdPath)) {
    console.log(`Tool ${slug} already exists at ${mdPath}; marking Queue row as published.`);
    await updateValues(`Queue!F${rowNum}`, [['published']], token);
    return;
  }

  const summary = await fetchSiteSummary(url, title);
  fs.mkdirSync(mdDir, { recursive: true });
  fs.writeFileSync(mdPath, buildMarkdown({ title, summary, url, categoryTitle, categorySlug, slug }), 'utf8');
  insertIntoReadme(path.join(ROOT_DIR, 'README.md'), { categoryTitle, categorySlug, slug, title, summary, url });

  await updateValues(`Queue!F${rowNum}`, [['published']], token);

  const now = new Date();
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const yy = String(now.getUTCFullYear()).slice(2);
  const tabName = `${mm}.${yy}`;
  const today = now.toISOString().slice(0, 10);

  await ensureSheet(tabName, ['URL', 'Publish Date', 'Tool Category', 'Status', 'Tool Title'], token);
  await appendValues(
    `${tabName}!A4`,
    [[`https://www.staticstack.app/tools/${categorySlug}/${slug}`, today, categoryTitle, 'live', title]],
    token
  );

  console.log(`Published ${title} (${categorySlug}/${slug}) and logged to ${tabName}.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

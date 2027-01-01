/**
 * Generate a printable PDF volume of StaticStack tools with a Cover / Home page,
 * clickable Table of Contents (TOC), and formatted tool guides using Chrome headless.
 *
 * Usage:
 *   node scripts/build_volume_pdf.js [--volume=1] [--limit=100] [--out=StaticStack-Volume-1.pdf]
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { marked } = require('marked');
const { loadCatalog } = require('../src/data/parse-readme');
const { BASE_CSS } = require('../src/styles/base-css');
const { escapeHtml } = require('../src/data/icons');

const ROOT_DIR = path.resolve(__dirname, '..');

function parseArgs() {
  const args = { volume: 1, limit: 100, out: '' };
  for (const a of process.argv.slice(2)) {
    if (a.startsWith('--volume=')) args.volume = Math.max(1, parseInt(a.split('=')[1], 10) || 1);
    else if (a.startsWith('--limit=')) args.limit = Math.max(1, parseInt(a.split('=')[1], 10) || 100);
    else if (a.startsWith('--out=')) args.out = a.slice(6);
  }
  if (!args.out) {
    args.out = path.join(ROOT_DIR, `StaticStack-Volume-${args.volume}.pdf`);
  } else if (!path.isAbsolute(args.out)) {
    args.out = path.join(ROOT_DIR, args.out);
  }
  return args;
}

function detectChrome() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    path.join(process.env.LOCALAPPDATA || '', 'Google\\Chrome\\Application\\chrome.exe'),
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ];
  for (const c of candidates) {
    if (c && fs.existsSync(c)) return c;
  }
  throw new Error('Google Chrome / Chromium executable not found.');
}

function toFileUrl(absPath) {
  const normalized = absPath.replace(/\\/g, '/');
  return normalized.startsWith('/') ? `file://${normalized}` : `file:///${normalized}`;
}

function stripLeadingFrontBlock(rawMd) {
  if (!rawMd) return '';
  // Remove leading H1, blockquote tagline, numbered metadata list, tags line, and first ---
  const hrIdx = rawMd.indexOf('\n---');
  if (hrIdx !== -1 && hrIdx < 900) {
    return rawMd.slice(hrIdx + 4).trim();
  }
  return rawMd.replace(/^#\s+[^\n]+\n+/, '').trim();
}

function buildHtml(tools, volume, limit) {
  const startNum = (volume - 1) * limit + 1;
  const endNum = startNum + tools.length - 1;
  const categories = new Map();
  tools.forEach((t, idx) => {
    if (!categories.has(t.categoryTitle)) categories.set(t.categoryTitle, []);
    categories.get(t.categoryTitle).push({ ...t, num: startNum + idx });
  });

  const logoUrl = toFileUrl(path.join(ROOT_DIR, 'asset', 'img', 'logo.png'));
  const heroImgUrl = toFileUrl(path.join(ROOT_DIR, 'asset', 'img', 'og-home.webp'));
  const today = new Date().toISOString().slice(0, 10);

  const tocHtml = Array.from(categories.entries())
    .map(([catTitle, items]) => {
      const rows = items
        .map(
          (t) => `
          <a class="toc-row" href="#tool-${escapeHtml(t.slug)}">
            <span class="toc-num">${String(t.num).padStart(2, '0')}</span>
            <span class="toc-title">${escapeHtml(t.name)}</span>
            <span class="toc-badge">${escapeHtml(t.primaryBadge)}</span>
            <span class="toc-url">${escapeHtml(t.websiteLabel)}</span>
          </a>`
        )
        .join('');
      return `
        <div class="toc-group">
          <h3 class="toc-cat">${escapeHtml(catTitle)} <span class="toc-count">(${items.length})</span></h3>
          ${rows}
        </div>`;
    })
    .join('');

  const toolsHtml = tools
    .map((t, idx) => {
      const num = startNum + idx;
      const coverPath = path.join(ROOT_DIR, 'tools', t.categorySlug, `${t.slug}-cover.webp`);
      const hasCover = fs.existsSync(coverPath);
      const bodyMd = stripLeadingFrontBlock(t.rawMd);
      const bodyHtml = marked.parse(bodyMd || t.overview || t.description || '');
      const badgesHtml = (t.badges || ['Free'])
        .map((b) => `<span class="vol-badge">${escapeHtml(b)}</span>`)
        .join('');

      return `
      <article class="vol-tool-page" id="tool-${escapeHtml(t.slug)}">
        <div class="vol-print-bar">
          <div class="vol-print-brand">
            <img src="${logoUrl}" alt="StaticStack" class="vol-mini-logo">
            <span>StaticStack · Volume #${volume}</span>
          </div>
          <div class="vol-print-right">
            <span class="vol-print-meta">${escapeHtml(t.categoryTitle)} · #${num} of ${endNum}</span>
            <a href="#home" class="vol-back-link">↑ Cover (p.1)</a>
            <a href="#toc" class="vol-back-link">TOC</a>
          </div>
        </div>

        <header class="vol-tool-header">
          <div class="vol-tool-badges">
            <span class="vol-cat-pill">${escapeHtml(t.categoryTitle)}</span>
            ${badgesHtml}
          </div>
          <h2 class="vol-tool-title">${num}. ${escapeHtml(t.name)}</h2>
          <p class="vol-tool-tagline">${escapeHtml(t.tagline || t.description)}</p>
          <div class="vol-tool-link">
            <strong>Official Website:</strong>
            <a href="${escapeHtml(t.websiteUrl)}">${escapeHtml(t.websiteUrl)}</a>
          </div>
        </header>

        ${
          hasCover
            ? `<div class="vol-cover-wrap"><img src="${toFileUrl(coverPath)}" alt="${escapeHtml(t.name)} screenshot" class="vol-cover-img"></div>`
            : ''
        }

        <div class="vol-tool-body markdown-body">
          ${bodyHtml}
        </div>
      </article>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>StaticStack — Volume #${volume} (Tools ${startNum}–${endNum})</title>
  <style>
    ${BASE_CSS}

    @page {
      size: letter portrait;
      margin: 15mm 16mm;
    }

    body {
      background: #ffffff !important;
      color: #0f172a;
      font-family: var(--font-sans);
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    /* Cover / Home Page */
    .vol-home {
      break-after: page;
      page-break-after: always;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 242mm;
      padding: 4mm 0;
    }

    .vol-hero-card {
      background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 55%, #2563eb 100%);
      color: #ffffff;
      border-radius: 18px;
      padding: 28px 30px;
      box-shadow: 0 12px 30px rgba(15, 23, 42, 0.14);
    }

    .vol-brand-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 18px;
    }

    .vol-brand-left {
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 20px;
      font-weight: 800;
      letter-spacing: -0.02em;
    }

    .vol-logo {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: #ffffff;
      padding: 4px;
    }

    .vol-edition-pill {
      background: rgba(255, 255, 255, 0.16);
      border: 1px solid rgba(255, 255, 255, 0.28);
      padding: 5px 12px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }

    .vol-hero-title {
      font-size: 36px;
      line-height: 1.12;
      font-weight: 850;
      letter-spacing: -0.03em;
      margin: 0 0 12px;
      color: #ffffff;
    }

    .vol-hero-sub {
      font-size: 15px;
      line-height: 1.6;
      color: #dbeafe;
      margin: 0;
      max-width: 92%;
    }

    .vol-showcase {
      margin: 18px 0;
      border: 1px solid #cbd5e1;
      border-radius: 14px;
      overflow: hidden;
      background: #f8fafc;
    }

    .vol-showcase img {
      width: 100%;
      height: auto;
      display: block;
    }

    .vol-stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      margin: 16px 0;
    }

    .vol-stat-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 12px 14px;
      text-align: center;
    }

    .vol-stat-num {
      font-size: 22px;
      font-weight: 800;
      color: #2563eb;
      line-height: 1.2;
    }

    .vol-stat-label {
      font-size: 11px;
      font-weight: 600;
      color: #475569;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      margin-top: 3px;
    }

    .vol-intro-box {
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      border-radius: 12px;
      padding: 14px 18px;
      font-size: 13px;
      line-height: 1.6;
      color: #1e293b;
    }

    .vol-home-footer {
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      color: #64748b;
      border-top: 1px solid #e2e8f0;
      padding-top: 10px;
      margin-top: 12px;
    }

    /* Table of Contents */
    .vol-toc-page {
      break-after: page;
      page-break-after: always;
    }

    .vol-toc-header {
      border-bottom: 2px solid #0f172a;
      padding-bottom: 8px;
      margin-bottom: 14px;
      display: flex;
      justify-content: space-between;
      align-items: baseline;
    }

    .vol-toc-header h2 {
      margin: 0;
      font-size: 24px;
      letter-spacing: -0.02em;
    }

    .vol-toc-header span {
      font-size: 12px;
      color: #64748b;
      font-weight: 600;
    }

    .toc-group {
      margin-bottom: 12px;
      break-inside: avoid;
    }

    .toc-cat {
      font-size: 13px;
      font-weight: 700;
      color: #1e3a8a;
      background: #eff6ff;
      padding: 4px 8px;
      border-radius: 6px;
      margin: 0 0 6px;
    }

    .toc-count {
      color: #64748b;
      font-weight: 600;
    }

    .toc-row {
      display: grid;
      grid-template-columns: 28px 1.2fr 82px 1.3fr;
      gap: 8px;
      align-items: center;
      padding: 3px 6px;
      font-size: 11px;
      text-decoration: none;
      color: #0f172a;
      border-bottom: 1px dotted #e2e8f0;
    }

    .toc-num {
      font-family: var(--font-mono);
      font-weight: 700;
      color: #2563eb;
    }

    .toc-title {
      font-weight: 600;
    }

    .toc-badge {
      font-size: 10px;
      background: #f1f5f9;
      color: #334155;
      padding: 1px 6px;
      border-radius: 999px;
      text-align: center;
    }

    .toc-url {
      color: #64748b;
      font-family: var(--font-mono);
      font-size: 10px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      text-align: right;
    }

    /* Tool Pages */
    .vol-tool-page {
      break-after: page;
      page-break-after: always;
    }

    .vol-tool-page:last-child {
      break-after: auto;
      page-break-after: auto;
    }

    .vol-print-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 8px;
      margin-bottom: 12px;
      border-bottom: 1px solid #e2e8f0;
      font-size: 11px;
      color: #64748b;
      font-weight: 600;
    }

    .vol-print-brand {
      display: flex;
      align-items: center;
      gap: 6px;
      color: #0f172a;
    }

    .vol-print-right {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .vol-back-link {
      color: #2563eb;
      text-decoration: none;
      font-weight: 600;
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      padding: 1px 7px;
      border-radius: 999px;
      font-size: 10px;
    }

    /* Credits & License Page */
    .vol-credits-page {
      break-before: page;
      page-break-before: always;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 242mm;
    }

    .vol-credits-card {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 24px 28px;
    }

    .vol-credits-card h2 {
      margin: 0 0 10px;
      font-size: 22px;
      color: #0f172a;
      border-bottom: 2px solid #0f172a;
      padding-bottom: 8px;
    }

    .vol-credits-card h3 {
      margin: 16px 0 6px;
      font-size: 14px;
      color: #1e3a8a;
    }

    .vol-credits-card p, .vol-credits-card li {
      font-size: 12px;
      line-height: 1.6;
      color: #334155;
    }

    .vol-mini-logo {
      width: 18px;
      height: 18px;
      border-radius: 4px;
    }

    .vol-tool-badges {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      margin-bottom: 8px;
    }

    .vol-cat-pill, .vol-badge {
      font-size: 10px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 999px;
    }

    .vol-cat-pill {
      background: #eff6ff;
      color: #1d4ed8;
      border: 1px solid #bfdbfe;
    }

    .vol-badge {
      background: #f1f5f9;
      color: #334155;
      border: 1px solid #cbd5e1;
    }

    .vol-tool-title {
      font-size: 24px;
      margin: 0 0 6px;
      letter-spacing: -0.02em;
      color: #0f172a;
    }

    .vol-tool-tagline {
      font-size: 13px;
      color: #334155;
      margin: 0 0 8px;
      line-height: 1.5;
    }

    .vol-tool-link {
      font-size: 11.5px;
      color: #475569;
      margin-bottom: 12px;
    }

    .vol-tool-link a {
      color: #2563eb;
      text-decoration: none;
    }

    .vol-cover-wrap {
      margin: 0 0 14px;
      border-radius: 10px;
      overflow: hidden;
      border: 1px solid #cbd5e1;
      background: #f8fafc;
    }

    .vol-cover-img {
      width: 100%;
      height: auto;
      max-height: 82mm;
      object-fit: contain;
      display: block;
    }

    .vol-tool-body.markdown-body {
      font-size: 11.5px;
      line-height: 1.55;
      color: #1e293b;
      padding: 0 !important;
      margin-bottom: 0 !important;
      box-shadow: none !important;
      border-radius: 0 !important;
      background: transparent !important;
    }

    .vol-tool-body h2 {
      font-size: 14px;
      margin: 12px 0 6px;
      color: #0f172a;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 3px;
      break-after: avoid;
    }

    .vol-tool-body h3 {
      font-size: 12.5px;
      margin: 10px 0 4px;
      break-after: avoid;
    }

    .vol-tool-body.markdown-body table {
      display: table !important;
      width: 100% !important;
      table-layout: fixed !important;
      overflow: visible !important;
      font-size: 10.5px;
      margin-bottom: 12px;
    }

    .vol-tool-body.markdown-body th,
    .vol-tool-body.markdown-body td {
      padding: 5px 7px !important;
      word-break: break-word;
      overflow-wrap: anywhere;
    }

    .vol-tool-body.markdown-body pre {
      background: #0f172a;
      color: #e2e8f0;
      padding: 8px 10px;
      border-radius: 6px;
      font-size: 10px;
      overflow: visible !important;
      white-space: pre-wrap !important;
      word-break: break-word;
      overflow-wrap: anywhere;
      break-inside: avoid;
    }

    .vol-tool-body.markdown-body pre code {
      white-space: pre-wrap !important;
      word-break: break-word;
      overflow-wrap: anywhere;
    }
  </style>
</head>
<body>
  <section class="vol-home" id="home">
    <div>
      <div class="vol-hero-card">
        <div class="vol-brand-row">
          <div class="vol-brand-left">
            <img src="${logoUrl}" alt="StaticStack" class="vol-logo">
            <span>StaticStack</span>
          </div>
          <span class="vol-edition-pill">Volume #${volume} · Curated Edition</span>
        </div>
        <h1 class="vol-hero-title">The Static Website Toolkit</h1>
        <p class="vol-hero-sub">
          A curated reference handbook of ${tools.length} hand-picked tools, frameworks, APIs, and zero-backend services
          for building fast, resilient static websites with minimal CMS dependence.
        </p>
      </div>

      <div class="vol-showcase">
        <img src="${heroImgUrl}" alt="StaticStack Showcase">
      </div>

      <div class="vol-stats-grid">
        <div class="vol-stat-box">
          <div class="vol-stat-num">${tools.length}</div>
          <div class="vol-stat-label">Tools in Vol #${volume}</div>
        </div>
        <div class="vol-stat-box">
          <div class="vol-stat-num">${categories.size}</div>
          <div class="vol-stat-label">Categories</div>
        </div>
        <div class="vol-stat-box">
          <div class="vol-stat-num">0%</div>
          <div class="vol-stat-label">Server Maintenance</div>
        </div>
        <div class="vol-stat-box">
          <div class="vol-stat-num">${today}</div>
          <div class="vol-stat-label">Published Date</div>
        </div>
      </div>

      <div class="vol-intro-box">
        <strong>How to use this handbook:</strong> Browse the clickable Table of Contents on the next page to jump
        directly to any tool (#${startNum}–#${endNum}). Every entry includes its pricing/license badge, official URL,
        live cover preview, highlights, and static-site integration notes.
      </div>
    </div>

    <div class="vol-home-footer">
      <span>https://www.staticstack.app</span>
      <span>StaticStack Volume #${volume} · Tools ${startNum}–${endNum}</span>
    </div>
  </section>

  <section class="vol-toc-page" id="toc">
    <div class="vol-toc-header">
      <h2>Table of Contents</h2>
      <span>Volume #${volume} · Tools ${startNum}–${endNum}</span>
    </div>
    ${tocHtml}
  </section>

  ${toolsHtml}

  <section class="vol-credits-page" id="credits">
    <div>
      <div class="vol-print-bar">
        <div class="vol-print-brand">
          <img src="${logoUrl}" alt="StaticStack" class="vol-mini-logo">
          <span>StaticStack · Volume #${volume}</span>
        </div>
        <div class="vol-print-right">
          <span class="vol-print-meta">Credits &amp; License</span>
          <a href="#home" class="vol-back-link">↑ Cover (p.1)</a>
          <a href="#toc" class="vol-back-link">TOC</a>
        </div>
      </div>

      <div class="vol-credits-card">
        <h2>Credits &amp; License</h2>
        <p>
          <strong>StaticStack — Volume #${volume}</strong> (Tools ${startNum}–${endNum}) is compiled from the
          curated StaticStack catalog at <a href="https://www.staticstack.app">staticstack.app</a>.
        </p>

        <h3>Credits</h3>
        <ul>
          <li><strong>Project &amp; Curation:</strong> E6WeB / StaticStack contributors</li>
          <li><strong>Edition:</strong> Volume #${volume} · Generated ${today}</li>
          <li><strong>Tool Screenshots &amp; Guides:</strong> Captured from each tool's official website and documentation; all trademarks and product names belong to their respective owners.</li>
        </ul>

        <h3>License (CC0-1.0)</h3>
        <p>
          This StaticStack catalog compilation is released under the <strong>Creative Commons Zero v1.0 Universal (CC0-1.0)</strong>
          Public Domain Dedication. You are free to copy, modify, distribute, and share this handbook without restriction.
        </p>
      </div>
    </div>

    <div class="vol-home-footer">
      <span>https://www.staticstack.app · CC0-1.0</span>
      <span>StaticStack Volume #${volume} · End of Volume</span>
    </div>
  </section>
</body>
</html>`;
}

function main() {
  const { volume, limit, out } = parseArgs();
  const { allTools } = loadCatalog(ROOT_DIR);
  const start = (volume - 1) * limit;
  const slice = allTools.slice(start, start + limit);

  if (slice.length === 0) {
    throw new Error(`No tools found for volume=${volume}, limit=${limit} (total=${allTools.length})`);
  }

  const scratchDir = path.join(ROOT_DIR, 'asset', 'img', 'scratch');
  fs.mkdirSync(scratchDir, { recursive: true });
  const htmlPath = path.join(scratchDir, `volume-${volume}.html`);
  fs.writeFileSync(htmlPath, buildHtml(slice, volume, limit), 'utf8');

  const chrome = detectChrome();
  const chromeArgs = [
    '--headless=new',
    '--disable-gpu',
    '--no-pdf-header-footer',
    `--print-to-pdf=${out}`,
    toFileUrl(htmlPath),
  ];
  if (process.platform === 'linux') {
    chromeArgs.splice(2, 0, '--no-sandbox', '--disable-dev-shm-usage');
  }

  console.log(`Rendering ${slice.length} tools to ${out}...`);
  execFileSync(chrome, chromeArgs, { stdio: 'inherit' });
  const sizeMb = (fs.statSync(out).size / (1024 * 1024)).toFixed(2);
  console.log(`Created ${out} (${sizeMb} MB)`);
}

main();

const { execSync } = require('child_process');
const { renderSearchBar } = require('../templates/components/search-bar');
const { renderPostSidebar, renderEmbedBadgeWidget } = require('../templates/components/sidebar-shared');

function getToolAddedDatesMap(rootDir, fs, path, allTools) {
  const manifestPath = path.join(rootDir, 'asset', 'json', 'tool-added-dates.json');
  const addedMap = new Map();
  let manifestDirty = false;

  // 1. Load persisted creation dates first so remote/Docker builds never drift
  try {
    if (fs.existsSync(manifestPath)) {
      const saved = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      if (saved && typeof saved === 'object') {
        for (const [relPath, iso] of Object.entries(saved)) {
          const ms = Date.parse(iso);
          if (Number.isFinite(ms) && ms > 0) {
            addedMap.set(String(relPath).replace(/\\/g, '/'), ms);
          }
        }
      }
    }
  } catch (_) {
    // Ignore malformed manifest and rebuild from git/fs below.
  }

  // 2. Backfill any missing tools from git commit history
  const gitMap = new Map();
  const hasMissing = allTools.some(t => !addedMap.has(String(t.relPath || '').replace(/\\/g, '/')));
  if (hasMissing) {
    try {
      const out = execSync('git log --diff-filter=A --name-only --format="DATE:%aI" -- tools/', {
        cwd: rootDir,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore']
      });
      let currentMs = 0;
      for (const rawLine of out.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line) continue;
        if (line.startsWith('DATE:')) {
          const parsed = Date.parse(line.slice(5));
          currentMs = Number.isFinite(parsed) ? parsed : 0;
        } else if (currentMs > 0 && !gitMap.has(line)) {
          gitMap.set(line, currentMs);
        }
      }
    } catch (_) {
      // Fallback to filesystem timestamps below when git history is unavailable.
    }
  }

  // 3. Record any newly added tools and persist to asset/json/tool-added-dates.json
  for (const tool of allTools) {
    const normRel = String(tool.relPath || '').replace(/\\/g, '/');
    if (addedMap.has(normRel)) continue;

    let ts = gitMap.get(normRel) || 0;
    if (!ts) {
      try {
        const stat = fs.statSync(path.join(rootDir, tool.relPath));
        ts = stat.birthtimeMs && stat.birthtimeMs > 0 ? stat.birthtimeMs : stat.mtimeMs;
      } catch (_) {
        ts = Date.now();
      }
    }
    if (!Number.isFinite(ts) || ts <= 0) ts = Date.now();
    addedMap.set(normRel, ts);
    manifestDirty = true;
  }

  if (manifestDirty) {
    try {
      const sortedEntries = [...addedMap.entries()]
        .sort((a, b) => (b[1] - a[1]) || a[0].localeCompare(b[0]))
        .map(([k, v]) => [k, new Date(v).toISOString()]);
      fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
      fs.writeFileSync(manifestPath, JSON.stringify(Object.fromEntries(sortedEntries), null, 2) + '\n', 'utf8');
    } catch (_) {
      // Non-fatal if running in a read-only build environment.
    }
  }

  return addedMap;
}

function formatAddedDate(ms) {
  if (!ms || !Number.isFinite(ms)) return 'Recently';
  const d = new Date(ms);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(-2);
  return `${mm}.${dd}.${yy}`;
}

function getSortedToolsByAddedDate(rootDir, fs, path, allTools) {
  const addedDatesMap = getToolAddedDatesMap(rootDir, fs, path, allTools);
  return allTools
    .map(tool => {
      const normRel = String(tool.relPath || '').replace(/\\/g, '/');
      return {
        ...tool,
        addedAtMs: addedDatesMap.get(normRel) || 0
      };
    })
    .sort((a, b) => (b.addedAtMs - a.addedAtMs) || a.name.localeCompare(b.name));
}

function renderRecentToolsRows(tools, { getToolSiteIcon, escapeHtml, discovery, includeCategoryData = false }) {
  return tools.map(t => {
    const toolPageUrl = `/tools/${t.categorySlug}/${t.slug}`;
    const catPageUrl = `/category/${t.categorySlug}/`;
    const catAttr = includeCategoryData ? ` data-category="${escapeHtml(t.categorySlug)}"` : '';
    return `
      <tr class="new-tools-row"${catAttr}>
        <td class="new-tools-date">${escapeHtml(formatAddedDate(t.addedAtMs))}</td>
        <td>
          <a href="${catPageUrl}" class="new-tools-cat-link">${escapeHtml(t.categoryTitle)}</a>
        </td>
        <td>
          <a href="${toolPageUrl}" class="new-tools-tool-link" title="Explore ${escapeHtml(t.name)}">
            <span class="new-tools-tool-icon">${getToolSiteIcon(t, 20)}</span>
            <span>${escapeHtml(t.name)}</span>
            ${discovery.renderVerifiedDot(t)}
          </a>
        </td>
      </tr>`;
  }).join('');
}

function getPricingBadgeClass(primaryBadge) {
  const pBadge = (primaryBadge || '').toLowerCase();
  if (pBadge.includes('open source')) return 'badge-open-source';
  if (pBadge.includes('freemium')) return 'badge-freemium';
  if (pBadge.includes('free')) return 'badge-free';
  if (pBadge.includes('paid')) return 'badge-paid';
  return 'badge-freemium';
}

function renderHomeToolCard(t, { getToolSiteIcon, escapeHtml, discovery, renderStackSaveBtn, ICONS, footerLeftHtml, dataKey }) {
  const badgeClass = getPricingBadgeClass(t.primaryBadge);
  const coverUrl = `tools/${t.categorySlug}/${t.slug}-cover.webp`;
  const toolPageUrl = `tools/${t.categorySlug}/${t.slug}`;
  const toolSlugPath = `/tools/${t.categorySlug}/${t.slug}`;
  const keyAttr = dataKey ? ` data-key="${escapeHtml(dataKey)}"` : '';

  return `
    <a href="${toolPageUrl}" class="home-top-tool-card" data-slug="${toolSlugPath}"${keyAttr} title="Explore ${escapeHtml(t.name)}">
      <div class="home-top-tool-cover-wrap">
        <img src="${coverUrl}" alt="${escapeHtml(t.name)} preview screenshot" width="640" height="360" loading="lazy" decoding="async">
        <span class="home-top-tool-cat-pill">${escapeHtml(t.categoryTitle)}</span>
      </div>
      <div class="home-top-tool-body">
        <div class="home-top-tool-header">
          <div class="home-top-tool-title-wrap">
            <span class="home-top-tool-icon">${getToolSiteIcon(t, 22)}</span>
            <h3 class="home-top-tool-title">${escapeHtml(t.name)}</h3>
            ${discovery.renderVerifiedDot(t)}
          </div>
          <div style="display:flex; gap:0.25rem; flex-wrap:wrap; justify-content:flex-end;">
            ${discovery.renderDiscoveryPills(t, { compact: true })}
            <span class="badge ${badgeClass}" style="font-size:0.675rem; padding:0.12rem 0.45rem;">${escapeHtml(t.primaryBadge)}</span>
          </div>
        </div>
        <p class="home-top-tool-desc">${escapeHtml(t.tagline || t.description)}</p>
        <div class="home-top-tool-footer">
          ${footerLeftHtml}
          ${renderStackSaveBtn(t.slug, t.name)}
          <span class="home-top-tool-arrow">${ICONS.arrowRight}</span>
        </div>
      </div>
    </a>
  `;
}

function getHomeHtml(ctx) {
  const {
    ROOT_DIR, fs, path, marked, ICONS, CATEGORY_ICONS, escapeHtml, renderStackSaveBtn,
    renderSidebarDonationWidget, categories, allTools, uniqueToolsCount, getToolSiteIcon,
    getRandomTools, renderLayout, cachedViewsMap, cachedLikesMap, initialTotalLikes, discovery, blogPosts
  } = ctx;
const recentToolsList = getSortedToolsByAddedDate(ROOT_DIR, fs, path, allTools).slice(0, 4);
const homeRecentToolsHtml = recentToolsList.map(t => {
  const addedLabel = escapeHtml(formatAddedDate(t.addedAtMs));
  const footerLeftHtml = `
          <div class="home-top-tool-stats">
            <span class="home-stat-pill" style="color:#059669; background:rgba(16, 185, 129, 0.1); border-color:rgba(16, 185, 129, 0.25);" title="Date Added">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
              Added ${addedLabel}
            </span>
          </div>`;
  return renderHomeToolCard(t, { getToolSiteIcon, escapeHtml, discovery, renderStackSaveBtn, ICONS, footerLeftHtml });
}).join('');
const latestGuidesHtml = [...blogPosts]
  .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
  .slice(0, 3)
  .map(post => `
    <a href="/blog/${post.slug}/" style="display:flex; flex-direction:column; justify-content:space-between; padding:1.25rem; background:var(--bg-surface); border:1px solid var(--border-color); border-radius:var(--radius-md); text-decoration:none; color:var(--text-main); box-shadow:var(--shadow-card); transition:border-color 0.15s ease, transform 0.15s ease;">
      <div>
        <div style="font-size:0.75rem; font-weight:700; color:var(--accent); text-transform:uppercase; letter-spacing:0.04em; margin-bottom:0.45rem;">${escapeHtml(post.category || 'Guide')} &bull; ${escapeHtml(post.readTime || '5 min read')}</div>
        <h3 style="font-size:1.05rem; font-weight:700; line-height:1.35; margin:0 0 0.5rem; color:var(--text-main);">${escapeHtml(post.title)}</h3>
        <p style="font-size:0.875rem; color:var(--text-muted); line-height:1.5; margin:0 0 0.85rem;">${escapeHtml(post.excerpt || post.description)}</p>
      </div>
      <span style="font-size:0.825rem; font-weight:700; color:var(--accent);">Read Guide &rarr;</span>
    </a>`).join('');

const topToolsList = allTools.map(tool => {
  const key = `htmlstatic-${tool.categorySlug}-${tool.slug}`;
  const slugPath = `/tools/${tool.categorySlug}/${tool.slug}`;
  const views = Number(cachedViewsMap[key]) || 0;
  const likes = Number(cachedLikesMap[slugPath]) || 0;
  return {
    ...tool,
    key,
    views,
    likes
  };
}).sort((a, b) => b.views - a.views).slice(0, 4);

const homeTopToolsHtml = topToolsList.map(t => {
  const toolSlugPath = `/tools/${t.categorySlug}/${t.slug}`;
  const footerLeftHtml = `
          <div class="home-top-tool-stats">
            <span class="home-stat-pill" title="Total Views">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
              <span class="home-top-tool-views-val">${t.views}</span> views
            </span>
            <span class="home-stat-pill home-stat-pill-likes" title="Community Likes">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path>
              </svg>
              <span class="home-top-tool-likes-val" data-likes-slug="${toolSlugPath}">${t.likes}</span> likes
            </span>
          </div>`;
  return renderHomeToolCard(t, { getToolSiteIcon, escapeHtml, discovery, renderStackSaveBtn, ICONS, footerLeftHtml, dataKey: t.key });
}).join('');

const homeContent = `
  <section class="hero" style="text-align:center; padding: 4rem 0 3rem;">
    <div style="display:inline-flex; align-items:center; gap:0.5rem; padding:0.35rem 0.9rem; background:var(--accent-light); color:var(--accent); border:1px solid var(--border-color); border-radius:var(--radius-full); font-size:0.85rem; font-weight:600; margin-bottom:1.5rem;">
      ${ICONS.sparkles} 100% Jamstack • Zero Backend Servers Required
    </div>
    <h1 style="font-size:clamp(2.2rem, 5vw, 3.5rem); font-weight:800; line-height:1.15; letter-spacing:-0.03em; margin-bottom:1.25rem;">
      The Ultimate Directory of Tools for <span style="background:var(--accent-gradient); -webkit-background-clip:text; -webkit-text-fill-color:transparent;">Static Websites</span>
    </h1>
    <p style="font-size:clamp(1.05rem, 2vw, 1.25rem); color:var(--text-muted); max-width:740px; margin:0 auto 2rem; line-height:1.6;">
      Discover ${uniqueToolsCount} curated tools, HTML templates, CSS components, forms, CMS alternatives, hosting, and zero-backend APIs for building faster websites with minimal CMS dependence.
    </p>

    <!-- Command Hero Search Hub -->
    <div style="max-width:640px; margin:0 auto 2.5rem; position:relative;">
      ${renderSearchBar({
        inputId: 'hero-search-input',
        placeholder: `Search ${uniqueToolsCount}+ static tools by name, description, keyword...`,
        extraClass: 'search-box-pill-compact hero-search-box',
        buttonType: 'button',
        buttonOnClick: 'submitHeroSearch()'
      })}
      <div id="hero-search-dropdown" class="search-autocomplete-dropdown" style="display:none;"></div>
      <div id="hero-popular-tags" style="display:flex; align-items:center; justify-content:center; gap:0.9rem; flex-wrap:wrap; margin-top:1.1rem; font-size:0.9rem;">
        <span style="color:var(--accent); font-weight:600;">Popular:</span>
        <a href="/search?q=forms" style="color:var(--text-muted); font-weight:500; text-decoration:none;">Forms</a>
        <a href="/search?q=auth" style="color:var(--text-muted); font-weight:500; text-decoration:none;">Auth</a>
        <a href="/search?q=database" style="color:var(--text-muted); font-weight:500; text-decoration:none;">Database</a>
        <a href="/search?q=cms" style="color:var(--text-muted); font-weight:500; text-decoration:none;">Headless CMS</a>
        <a href="/search?q=hosting" style="color:var(--text-muted); font-weight:500; text-decoration:none;">Hosting</a>
        <a href="/search?q=analytics" style="color:var(--text-muted); font-weight:500; text-decoration:none;">Analytics</a>
      </div>
    </div>

    <div class="hero-stats-grid" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(140px, 1fr)); gap:1.25rem; max-width:1080px; margin:0 auto; padding:1.75rem 2rem; background:var(--bg-surface); border:1px solid var(--border-color); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); text-align:center;">
      <div>
        <div style="font-size:2rem; font-weight:800; color:var(--accent); margin-bottom:0.25rem;">${categories.length}</div>
        <div style="font-size:0.85rem; color:var(--text-muted); font-weight:500;">Curated Categories</div>
      </div>
      <div>
        <div style="font-size:2rem; font-weight:800; color:var(--accent); margin-bottom:0.25rem;">${uniqueToolsCount}</div>
        <div style="font-size:0.85rem; color:var(--text-muted); font-weight:500;">Hand-Picked Tools</div>
      </div>
      <div title="Total community thumbs-up appreciations across all tools on StaticStack">
        <div style="font-size:2rem; font-weight:800; color:var(--accent); margin-bottom:0.25rem; display:inline-flex; align-items:center; justify-content:center; gap:0.4rem;">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color:var(--accent); vertical-align:middle;"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path></svg>
          <span id="hero-total-likes">${initialTotalLikes}</span>
        </div>
        <div style="font-size:0.85rem; color:var(--text-muted); font-weight:500;">Community Likes</div>
      </div>
      <div>
        <div style="font-size:2rem; font-weight:800; color:var(--accent); margin-bottom:0.25rem;">0%</div>
        <div style="font-size:0.85rem; color:var(--text-muted); font-weight:500;">Server Maintenance</div>
      </div>
      <div>
        <div style="font-size:2rem; font-weight:800; color:var(--accent); margin-bottom:0.25rem;">${Math.round((allTools.filter(t => (t.badges || []).some(b => /free|open\s*source/i.test(b))).length / Math.max(allTools.length, 1)) * 100)}%</div>
        <div style="font-size:0.85rem; color:var(--text-muted); font-weight:500;">With a Free Tier</div>
      </div>
      <div>
        <div style="font-size:2rem; font-weight:800; color:var(--accent); margin-bottom:0.25rem;">${blogPosts.length}</div>
        <div style="font-size:0.85rem; color:var(--text-muted); font-weight:500;">Blog Posts</div>
      </div>
    </div>
  </section>

  <!-- Top 4 Viewed Tools Section -->
  <section id="top-tools" style="padding: 3.5rem 0 1.25rem;">
    <div style="display:flex; justify-content:space-between; align-items:flex-end; margin-bottom:1.75rem; gap:1rem; flex-wrap:wrap;">
      <div>
        <div style="display:inline-flex; align-items:center; gap:0.45rem; padding:0.25rem 0.75rem; background:rgba(37, 99, 235, 0.08); color:var(--accent-hover, #1d4ed8); border:1px solid rgba(37, 99, 235, 0.2); border-radius:var(--radius-full); font-size:0.775rem; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; margin-bottom:0.75rem;">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
          </svg>
          <span>Community Favorites</span>
        </div>
        <h2 style="font-size:clamp(1.65rem, 3vw, 2.15rem); font-weight:800; letter-spacing:-0.02em; margin-bottom:0.35rem; color:var(--text-main);">
          Top Viewed Tools
        </h2>
        <p style="color:var(--text-muted); font-size:0.975rem; margin:0;">
          The most popular and explored tools across the static web ecosystem.
        </p>
      </div>
      <a href="archive" class="btn btn-secondary" style="font-size:0.85rem;">
        View Master Archive &rarr;
      </a>
    </div>

    <div class="home-top-tools-grid" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:1.35rem;">
      ${homeTopToolsHtml}
    </div>
  </section>

  <!-- Recently Added Tools Card Grid -->
  <section id="new-tools" style="padding: 2.5rem 0 1.25rem;">
    <div style="display:flex; justify-content:space-between; align-items:flex-end; margin-bottom:1.75rem; gap:1rem; flex-wrap:wrap;">
      <div>
        <div style="display:inline-flex; align-items:center; gap:0.45rem; padding:0.25rem 0.75rem; background:rgba(16, 185, 129, 0.1); color:#059669; border:1px solid rgba(16, 185, 129, 0.25); border-radius:var(--radius-full); font-size:0.775rem; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; margin-bottom:0.75rem;">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10"></circle>
            <polyline points="12 6 12 12 16 14"></polyline>
          </svg>
          <span>Freshly Added</span>
        </div>
        <h2 style="font-size:clamp(1.65rem, 3vw, 2.15rem); font-weight:800; letter-spacing:-0.02em; margin-bottom:0.35rem; color:var(--text-main);">
          Recently Added Tools
        </h2>
        <p style="color:var(--text-muted); font-size:0.975rem; margin:0;">
          The newest static web tools, services, and resources added to the directory.
        </p>
      </div>
      <a href="/new" class="btn btn-secondary" style="font-size:0.85rem;">
        View All Recent Additions &rarr;
      </a>
    </div>

    <div class="home-top-tools-grid" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:1.35rem;">
      ${homeRecentToolsHtml}
    </div>
  </section>

  <!-- Categories Grid -->
  <section id="categories" style="padding: 3rem 0;">
    <div style="display:flex; justify-content:space-between; align-items:flex-end; margin-bottom:2rem; gap:1rem; flex-wrap:wrap;">
      <div>
        <h2 style="font-size:1.85rem; font-weight:800; margin-bottom:0.35rem;">Top Categories</h2>
        <p style="color:var(--text-muted); font-size:1rem;">Most popular tool categories with the largest collections. Browse all ${categories.length} categories in the master archive.</p>
      </div>
      <a href="archive" class="btn btn-secondary" style="font-size:0.85rem;">View Full Archive &rarr;</a>
    </div>

    <div id="category-cards-grid" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(270px, 1fr)); gap:1.25rem;">
      ${[...categories].sort((a, b) => b.tools.length - a.tools.length).slice(0, 6).map(cat => {
        const icon = CATEGORY_ICONS[cat.slug] || ICONS.zap;
        const visibleWords = new Set((cat.title + ' ' + cat.description).toLowerCase().split(/\s+/).filter(Boolean));
        const extraWords = Array.from(new Set(
          cat.tools.map(t => t.name + ' ' + (t.tags || []).slice(0, 3).join(' ').replace(/-/g, ' ')).join(' ').toLowerCase().split(/\s+/).filter(w => w && !visibleWords.has(w))
        )).join(' ');
        return `
        <a href="/category/${cat.slug}/" class="category-card" data-search="${escapeHtml(extraWords)}">
          <div class="category-card-head">
            <div class="category-card-icon">${icon}</div>
            <h3 class="category-card-title">${escapeHtml(cat.title)}</h3>
          </div>
          <p class="category-card-desc">${escapeHtml(cat.description)}</p>
          <div class="category-card-foot">
            <span>Explore Category &rarr;</span>
            <span class="category-card-count">Tools: <strong>${cat.tools.length}</strong></span>
          </div>
        </a>`;
      }).join('')}

      <div id="home-no-categories" style="display:none; grid-column:1/-1; text-align:center; padding:3rem 1.5rem; background:var(--bg-surface); border:1px solid var(--border-color); border-radius:var(--radius-lg);">
        <h3 style="font-size:1.25rem; font-weight:700; margin-bottom:0.5rem;">No matching categories on home page</h3>
        <p style="color:var(--text-muted); font-size:0.95rem; margin-bottom:1.25rem;">Try searching the Master Archive directly for all ${uniqueToolsCount} tools, APIs, and services.</p>
        <button type="button" onclick="submitHeroSearch()" class="btn btn-primary">Search in Master Archive</button>
      </div>
    </div>
  </section>

  <!-- StaticStack Guides & Blog (Internal SEO Hub) -->
  <section id="home-guides" style="padding: 1.5rem 0 2rem;">
    <div style="display:flex; justify-content:space-between; align-items:flex-end; margin-bottom:1.35rem; gap:1rem; flex-wrap:wrap;">
      <div>
        <h2 style="font-size:clamp(1.5rem, 2.75vw, 1.85rem); font-weight:800; letter-spacing:-0.02em; margin-bottom:0.3rem; color:var(--text-main);">
          StaticStack Guides &amp; Articles
        </h2>
        <p style="color:var(--text-muted); font-size:0.975rem; margin:0;">
          Build faster websites with less CMS dependence—practical blueprints, comparisons, and static web tips.
        </p>
      </div>
      <a href="/blog/" class="btn btn-secondary" style="font-size:0.85rem;">All Guides &rarr;</a>
    </div>
    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap:1.25rem;">
      ${latestGuidesHtml}
    </div>
  </section>

  <!-- Stack & Community Compact Feature Row -->
  <section id="stack-and-community" style="padding: 1rem 0 2.75rem;">
    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap:1.25rem;">
      <div id="my-static-stack" style="background:var(--bg-surface); border:1px solid var(--border-color); border-radius:var(--radius-lg); padding:1.75rem; box-shadow:var(--shadow-card); display:flex; flex-direction:column; justify-content:space-between; gap:1.25rem;">
        <div>
          <div style="display:inline-flex; align-items:center; gap:0.45rem; padding:0.25rem 0.75rem; background:var(--accent-light); color:var(--accent); border:1px solid var(--accent-border); border-radius:var(--radius-full); font-size:0.775rem; font-weight:600; margin-bottom:0.85rem;">
            ${ICONS.bookmark} <span>Personal Toolkit</span>
          </div>
          <h2 style="font-size:1.35rem; font-weight:800; color:var(--text-main); margin:0 0 0.45rem;">Build &amp; Save Your Static Stack</h2>
          <p style="font-size:0.925rem; color:var(--text-muted); line-height:1.55; margin:0;">
            Bookmark your favorite forms, auth, analytics, and hosting tools with GitHub sync so your shortlist is ready for every new build.
          </p>
        </div>
        <div style="display:flex; gap:0.75rem; flex-wrap:wrap;">
          <a href="/stack/" class="btn btn-primary" style="font-size:0.875rem;">${ICONS.bookmark} Open My Static Stack &rarr;</a>
          <a href="/archive" class="btn btn-secondary" style="font-size:0.875rem;">Browse Archive</a>
        </div>
      </div>

      <div id="community-forum" style="background:var(--bg-surface); border:1px solid var(--border-color); border-radius:var(--radius-lg); padding:1.75rem; box-shadow:var(--shadow-card); display:flex; flex-direction:column; justify-content:space-between; gap:1.25rem;">
        <div>
          <div style="display:inline-flex; align-items:center; gap:0.45rem; padding:0.25rem 0.75rem; background:var(--accent-light); color:var(--accent); border:1px solid var(--accent-border); border-radius:var(--radius-full); font-size:0.775rem; font-weight:600; margin-bottom:0.85rem;">
            ${ICONS.comments} <span>Community Forum</span>
          </div>
          <h2 style="font-size:1.35rem; font-weight:800; color:var(--text-main); margin:0 0 0.45rem;">Join the Static Web Discussion</h2>
          <p style="font-size:0.925rem; color:var(--text-muted); line-height:1.55; margin:0;">
            Showcase your HTML builds, ask questions on Jamstack architecture, and share zero-backend tools with fellow developers.
          </p>
        </div>
        <div style="display:flex; gap:0.75rem; flex-wrap:wrap;">
          <a href="/community/" class="btn btn-primary" style="font-size:0.875rem;">${ICONS.comments} Visit Community Forum &rarr;</a>
          <a href="/community/?category=showcase" class="btn btn-secondary" style="font-size:0.875rem;">${ICONS.rocket} Showcases</a>
        </div>
      </div>
    </div>
  </section>

  <script>
    const heroSearchInput = document.getElementById('hero-search-input');

    function searchHomeCategories(query) {
      const q = query.trim().toLowerCase();
      const qWords = q.split(/[\\s\\-]+/).filter(Boolean);
      const categoryCards = document.querySelectorAll('.category-card');
      let visibleCount = 0;
      categoryCards.forEach(card => {
        const text = (card.getAttribute('data-search') || '') + ' ' + card.textContent.toLowerCase();
        const matches = qWords.length === 0 || qWords.every(w => text.includes(w));
        if (matches) {
          card.style.display = 'flex';
          visibleCount++;
        } else {
          card.style.display = 'none';
        }
      });
      const noResults = document.getElementById('home-no-categories');
      if (noResults) {
        noResults.style.display = visibleCount === 0 ? 'block' : 'none';
      }
    }

    function submitHeroSearch() {
      const val = heroSearchInput ? heroSearchInput.value.trim() : '';
      if (val) {
        window.location.href = '/search?q=' + encodeURIComponent(val);
      } else {
        window.location.href = '/search';
      }
    }

    if (heroSearchInput) {
      heroSearchInput.addEventListener('input', e => {
        searchHomeCategories(e.target.value);
      });
      heroSearchInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          submitHeroSearch();
        }
      });
    }

    function quickSearchTag(tag) {
      window.location.href = '/search?q=' + encodeURIComponent(tag);
    }

    document.addEventListener('keydown', e => {
      if ((e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) && document.activeElement !== heroSearchInput) {
        e.preventDefault();
        if (heroSearchInput) heroSearchInput.focus();
      }
    });

    // Fetch and aggregate live local thumbs-up count across all tools
    (function initHeroTotalLikes() {
      const counterEl = document.getElementById('hero-total-likes');
      if (!counterEl) return;

      const cached = sessionStorage.getItem('staticstack_total_likes');
      if (cached !== null) {
        counterEl.textContent = cached;
      }

      function animateCounter(el, target) {
        if (target <= 0) { el.textContent = '0'; return; }
        const start = parseInt(el.textContent, 10) || 0;
        if (start === target) return;
        const duration = 600;
        const startTime = performance.now();
        function step(now) {
          const progress = Math.min((now - startTime) / duration, 1);
          const ease = 1 - (1 - progress) * (1 - progress);
          const current = Math.floor(start + (target - start) * ease);
          el.textContent = current.toLocaleString();
          if (progress < 1) {
            requestAnimationFrame(step);
          } else {
            el.textContent = target.toLocaleString();
          }
        }
        requestAnimationFrame(step);
      }

      const toolMeta = ${JSON.stringify(allTools.map(t => ({ s: `/tools/${t.categorySlug}/${t.slug}`, n: t.name })))};
      const defaultPopularNames = ['Reflow', 'Clerk', 'Pagefind', 'Astro', 'Formspree', 'Supabase'];

      // Escape helper for client-side rendering
      function escapeClientHtml(str) {
        return String(str || '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      }

      function renderPopularTags(likesMap) {
        const popularContainer = document.getElementById('hero-popular-tags');
        if (!popularContainer || !likesMap) return;

        const votedTools = toolMeta
          .map(t => ({ name: t.n, slug: t.s, likes: Number(likesMap[t.s]) || 0 }))
          .filter(t => t.likes > 0)
          .sort((a, b) => (b.likes !== a.likes ? b.likes - a.likes : a.name.localeCompare(b.name)));

        const topList = votedTools.slice(0, 6);
        const usedNames = new Set(topList.map(t => t.name.toLowerCase()));

        for (let i = 0; i < defaultPopularNames.length && topList.length < 6; i++) {
          const fallbackName = defaultPopularNames[i];
          if (!usedNames.has(fallbackName.toLowerCase())) {
            const foundMeta = toolMeta.find(t => t.n.toLowerCase() === fallbackName.toLowerCase());
            usedNames.add(fallbackName.toLowerCase());
            topList.push({
              name: fallbackName,
              slug: foundMeta ? foundMeta.s : ('/archive?q=' + encodeURIComponent(fallbackName)),
              likes: 0
            });
          }
        }

        const linksHtml = topList.map(item => {
          const safeName = escapeClientHtml(item.name);
          const rawSlug = item.slug || '';
          const href = rawSlug.charAt(0) === '/' ? rawSlug.slice(1) : rawSlug;
          const label = item.likes > 0
            ? safeName + '(<span style="color:var(--accent); font-weight:700;">' + item.likes.toLocaleString() + '</span>)'
            : safeName;
          return '<a href="' + href + '" style="color:var(--text-muted); font-weight:500; text-decoration:none;">' + label + '</a>';
        }).join('');

        popularContainer.innerHTML = '<span style="color:var(--accent); font-weight:600;">Popular:</span>' + linksHtml;
      }

      try {
        const cachedLikesMap = sessionStorage.getItem('staticstack_tool_likes_map');
        if (cachedLikesMap) {
          const parsedMap = JSON.parse(cachedLikesMap);
          window.__staticstack_tool_likes = parsedMap;
          renderPopularTags(parsedMap);
        }
      } catch (e) {}

      const likeEndpoints = ['/api/tool-likes', '/community/api?action=tool-likes', '/asset/json/tool-likes-cache.json'];
      function tryFetchLikes(idx) {
        if (idx >= likeEndpoints.length) return Promise.reject(new Error('All like endpoints failed'));
        return fetch(likeEndpoints[idx])
          .then(r => {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.json();
          })
          .catch(() => tryFetchLikes(idx + 1));
      }

      tryFetchLikes(0)
        .then(res => {
          let total = 0;
          window.__staticstack_tool_likes = window.__staticstack_tool_likes || {};
          if (res && typeof res === 'object') {
            for (const k in res) {
              const count = Number(res[k]) || 0;
              total += count;
              window.__staticstack_tool_likes[k] = count;
              const likeEl = document.querySelector('[data-likes-slug="' + k + '"]');
              if (likeEl) {
                likeEl.textContent = count.toLocaleString();
              }
            }
          }
          animateCounter(counterEl, total);
          sessionStorage.setItem('staticstack_total_likes', total);
          try {
            sessionStorage.setItem('staticstack_tool_likes_map', JSON.stringify(window.__staticstack_tool_likes));
          } catch (e) {}
          renderPopularTags(window.__staticstack_tool_likes);
        })
        .catch(err => {
          console.warn('Could not refresh live total likes:', err);
        });

      // Fetch and render Top Viewed Tools dynamically
      function refreshHomeTopTools() {
        const grid = document.querySelector('.home-top-tools-grid');
        if (!grid) return;

        const endpoints = ['/community/api?action=top-tools', '/api/top-tools'];
        function tryFetchTop(index) {
          if (index >= endpoints.length) return Promise.reject(new Error('Endpoints failed'));
          return fetch(endpoints[index])
            .then(r => {
              if (!r.ok) throw new Error('Status ' + r.status);
              return r.json();
            })
            .catch(() => tryFetchTop(index + 1));
        }

        tryFetchTop(0)
          .then(data => {
            if (!data || !Array.isArray(data.top_tools) || !data.top_tools.length) return;
            const top4 = data.top_tools.slice(0, 4);

            grid.innerHTML = top4.map(t => {
              const url = t.url.startsWith('/') ? t.url.slice(1) : t.url;
              const slugPath = t.url.startsWith('/') ? t.url : '/' + t.url;
              const pBadge = t.primaryBadge || 'Free';
              const badgeClass = t.badgeClass || (
                pBadge.toLowerCase().includes('open source') ? 'badge-open-source' :
                pBadge.toLowerCase().includes('freemium') ? 'badge-freemium' :
                pBadge.toLowerCase().includes('free') ? 'badge-free' :
                pBadge.toLowerCase().includes('paid') ? 'badge-paid' : 'badge-freemium'
              );
              const viewsNum = Number(t.views || 0);
              const viewsFormatted = viewsNum.toLocaleString();
              const coverUrl = 'tools/' + t.categorySlug + '/' + t.slug + '-cover.webp';
              const iconUrl = t.faviconUrl || ('/tools/' + t.categorySlug + '/' + t.slug + '-icon.webp');
              const iconImg = '<img src=\"' + iconUrl + '\" width=\"22\" height=\"22\" class=\"tool-siteicon\" alt=\"' + escapeClientHtml(t.name) + ' icon\" loading=\"lazy\" decoding=\"async\" style=\"border-radius:4px; vertical-align:middle; flex-shrink:0; object-fit:contain;\">';

              const desc = t.desc || t.description || '';

              return '<a href=\"' + url + '\" class=\"home-top-tool-card\" data-slug=\"' + slugPath + '\" data-key=\"' + t.key + '\" title=\"Explore ' + escapeClientHtml(t.name) + '\">' +
                '<div class=\"home-top-tool-cover-wrap\">' +
                  '<img src=\"' + coverUrl + '\" alt=\"' + escapeClientHtml(t.name) + ' preview screenshot\" width=\"640\" height=\"360\" loading=\"lazy\" decoding=\"async\">' +
                  '<span class=\"home-top-tool-cat-pill\">' + escapeClientHtml(t.categoryTitle || '') + '</span>' +
                '</div>' +
                '<div class=\"home-top-tool-body\">' +
                  '<div class=\"home-top-tool-header\">' +
                    '<div class=\"home-top-tool-title-wrap\">' +
                      '<span class=\"home-top-tool-icon\">' + iconImg + '</span>' +
                      '<h3 class=\"home-top-tool-title\">' + escapeClientHtml(t.name) + '</h3>' +
                    '</div>' +
                    '<span class=\"badge ' + badgeClass + '\" style=\"font-size:0.675rem; padding:0.12rem 0.45rem;\">' + escapeClientHtml(pBadge) + '</span>' +
                  '</div>' +
                  '<p class=\"home-top-tool-desc\">' + escapeClientHtml(desc) + '</p>' +
                  '<div class=\"home-top-tool-footer\">' +
                    '<div class=\"home-top-tool-stats\">' +
                      '<span class=\"home-stat-pill\" title=\"Total Views\">' +
                        '<svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\">' +
                          '<path d=\"M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z\"></path>' +
                          '<circle cx=\"12\" cy=\"12\" r=\"3\"></circle>' +
                        '</svg>' +
                        '<span class=\"home-top-tool-views-val\">' + viewsFormatted + '</span> views' +
                      '</span>' +
                      '<span class=\"home-stat-pill home-stat-pill-likes\" title=\"Community Likes\">' +
                        '<svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\">' +
                          '<path d=\"M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3\"></path>' +
                        '</svg>' +
                        '<span class=\"home-top-tool-likes-val\" data-likes-slug=\"' + slugPath + '\">0</span> likes' +
                      '</span>' +
                    '</div>' +
                    '<span class=\"home-top-tool-arrow\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"5\" y1=\"12\" x2=\"19\" y2=\"12\"></line><polyline points=\"12 5 19 12 12 19\"></polyline></svg></span>' +
                  '</div>' +
                '</div>' +
              '</a>';
            }).join('');

            // Re-apply any cached likes to newly rendered cards
            if (window.__staticstack_tool_likes) {
              for (const slug in window.__staticstack_tool_likes) {
                const el = document.querySelector('[data-likes-slug=\"' + slug + '\"]');
                if (el) el.textContent = window.__staticstack_tool_likes[slug].toLocaleString();
              }
            }
          })
          .catch(() => {
            // Fallback: hydrate existing view elements
            fetch('/community/api?action=tool-views')
              .then(r => r.ok ? r.json() : null)
              .then(data => {
                if (data && data.views) {
                  document.querySelectorAll('.home-top-tool-card').forEach(card => {
                    const key = card.getAttribute('data-key');
                    if (key && data.views[key] !== undefined) {
                      const vEl = card.querySelector('.home-top-tool-views-val');
                      if (vEl) vEl.textContent = Number(data.views[key]).toLocaleString();
                    }
                  });
                }
              })
              .catch(() => {});
          });
      }

      refreshHomeTopTools();

      // Refresh on bfcache page restore and visibility change
      window.addEventListener('pageshow', function() {
        refreshHomeTopTools();
      });
      document.addEventListener('visibilitychange', function() {
        if (document.visibilityState === 'visible') {
          refreshHomeTopTools();
        }
      });
    })();
  </script>
`;

return renderLayout({
  title: 'StaticStack | Tools and Resources for Static HTML Websites',
  description: 'Discover 200+ tools for building faster static HTML websites. Find forms, CMS alternatives, hosting, development tools, and integrations.',
  currentNav: 'home',
  canonicalUrl: 'https://www.staticstack.app/',
  ogImage: 'https://www.staticstack.app/asset/img/og-home.webp',
  showPreFooter: false,
  content: homeContent
});
}

function getArchiveHtml(ctx) {
  const {
    ROOT_DIR, fs, path, marked, ICONS, CATEGORY_ICONS, escapeHtml, renderStackSaveBtn,
    renderSidebarDonationWidget, categories, allTools, uniqueToolsCount, getToolSiteIcon,
    getRandomTools, renderLayout, cachedViewsMap, cachedLikesMap, initialTotalLikes, discovery, blogPosts
  } = ctx;
const initialArchiveTopTools = [
  {
    name: 'imgmov',
    slug: 'imgmov',
    categorySlug: 'ai-content-creation',
    tagline: 'AI generator for commercial product videos, images, and visual assets.',
    views: 12
  },
  {
    name: 'PhotoSwipe',
    slug: 'photoswipe',
    categorySlug: 'interactive-scripts',
    tagline: 'Lightweight JavaScript image gallery and lightbox with smooth zoom.',
    views: 3
  },
  {
    name: 'Umami',
    slug: 'umami',
    categorySlug: 'analytics-privacy',
    tagline: 'Simple, privacy-focused open-source analytics alternative.',
    views: 2
  }
];

const archiveTopToolsHtml = initialArchiveTopTools.map(t => `
    <a href="/tools/${t.categorySlug}/${t.slug}" class="sidebar-tool-card" title="${escapeHtml(t.name)}">
      <span class="sidebar-tool-icon" style="display:inline-flex; align-items:center; justify-content:center;">
        ${getToolSiteIcon(t, 20)}
      </span>
      <div class="sidebar-tool-info">
        <div class="sidebar-tool-name">
          <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:140px;">${escapeHtml(t.name)}</span>
          <span class="badge" style="font-size:0.65rem; padding:0.12rem 0.45rem; background:var(--accent-light); color:var(--accent); border:1px solid rgba(37,99,235,0.18); display:inline-flex; align-items:center; gap:0.25rem; font-variant-numeric:tabular-nums; font-weight:600; white-space:nowrap;">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
            <span>${t.views} views</span>
          </span>
        </div>
        <div class="sidebar-tool-desc">${escapeHtml(t.tagline)}</div>
      </div>
    </a>
`).join('');

const archiveContent = `
  <!-- Archive Search & Filter Controls -->
  <div style="margin-bottom: 1.75rem;">
    <div style="max-width:640px; width:100%; margin:0 auto 1.15rem;">
      ${renderSearchBar({
        inputId: 'archive-search-input',
        clearId: 'archive-search-clear',
        clearOnClick: 'clearArchiveSearch()',
        placeholder: `Search ${uniqueToolsCount}+ static tools by name, description, keyword...`,
        buttonType: 'button',
        buttonOnClick: 'applyArchiveFilter()'
      })}
    </div>

    <div style="display:flex; align-items:center; justify-content:space-between; gap:0.75rem; flex-wrap:wrap; width:100%;">
      <div class="archive-filter-chips" style="display:flex; gap:0.5rem; flex-wrap:wrap; max-width:100%; box-sizing:border-box;">
        <button class="btn btn-sm btn-secondary archive-filter active" data-filter="all">All Tools (${uniqueToolsCount})</button>
        <button class="btn btn-sm btn-secondary archive-filter" data-filter="open-source">Open Source</button>
        <button class="btn btn-sm btn-secondary archive-filter" data-filter="free">Free</button>
        <button class="btn btn-sm btn-secondary archive-filter" data-filter="freemium">Freemium</button>
        <button class="btn btn-sm btn-secondary archive-filter" data-filter="paid">Paid</button>
      </div>
      <div class="archive-view-controls">
        <button type="button" class="archive-toggle-all-btn" onclick="toggleAllArchiveCategories(false)">Collapse All</button>
        <button type="button" class="archive-toggle-all-btn" onclick="toggleAllArchiveCategories(true)">Expand All</button>
      </div>
    </div>
    <div id="archive-results-count" style="font-size:0.85rem; color:var(--text-subtle); margin-top:0.75rem;">Showing all ${uniqueToolsCount} tools across ${categories.length} categories</div>
  </div>

  <!-- Archive Layout -->
  <div class="archive-layout" style="padding-bottom: 4rem;">
    <!-- Sidebar Category Links & Tool Widgets -->
    <aside class="archive-sidebar">
      <!-- Category Widget -->
      <div class="sidebar-widget archive-categories-widget">
        <div class="sidebar-widget-header" style="justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:0.5rem;">
            <span style="color:var(--accent); display:inline-flex; align-items:center;">${ICONS.grid}</span>
            <h4 class="sidebar-widget-title">Categories (${categories.length})</h4>
          </div>
          <a href="javascript:void(0)" onclick="resetArchiveFilters()" style="font-size:0.75rem; color:var(--accent); font-weight:600; text-decoration:none;">Show All</a>
        </div>
        <ul id="archive-sidebar-list" class="archive-categories-list" style="list-style:none; display:flex; flex-direction:column; gap:0.25rem;">
          ${categories.map(c => `
            <li>
              <a href="#${c.slug}" class="archive-cat-link">
                <span class="archive-cat-icon"><svg width="18" height="18" viewBox="0 0 24 24"><use href="#ci-${c.slug}"/></svg></span>
                <span class="archive-cat-name">${escapeHtml(c.title)}</span>
                <span class="archive-cat-count">${c.tools.length}</span>
              </a>
            </li>`).join('')}
        </ul>
      </div>

      <!-- Featured Guides Card (matching Blog TOC widget) -->
      <div class="sidebar-widget archive-sidebar-secondary">
        <div class="sidebar-widget-header">
          <span style="color:var(--accent); display:inline-flex; align-items:center;">${ICONS.book}</span>
          <h4 class="sidebar-widget-title">Blog Post</h4>
        </div>
        <div class="sidebar-widget-body">
          <ul class="blog-toc-list">
            ${[...blogPosts].sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 4).map((post, idx) => `
              <li>
                <a href="/blog/${post.slug}/">
                  <span>${idx + 1}. ${escapeHtml(post.title)}</span>
                  ${ICONS.chevronRight}
                </a>
              </li>
            `).join('')}
          </ul>
          <div style="margin-top:0.75rem; text-align:right;">
            <a href="/blog/" style="font-size:0.78rem; font-weight:700; color:var(--accent); text-decoration:none;">View Archive &rarr;</a>
          </div>
        </div>
      </div>

      <!-- Static Site Hints & Tips Card -->
      <div class="sidebar-widget archive-sidebar-secondary">
        <div class="sidebar-widget-header">
          <span style="color:var(--accent); display:inline-flex; align-items:center;">${ICONS.sparkles}</span>
          <h4 class="sidebar-widget-title">Static Site Hints &amp; Tips</h4>
        </div>
        <div class="sidebar-widget-body">
          <div class="sidebar-tip-item">
            <span class="sidebar-tip-icon">${ICONS.tag}</span>
            <div>
              <strong style="color:var(--text-main); font-size:0.825rem; display:block;">Pricing &amp; License Structure</strong>
              <div style="font-size:0.8rem; line-height:1.45; margin-top:0.35rem; display:flex; flex-direction:column; gap:0.35rem;">
                <div><span class="badge badge-free" style="font-size:0.65rem; padding:0.1rem 0.35rem; margin-right:0.3rem;">Free</span> 100% free with no payment required.</div>
                <div><span class="badge badge-freemium" style="font-size:0.65rem; padding:0.1rem 0.35rem; margin-right:0.3rem;">Freemium</span> Free tier exists with paid plans/credits.</div>
                <div><span class="badge badge-paid" style="font-size:0.65rem; padding:0.1rem 0.35rem; margin-right:0.3rem;">Paid</span> Commercial only; no permanent free tier.</div>
                <div><span class="badge badge-open-source" style="font-size:0.65rem; padding:0.1rem 0.35rem; margin-right:0.3rem;">Open Source</span> Public code with verified license (MIT, Apache, etc.).</div>
                <div><span class="badge badge-free" style="font-size:0.65rem; padding:0.1rem 0.35rem; margin-right:0.3rem;">Free / Open Source</span> Free platform with open-source foundation.</div>
              </div>
            </div>
          </div>
          <div class="sidebar-tip-item">
            <span class="sidebar-tip-icon">${ICONS.check}</span>
            <div>
              <strong style="color:var(--text-main); font-size:0.825rem; display:block;">Zero Backend Required</strong>
              All tools here integrate directly into HTML/CSS/JS without hosting server runtimes or databases.
            </div>
          </div>
          <div class="sidebar-tip-item">
            <span class="sidebar-tip-icon">${ICONS.zap}</span>
            <div>
              <strong style="color:var(--text-main); font-size:0.825rem; display:block;">Async Performance</strong>
              Always use <code>async</code> or <code>defer</code> on widget scripts to keep page load times fast.
            </div>
          </div>
          <div class="sidebar-tip-item">
            <span class="sidebar-tip-icon">${ICONS.shield}</span>
            <div>
              <strong style="color:var(--text-main); font-size:0.825rem; display:block;">API Key Security</strong>
              Never commit secret tokens to static repositories. Use public client keys or edge proxies.
            </div>
          </div>
          <div class="sidebar-tip-item">
            <span class="sidebar-tip-icon">${ICONS.globe}</span>
            <div>
              <strong style="color:var(--text-main); font-size:0.825rem; display:block;">Host Anywhere</strong>
              Compatible with GitHub Pages, Cloudflare Pages, Netlify, Vercel, and Wasmer Edge.
            </div>
          </div>
        </div>
      </div>

      <!-- Top Viewed Tools Card -->
      <div class="sidebar-widget archive-sidebar-secondary" id="archive-top-tools-widget">
        <div class="sidebar-widget-header" style="justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:0.5rem;">
            <span style="color:var(--accent); display:inline-flex; align-items:center;">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
            </span>
            <h4 class="sidebar-widget-title">Top Viewed Tools</h4>
          </div>
          <a href="#ai-content-creation" style="font-size:0.75rem; color:var(--accent); font-weight:600; text-decoration:none;">Explore All &rarr;</a>
        </div>
        <div id="archive-top-tools-list" class="sidebar-widget-body" style="display:flex; flex-direction:column; gap:0.4rem;">
          ${archiveTopToolsHtml}
        </div>
      </div>

      ${renderSidebarDonationWidget()}

      ${renderEmbedBadgeWidget({ extraClass: 'archive-sidebar-secondary' })}

      <!-- Submit Alternative Card -->
      <div class="sidebar-widget archive-sidebar-secondary" style="background:var(--bg-muted); border-style:dashed;">
        <div class="sidebar-widget-header">
          <span style="color:var(--accent); display:inline-flex; align-items:center;">${ICONS.plusCircle}</span>
          <h4 class="sidebar-widget-title">Know a Great Tool?</h4>
        </div>
        <p style="font-size:0.8rem; color:var(--text-muted); line-height:1.5; margin-bottom:0.85rem;">
          StaticStack is community curated. Share your favorite static web service or tool with the community.
        </p>
        <a href="/submit" class="btn btn-secondary" style="width:100%; font-size:0.825rem; padding:0.5rem 0.75rem;">
          Submit a Tool &rarr;
        </a>
      </div>

      <!-- Facebook Community Group Card -->
      <div class="sidebar-widget archive-sidebar-secondary">
        <div class="sidebar-widget-header">
          <span style="color:#1877f2; display:inline-flex; align-items:center;">${ICONS.facebook}</span>
          <h4 class="sidebar-widget-title">Facebook Community</h4>
        </div>
        <p style="font-size:0.825rem; color:var(--text-muted); line-height:1.5; margin-bottom:0.9rem;">
          Connect with fellow static site developers, discuss tools, and share projects in the Dynamic Websites and official StaticStack Facebook Groups.
        </p>
        <a href="https://www.facebook.com/groups/dynamicwebsites" target="_blank" rel="noopener noreferrer" class="btn btn-secondary" style="width:100%; font-size:0.85rem; padding:0.55rem 0.85rem; display:inline-flex; align-items:center; justify-content:center; gap:0.5rem;">
          <span style="color:#1877f2; display:inline-flex;">${ICONS.facebook}</span>
          <span>Dynamic Websites Group</span>
          ${ICONS.external}
        </a>
        <a href="https://www.facebook.com/groups/staticshark" target="_blank" rel="noopener noreferrer" class="btn btn-secondary" style="width:100%; font-size:0.85rem; padding:0.55rem 0.85rem; display:inline-flex; align-items:center; justify-content:center; gap:0.5rem; margin-top:0.5rem;">
          <span style="color:#1877f2; display:inline-flex;">${ICONS.facebook}</span>
          <span>StaticStack Official Group</span>
          ${ICONS.external}
        </a>
      </div>
    </aside>

    <!-- Category Sections & Tool Tables -->
    <div class="archive-main">
      <svg style="display:none" aria-hidden="true">
        <symbol id="ico-ext" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></symbol>
        <symbol id="ico-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></symbol>
        ${categories.map(c => {
          const rawSvg = CATEGORY_ICONS[c.slug] || ICONS.zap;
          const inner = rawSvg.replace(/^<svg[^>]*>|<\/svg>$/g, '');
          return `<symbol id="ci-${c.slug}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</symbol>`;
        }).join('')}
      </svg>
      <div id="archive-no-results" style="display:none; text-align:center; padding:3.5rem 2rem; background:var(--bg-surface); border:1px solid var(--border-color); border-radius:var(--radius-lg); margin-bottom:3rem; box-shadow:var(--shadow-card);">
        <div style="font-size:1.35rem; font-weight:700; margin-bottom:0.5rem;">No tools found</div>
        <p style="color:var(--text-muted); font-size:1rem; margin-bottom:1.5rem;">No tools match your current filter or search criteria.</p>
        <button class="btn btn-primary" onclick="resetArchiveFilters()">Reset Filters &amp; Show All ${uniqueToolsCount} Tools</button>
      </div>

      ${categories.map(cat => {
        return `
        <section id="${cat.slug}" class="archive-cat-section" data-cat="${cat.slug}">
          <div class="archive-cat-header" onclick="toggleArchiveCategory('${cat.slug}')" role="button" tabindex="0" aria-expanded="true" aria-controls="cat-body-${cat.slug}">
            <div class="archive-cat-header-main">
              <div class="archive-cat-toggle-btn">
                <span class="archive-cat-ico"><svg width="18" height="18" viewBox="0 0 24 24"><use href="#ci-${cat.slug}"/></svg></span>
                <h2 class="archive-cat-title">${escapeHtml(cat.title)}</h2>
                <span class="archive-cat-pill">${cat.tools.length} tools</span>
                <a href="/category/${cat.slug}/" class="archive-cat-hub-link" title="Open dedicated ${escapeHtml(cat.title)} landing page" onclick="event.stopPropagation()">Hub &rarr;</a>
              </div>
              <p class="archive-cat-desc">${escapeHtml(cat.description)}</p>
            </div>
            <span class="archive-cat-chevron" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24"><use href="#ico-chev"/></svg></span>
          </div>
          <div id="cat-body-${cat.slug}" class="archive-cat-body">
            <div class="archive-table-wrapper">
              <table class="archive-table">
                <thead>
                  <tr>
                    <th>Tool</th>
                    <th>Views</th>
                    <th>Description</th>
                    <th>Pricing</th>
                    <th>Link</th>
                  </tr>
                </thead>
                <tbody>
                  ${cat.tools.map(tool => {
                    const toolBadgesList = (tool.badges && tool.badges.length > 0) ? tool.badges : [tool.primaryBadge];
                    const badgesHtml = toolBadgesList.map(b => {
                      const lb = (b || '').toLowerCase();
                      let bClass = 'badge-freemium';
                      if (lb.includes('open source')) bClass = 'badge-open-source';
                      else if (lb.includes('beta')) bClass = 'badge-beta';
                      else if (lb.includes('freemium')) bClass = 'badge-freemium';
                      else if (lb.includes('free')) bClass = 'badge-free';
                      else if (lb.includes('paid')) bClass = 'badge-paid';
                      return `<span class="badge ${bClass}">${escapeHtml(b)}</span>`;
                    }).join(' ');
                    const rowVisibleWords = new Set((tool.name + ' ' + tool.description + ' ' + toolBadgesList.join(' ')).toLowerCase().split(/\s+/).filter(Boolean));
                    const extraSearchWords = Array.from(new Set(
                      (cat.title + ' ' + tool.slug + ' ' + (tool.websiteLabel || '') + ' ' + (tool.tags || []).join(' ').replace(/-/g, ' ')).toLowerCase().split(/\s+/).filter(w => w && !rowVisibleWords.has(w))
                    )).join(' ');

                    const toolKey = `htmlstatic-${tool.categorySlug}-${tool.slug}`;
                    const toolViews = Number(cachedViewsMap[toolKey]) || 0;

                    return `
                    <tr class="archive-row" data-search="${escapeHtml(extraSearchWords)}">
                      <td><a href="/tools/${tool.categorySlug}/${tool.slug}">${getToolSiteIcon(tool, 18)}${escapeHtml(tool.name)}</a></td>
                      <td><span class="tool-archive-views" data-key="${toolKey}">${toolViews ? toolViews.toLocaleString() : '0'}</span></td>
                      <td>${escapeHtml(tool.description)}</td>
                      <td>${badgesHtml} ${discovery.renderDiscoveryPills(tool, { compact: true })}</td>
                      <td><div style="display:inline-flex; align-items:center; gap:0.4rem;">${renderStackSaveBtn(tool.slug, tool.name)}${discovery.renderVerifiedDot(tool)}<a href="${tool.websiteUrl}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">Link <svg width="14" height="14" viewBox="0 0 24 24"><use href="#ico-ext"/></svg></a></div></td>
                    </tr>`;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </section>`;
      }).join('')}
    </div>
  </div>

  <script>
    const archiveFilters = document.querySelectorAll('.archive-filter');
    const archiveRows = document.querySelectorAll('.archive-row');
    archiveRows.forEach(row => {
      const link = row.querySelector('a[href^="/tools/"]');
      const viewEl = row.querySelector('.tool-archive-views');
      if (link && viewEl && !viewEl.getAttribute('data-key')) {
        viewEl.setAttribute('data-key', 'htmlstatic-' + link.getAttribute('href').slice(7).replace('/', '-'));
      }
    });
    const archiveSections = document.querySelectorAll('.archive-cat-section');
    const archiveSearchInput = document.getElementById('archive-search-input');
    const archiveClearBtn = document.getElementById('archive-search-clear');
    const archiveCountEl = document.getElementById('archive-results-count');
    const archiveNoResultsEl = document.getElementById('archive-no-results');

    let currentFilter = 'all';
    let currentSearch = '';

    function toggleArchiveCategory(slug, forceState) {
      const sec = document.querySelector('.archive-cat-section[data-cat="' + slug + '"]');
      if (!sec) return;
      const isCurrentlyCollapsed = sec.classList.contains('is-collapsed');
      const shouldCollapse = typeof forceState === 'boolean' ? !forceState : !isCurrentlyCollapsed;
      sec.classList.toggle('is-collapsed', shouldCollapse);
      const btn = sec.querySelector('.archive-cat-header');
      if (btn) btn.setAttribute('aria-expanded', shouldCollapse ? 'false' : 'true');
    }

    function toggleAllArchiveCategories(expand) {
      document.querySelectorAll('.archive-cat-section').forEach(sec => {
        sec.classList.toggle('is-collapsed', !expand);
        const btn = sec.querySelector('.archive-cat-header');
        if (btn) btn.setAttribute('aria-expanded', expand ? 'true' : 'false');
      });
    }

    function applyArchiveFilter() {
      let count = 0;
      const q = currentSearch.trim().toLowerCase();
      const qWords = q.split(/[\\s\\-]+/).filter(Boolean);

      if (archiveClearBtn) {
        archiveClearBtn.style.display = q ? 'inline-flex' : 'none';
      }

      const hasActiveSearchOrFilter = qWords.length > 0 || currentFilter !== 'all';

      archiveSections.forEach(section => {
        let secMatches = 0;
        const rows = section.querySelectorAll('.archive-row');
        rows.forEach(row => {
          const badge = (row.cells[3] ? row.cells[3].textContent : '').toLowerCase();
          const searchTxt = (row.getAttribute('data-search') || '') + ' ' + row.textContent.toLowerCase();

          const matchFilter = currentFilter === 'all' || badge.includes(currentFilter.replace('-', ' '));
          // Word-boundary matching so "form" does not match "platform" or "performance"!
          const rowTokens = searchTxt.split(/[\\s\\-_/]+/);
          const matchSearch = qWords.length === 0 || qWords.every(w => {
            return rowTokens.some(t => {
              if (t === w || t === w + 's' || t === w + 'es') return true;
              if (t.startsWith(w) && (w.length >= 4 ? !t.startsWith(w + 'at') : true)) return true;
              return false;
            });
          });

          if (matchFilter && matchSearch) {
            row.style.display = '';
            secMatches++;
            count++;
          } else {
            row.style.display = 'none';
          }
        });

        // Hide category section if 0 matches
        section.style.display = secMatches > 0 ? '' : 'none';

        // Auto-expand matching sections during search/filter so users immediately see their results
        if (hasActiveSearchOrFilter && secMatches > 0) {
          section.classList.remove('is-collapsed');
          const hdr = section.querySelector('.archive-cat-header');
          if (hdr) hdr.setAttribute('aria-expanded', 'true');
        }

        // Update sidebar item opacity without hiding it completely
        const secId = section.getAttribute('id');
        const sideLink = document.querySelector('.archive-cat-link[href="#' + secId + '"]');
        if (sideLink) {
          sideLink.style.opacity = secMatches > 0 ? '1' : '0.45';
        }
      });

      if (archiveNoResultsEl) {
        archiveNoResultsEl.style.display = count === 0 ? 'block' : 'none';
      }

      if (archiveCountEl) {
        if (q) {
          archiveCountEl.innerHTML = 'Showing ' + count + ' of ${uniqueToolsCount} tools matching &ldquo;<strong>' + q.replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</strong>&rdquo; &bull; <a href="/search?q=' + encodeURIComponent(q) + '" style="color:var(--accent); font-weight:600; text-decoration:none;">Switch to Card View &rarr;</a> &bull; <a href="javascript:void(0)" onclick="clearArchiveSearch()" style="color:var(--text-muted); text-decoration:underline;">Show all ${uniqueToolsCount} tools</a>';
        } else if (currentFilter !== 'all') {
          archiveCountEl.innerHTML = 'Showing ' + count + ' ' + currentFilter + ' tools &bull; <a href="javascript:void(0)" onclick="resetArchiveFilters()" style="color:var(--accent); font-weight:600; text-decoration:underline;">Show all ${uniqueToolsCount} tools</a>';
        } else {
          archiveCountEl.textContent = 'Showing all ${uniqueToolsCount} tools across ${categories.length} categories';
        }
      }
    }

    function clearArchiveSearch() {
      if (archiveSearchInput) archiveSearchInput.value = '';
      currentSearch = '';
      try {
        if (window.history && window.history.replaceState && window.location.protocol !== 'file:') {
          const cleanUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
          window.history.replaceState({path: cleanUrl}, '', cleanUrl);
        }
      } catch (err) {
        // Safe failover for file protocol or restricted contexts
      }
      applyArchiveFilter();
    }

    function resetArchiveFilters() {
      currentFilter = 'all';
      archiveFilters.forEach(b => b.classList.toggle('active', b.getAttribute('data-filter') === 'all'));
      clearArchiveSearch();
    }

    archiveFilters.forEach(btn => {
      btn.addEventListener('click', () => {
        archiveFilters.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.getAttribute('data-filter');
        applyArchiveFilter();
      });
    });

    if (archiveSearchInput) {
      archiveSearchInput.addEventListener('input', e => {
        currentSearch = e.target.value;
        applyArchiveFilter();
      });

      archiveSearchInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          const val = archiveSearchInput.value.trim();
          if (val) {
            window.location.href = '/search?q=' + encodeURIComponent(val);
          }
        }
      });

      // Handle ?q= query param: seamlessly transfer to dedicated card search!
      const urlParams = new URLSearchParams(window.location.search);
      const queryParam = urlParams.get('q');
      if (queryParam) {
        window.location.replace('/search?q=' + encodeURIComponent(queryParam));
      }

      document.addEventListener('keydown', e => {
        if ((e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) && document.activeElement !== archiveSearchInput) {
          e.preventDefault();
          archiveSearchInput.focus();
        }
      });
    }

    // Sidebar Category Click: clear search or filter and expand the chosen category so its tools are visible immediately!
    document.querySelectorAll('.archive-cat-link').forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href') || '';
        const slug = href.replace(/^#/, '');
        if (slug) {
          toggleArchiveCategory(slug, true);
        }
        if (currentSearch || currentFilter !== 'all') {
          currentFilter = 'all';
          archiveFilters.forEach(b => b.classList.toggle('active', b.getAttribute('data-filter') === 'all'));
          clearArchiveSearch();
        }
      });
    });

    document.addEventListener('keydown', e => {
      if ((e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) && document.activeElement !== archiveSearchInput) {
        e.preventDefault();
        if (archiveSearchInput) archiveSearchInput.focus();
      }
    });

    // Tool Views Auto-Loader (Instant sessionStorage + Immediate IntersectionObserver + Fast Static Cache + API Fallback)
    const viewCache = new Map();

    function applyViewsMap(viewsMap) {
      if (!viewsMap || typeof viewsMap !== 'object') return;
      try {
        const existing = JSON.parse(sessionStorage.getItem('staticstack_tool_views') || '{}');
        Object.assign(existing, viewsMap);
        sessionStorage.setItem('staticstack_tool_views', JSON.stringify(existing));
      } catch (e) {}

      document.querySelectorAll('.tool-archive-views[data-key]').forEach(el => {
        const key = el.getAttribute('data-key');
        if (viewsMap[key] !== undefined) {
          const val = Number(viewsMap[key]) || 0;
          const formatted = val.toLocaleString();
          viewCache.set(key, formatted);
          const numEl = el.querySelector('.view-count-num') || el;
          numEl.textContent = formatted;
          el.setAttribute('data-fetched', 'true');
        }
      });
    }

    // 1. Immediately apply any views already saved in sessionStorage (0ms instant display)
    try {
      const saved = sessionStorage.getItem('staticstack_tool_views');
      if (saved) {
        applyViewsMap(JSON.parse(saved));
      }
    } catch (e) {}

    // 2. Direct CountAPI Queue
    const viewQueue = [];
    let activeWorkers = 0;
    const MAX_WORKERS = 4;

    function processViewQueue() {
      if (activeWorkers >= MAX_WORKERS || viewQueue.length === 0) return;
      activeWorkers++;
      const item = viewQueue.shift();
      const key = item.key;
      const el = item.el;

      if (viewCache.has(key)) {
        const numEl = el.querySelector('.view-count-num') || el;
        numEl.textContent = viewCache.get(key);
        activeWorkers--;
        setTimeout(processViewQueue, 10);
        return;
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);

      fetch('/community/api?action=tool-view&key=' + encodeURIComponent(key) + '&hit=0', { signal: controller.signal })
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          clearTimeout(timeoutId);
          const raw = data && data.value !== undefined ? Number(data.value) : 0;
          const val = (!isNaN(raw) && raw >= 0) ? raw : 0;
          const formatted = val.toLocaleString();
          viewCache.set(key, formatted);
          try {
            const saved = JSON.parse(sessionStorage.getItem('staticstack_tool_views') || '{}');
            saved[key] = val;
            sessionStorage.setItem('staticstack_tool_views', JSON.stringify(saved));
          } catch (e) {}
          const numEl = el.querySelector('.view-count-num') || el;
          numEl.textContent = formatted;
        })
        .catch(() => {
          clearTimeout(timeoutId);
          const numEl = el.querySelector('.view-count-num') || el;
          if (numEl.textContent === '--') numEl.textContent = '0';
        })
        .finally(() => {
          activeWorkers--;
          setTimeout(processViewQueue, 20);
        });
    }

    function queueViewFetch(el) {
      if (!el || el.getAttribute('data-fetched') === 'true') return;
      el.setAttribute('data-fetched', 'true');
      const key = el.getAttribute('data-key');
      if (key) {
        viewQueue.push({ el: el, key: key });
        processViewQueue();
      }
    }

    // 3. Immediately start observing all visible rows on screen (zero delay!)
    function initViewObserver() {
      if ('IntersectionObserver' in window) {
        const viewObserver = new IntersectionObserver((entries, obs) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              obs.unobserve(entry.target);
              queueViewFetch(entry.target);
            }
          });
        }, { rootMargin: '350px 0px' });

        document.querySelectorAll('.tool-archive-views[data-key]').forEach(el => {
          if (el.getAttribute('data-fetched') !== 'true') {
            viewObserver.observe(el);
          }
        });
      } else {
        document.querySelectorAll('.tool-archive-views[data-key]').forEach(el => {
          queueViewFetch(el);
        });
      }
    }

    // 4. Fast static JSON batch loader + API fallback in background
    function loadArchiveBatchViews() {
      const tryFetch = function(url) {
        const ctrl = new AbortController();
        const tid = setTimeout(function() { ctrl.abort(); }, 2500);
        return fetch(url, { signal: ctrl.signal })
          .then(function(res) {
            clearTimeout(tid);
            return res.ok ? res.json() : null;
          })
          .catch(function() {
            clearTimeout(tid);
            return null;
          });
      };

      tryFetch('/asset/json/tool-views-cache.json')
        .then(function(data) {
          if (data && typeof data === 'object' && Object.keys(data).length > 0) {
            applyViewsMap(data.views || data);
            return true;
          }
          return tryFetch('/community/api?action=tool-views');
        })
        .then(function(data) {
          if (data && data !== true && data.views && Object.keys(data.views).length > 0) {
            applyViewsMap(data.views);
          }
        })
        .catch(function() {});

      // Refresh Top Viewed Tools in archive sidebar
      tryFetch('/community/api?action=top-tools')
        .then(function(data) {
          if (!data || !Array.isArray(data.top_tools) || !data.top_tools.length) return;
          const listEl = document.getElementById('archive-top-tools-list');
          if (!listEl) return;
          listEl.innerHTML = data.top_tools.slice(0, 4).map(function(t) {
            var icon = t.iconSvg || '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>';
            var v = Number(t.views || 0);
            var vText = v === 1 ? '1 view' : v.toLocaleString() + ' views';
            var link = t.url.startsWith('/') ? t.url : '/' + t.url;
            return '<a href="' + link + '" class="sidebar-tool-card" title="' + t.name + '">' +
              '<span class="sidebar-tool-icon">' + icon + '</span>' +
              '<div class="sidebar-tool-info">' +
                '<div class="sidebar-tool-name">' +
                  '<span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:140px;">' + t.name + '</span>' +
                  '<span class="badge" style="font-size:0.65rem; padding:0.12rem 0.45rem; background:var(--accent-light); color:var(--accent); border:1px solid rgba(37,99,235,0.18); display:inline-flex; align-items:center; gap:0.25rem; font-variant-numeric:tabular-nums; font-weight:600; white-space:nowrap;">' +
                    '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>' +
                    '<span>' + vText + '</span>' +
                  '</span>' +
                '</div>' +
                '<div class="sidebar-tool-desc">' + (t.desc || t.description || '') + '</div>' +
              '</div>' +
            '</a>';
          }).join('');
        })
        .catch(function() {});
    }

    // Execute immediately on load
    initViewObserver();
    loadArchiveBatchViews();

    // Auto-refresh when navigating back via browser history or switching tabs (bfcache support)
    window.addEventListener('pageshow', function(e) {
      initViewObserver();
      loadArchiveBatchViews();
    });
    document.addEventListener('visibilitychange', function() {
      if (document.visibilityState === 'visible') {
        loadArchiveBatchViews();
      }
    });
  </script>
`;

return renderLayout({
  title: `Master Archive - ${uniqueToolsCount}+ Static Website Tools | StaticStack`,
  description: `Explore the complete directory of ${uniqueToolsCount} curated tools across ${categories.length} static website categories with our expanded navigation sidebar.`,
  currentNav: 'archive',
  rootPath: '/',
  canonicalUrl: 'https://www.staticstack.app/archive',
  ogImage: 'https://www.staticstack.app/archive/og-archive.webp',
  miniHero: {
    breadcrumbs: [
      { label: 'Home', url: '/' },
      { label: 'Archive', url: '/archive' }
    ],
    icon: ICONS.archive,
    title: 'Master Directory',
    subtext: `Complete catalog of all ${uniqueToolsCount} tools across ${categories.length} categories for static websites. Filter by pricing or jump directly to any category section.`
  },
  content: archiveContent
});
}

function getSearchHtml(ctx) {
  const {
    ROOT_DIR, fs, path, marked, ICONS, CATEGORY_ICONS, escapeHtml, renderStackSaveBtn,
    renderSidebarDonationWidget, categories, allTools, uniqueToolsCount, getToolSiteIcon,
    getRandomTools, renderLayout, cachedViewsMap, cachedLikesMap, initialTotalLikes, discovery, blogPosts
  } = ctx;
const searchPageContent = `
  <section style="padding:0 0 1.5rem;">
    <div style="max-width:820px; margin:0 auto; text-align:center;">
      <!-- Centered Default Search Bar -->
      <div style="max-width:640px; width:100%; margin:0 auto 1.5rem;">
        ${renderSearchBar({
          inputId: 'search-page-input',
          clearId: 'search-page-clear',
          clearOnClick: 'event.stopPropagation();',
          placeholder: `Search ${uniqueToolsCount}+ static tools by name, description, keyword...`,
          autofocus: true,
          spellcheck: false,
          buttonType: 'button',
          buttonOnClick: "var el=document.getElementById('search-page-input');if(el){el.dispatchEvent(new Event('input',{bubbles:true}));el.focus();}"
        })}
      </div>

      <!-- Common Needs Pills (Google Support Pyramid Layout with Flat SVGs) -->
      <div id="search-suggestions-section" class="gs-common-wrap" style="margin-top:0.5rem;">
        <div class="gs-common-title">Popular features to add to your site:</div>

        <div class="gs-pills-pyramid">
          <div class="gs-pills-row">
            <button type="button" class="gs-pill" onclick="window.setSearchPageQuery('contact form')">
              <span class="gs-pill-ico" style="background:var(--accent-light); color:var(--accent);">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
              </span>
              <span>Add a contact form to a static site</span>
            </button>
            <button type="button" class="gs-pill" onclick="window.setSearchPageQuery('hosting')">
              <span class="gs-pill-ico" style="background:var(--accent-light); color:var(--accent);">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"></path></svg>
              </span>
              <span>Host &amp; deploy a static site for free</span>
            </button>
          </div>

          <div class="gs-pills-row">
            <button type="button" class="gs-pill" onclick="window.setSearchPageQuery('authentication')">
              <span class="gs-pill-ico" style="background:var(--accent-light); color:var(--accent);">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
              </span>
              <span>Add user login &amp; authentication</span>
            </button>
            <button type="button" class="gs-pill" onclick="window.setSearchPageQuery('cms')">
              <span class="gs-pill-ico" style="background:var(--accent-light); color:var(--accent);">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
              </span>
              <span>Manage content with a Headless CMS</span>
            </button>
          </div>

          <div class="gs-pills-row">
            <button type="button" class="gs-pill" onclick="window.setSearchPageQuery('comments')">
              <span class="gs-pill-ico" style="background:var(--accent-light); color:var(--accent);">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
              </span>
              <span>Add comments, community, or live chat</span>
            </button>
            <button type="button" class="gs-pill" onclick="window.setSearchPageQuery('payments')">
              <span class="gs-pill-ico" style="background:var(--accent-light); color:var(--accent);">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>
              </span>
              <span>Accept payments &amp; e-commerce</span>
            </button>
          </div>
        </div>

        <button type="button" id="gs-explore-toggle" class="gs-explore-btn" onclick="window.toggleSearchTopics()" aria-expanded="false">
          <svg id="gs-explore-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="transition:transform 0.2s ease;">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
          <span>Explore other topics</span>
        </button>

        <div id="gs-topics-drawer" class="gs-topics-drawer" style="display:none;">
          <div class="gs-topics-grid">
            ${categories.map(cat => `
              <button type="button" class="gs-topic-chip" onclick="window.setSearchPageQuery('${escapeHtml(cat.title)}')">
                <span>${escapeHtml(cat.title)}</span>
                <span class="gs-topic-count">${cat.tools.length}</span>
              </button>
            `).join('')}
          </div>
          <div style="margin-top:1.25rem; display:flex; justify-content:center; gap:0.75rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary btn-sm" onclick="window.showAllSearchTools()">
              Show all ${uniqueToolsCount} tools below &darr;
            </button>
            <a href="/archive" class="btn btn-secondary btn-sm">
              Open Master Archive &rarr;
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Live Results Container Directly Below Search -->
  <div id="search-results-section" class="container" style="max-width:1120px; margin:0 auto; padding-bottom:4.5rem; display:none;">
    <!-- Category Spotlight Highlight Banner -->
    <div id="search-cat-spotlight" style="display:none;"></div>

    <!-- Search Results Status & Count -->
    <div class="gs-results-bar">
      <div id="search-page-counter" style="font-size:0.95rem; color:var(--text-muted);">
        Showing matching tools
      </div>
      <div style="display:flex; align-items:center; gap:1rem; font-size:0.85rem;">
        <button type="button" onclick="window.clearSearchPageQuery()" style="background:none; border:none; color:var(--accent); font-weight:600; cursor:pointer; padding:0;">
          &larr; Back to common topics
        </button>
        <span style="color:var(--border-color);">|</span>
        <a href="/archive" style="color:var(--text-subtle); font-weight:500; text-decoration:none;">Master Archive &rarr;</a>
      </div>
    </div>

    <!-- Search Results Cards Grid -->
    <div id="search-page-results" class="search-results-grid"></div>
  </div>
`;

const renderedSearchPage = renderLayout({
  title: 'Search Tools & APIs | StaticStack',
  description: `What tool do you need for your static website? Search ${uniqueToolsCount}+ curated static web tools, APIs, form backends, auth providers, and Jamstack services.`,
  currentNav: 'search',
  rootPath: '/',
  canonicalUrl: 'https://www.staticstack.app/search',
  showPreFooter: true,
  miniHero: {
    breadcrumbs: [
      { label: 'Home', url: '/' },
      { label: 'Search', url: '/search' }
    ],
    icon: ICONS.search,
    title: 'Search StaticStack',
    subtext: `What tool do you need for your static website? Search ${uniqueToolsCount}+ curated tools, APIs, form backends, auth providers, and Jamstack services.`,
    actions: `
      <a href="/archive" class="btn btn-secondary btn-sm">
        ${ICONS.compass} Master Archive
      </a>
    `
  },
  content: searchPageContent
});

return renderedSearchPage;
}

function getSubmitHtml(ctx) {
  const {
    ROOT_DIR, fs, path, marked, ICONS, CATEGORY_ICONS, escapeHtml, renderStackSaveBtn,
    renderSidebarDonationWidget, categories, allTools, uniqueToolsCount, getToolSiteIcon,
    getRandomTools, renderLayout, cachedViewsMap, cachedLikesMap, initialTotalLikes, discovery, blogPosts
  } = ctx;
const submitContent = `
  <div class="submit-layout" style="display:grid; grid-template-columns: 3fr 2fr; gap:2.5rem; align-items:start; margin-bottom: 5.5rem;">
    <!-- Form Card -->
    <div class="submit-card" style="background:var(--bg-surface); border:1px solid var(--border-color); border-radius:var(--radius-lg); padding:2.25rem; box-shadow:var(--shadow-card); margin-bottom: 2rem;">
      <h2 style="font-size:1.35rem; font-weight:700; margin-bottom:0.5rem;">Propose a Tool or Service</h2>
      <p style="color:var(--text-muted); font-size:0.95rem; margin-bottom:1.5rem;">
        Fill out the details below. Clicking <strong>"Continue to GitHub"</strong> will securely pre-fill an issue template on our official repository.
      </p>

      <form id="submission-form" onsubmit="handleFormSubmit(event)" style="margin-bottom: 1rem;">
        <div style="margin-bottom:1.25rem;">
          <label style="display:block; font-size:0.875rem; font-weight:600; margin-bottom:0.4rem;" for="tool-name">Tool or Service Name *</label>
          <input type="text" id="tool-name" required placeholder="e.g. Bootstrap Studio, Pagefind, Reflow" style="width:100%; padding:0.65rem 0.85rem; border:1px solid var(--border-color); border-radius:var(--radius-md); font-family:inherit; font-size:0.95rem; background:var(--bg-body); color:var(--text-main);">
        </div>

        <div style="margin-bottom:1.25rem;">
          <label style="display:block; font-size:0.875rem; font-weight:600; margin-bottom:0.4rem;" for="website-url">Official HTTPS Website URL *</label>
          <input type="url" id="website-url" required placeholder="https://example.com/" style="width:100%; padding:0.65rem 0.85rem; border:1px solid var(--border-color); border-radius:var(--radius-md); font-family:inherit; font-size:0.95rem; background:var(--bg-body); color:var(--text-main);">
          <span style="font-size:0.75rem; color:var(--text-subtle); display:block; margin-top:0.25rem;">Must be an official HTTPS link with zero affiliate or referral codes.</span>
        </div>

        <div style="margin-bottom:1.25rem;">
          <label style="display:block; font-size:0.875rem; font-weight:600; margin-bottom:0.4rem;" for="tool-category">Suggested Category *</label>
          <select id="tool-category" required style="width:100%; padding:0.65rem 0.85rem; border:1px solid var(--border-color); border-radius:var(--radius-md); font-family:inherit; font-size:0.95rem; background:var(--bg-body); color:var(--text-main);">
            <option value="" disabled selected>-- Select a Toolkit Category --</option>
            ${categories.map(c => `<option value="${escapeHtml(c.title)}">${escapeHtml(c.title)}</option>`).join('')}
          </select>
        </div>

        <div style="margin-bottom:1.25rem;">
          <label style="display:block; font-size:0.875rem; font-weight:600; margin-bottom:0.4rem;" for="pricing-model">Pricing / License Model *</label>
          <select id="pricing-model" required style="width:100%; padding:0.65rem 0.85rem; border:1px solid var(--border-color); border-radius:var(--radius-md); font-family:inherit; font-size:0.95rem; background:var(--bg-body); color:var(--text-main);">
            <option value="" disabled selected>-- Select Pricing Model --</option>
            <option value="Open Source">Open Source (Public source code)</option>
            <option value="Free">Completely Free (100% free with zero payment requirements)</option>
            <option value="Freemium">Freemium (Generous free tier with optional paid plans)</option>
            <option value="Paid">Commercial / Paid Only</option>
          </select>
        </div>

        <div style="margin-bottom:1.25rem;">
          <label style="display:block; font-size:0.875rem; font-weight:600; margin-bottom:0.4rem;" for="tool-description">Short Description *</label>
          <textarea id="tool-description" required rows="2" placeholder="Brief 1-2 sentence description explaining what the tool does..." style="width:100%; padding:0.65rem 0.85rem; border:1px solid var(--border-color); border-radius:var(--radius-md); font-family:inherit; font-size:0.95rem; background:var(--bg-body); color:var(--text-main); line-height:1.5;"></textarea>
        </div>

        <div style="margin-bottom:1.75rem;">
          <label style="display:block; font-size:0.875rem; font-weight:600; margin-bottom:0.4rem;" for="static-value">How does it help Static Websites? *</label>
          <textarea id="static-value" required rows="2" placeholder="Explain how developers integrate it with static HTML/JS without running backend servers..." style="width:100%; padding:0.65rem 0.85rem; border:1px solid var(--border-color); border-radius:var(--radius-md); font-family:inherit; font-size:0.95rem; background:var(--bg-body); color:var(--text-main); line-height:1.5;"></textarea>
        </div>

        <button type="submit" class="btn btn-primary" style="width:100%;">
          Continue to GitHub Issue Template ${ICONS.arrowRight}
        </button>
      </form>
    </div>

    <!-- Right Column: Criteria -->
    <div class="submit-info-card" style="background:var(--bg-surface); border:1px solid var(--border-color); border-radius:var(--radius-lg); padding:2rem; box-shadow:var(--shadow-card);">
      <h3 style="font-size:1.2rem; font-weight:700; margin-bottom:1rem;">Inclusion Guidelines</h3>
      <ul style="padding-left:1.25rem; font-size:0.9rem; line-height:1.7; color:var(--text-muted); display:flex; flex-direction:column; gap:0.5rem;">
        <li><strong>Relevant to Static Frontends</strong>: Must enhance HTML, CSS, and JS sites without requiring a traditional backend server.</li>
        <li><strong>Zero Affiliate Links</strong>: Direct official links only. Referrals or promotional campaign parameters are rejected.</li>
        <li><strong>Working &amp; Maintained</strong>: Tools must be actively developed and reliable. Discontinued or broken tools will not be accepted.</li>
        <li><strong>Quality Over Quantity</strong>: We aim to provide the best tools in each category rather than an unfiltered directory.</li>
      </ul>

      <div style="margin-top:2rem; padding-top:1.5rem; border-top:1px solid var(--border-color);">
        <h4 style="font-size:1rem; font-weight:700; margin-bottom:0.5rem;">Prefer opening a Pull Request?</h4>
        <p style="font-size:0.875rem; color:var(--text-muted); line-height:1.6; margin-bottom:1rem;">
          You can edit <code>README.md</code> directly and submit a PR with your proposed addition.
        </p>
        <a href="/contribute" class="btn btn-secondary btn-sm">Read Contributing Guide →</a>
      </div>
    </div>
  </div>

  <script>
    function handleFormSubmit(e) {
      e.preventDefault();
      const name = document.getElementById('tool-name').value.trim();
      const url = document.getElementById('website-url').value.trim();
      const category = document.getElementById('tool-category').value;
      const pricing = document.getElementById('pricing-model').value;
      const desc = document.getElementById('tool-description').value.trim();
      const value = document.getElementById('static-value').value.trim();

      const issueTitle = encodeURIComponent(\`Add tool: \${name}\`);
      const body = encodeURIComponent(
        \`### Tool Name\\n\${name}\\n\\n\` +
        \`### Official Website URL\\n\${url}\\n\\n\` +
        \`### Category\\n\${category}\\n\\n\` +
        \`### Pricing / License\\n\${pricing}\\n\\n\` +
        \`### Description\\n\${desc}\\n\\n\` +
        \`### How It Integrates with Static Websites\\n\${value}\\n\\n\` +
        \`### Checklist\\n- [x] I confirmed this link is the official website with zero affiliate parameters.\\n- [x] The tool is actively maintained and supports static web frontends.\`
      );

      const targetUrl = \`https://github.com/E6WeB/htmlstatic/issues/new?title=\${issueTitle}&body=\${body}\`;
      window.open(targetUrl, '_blank');
    }
  </script>
`;

return renderLayout({
  title: 'Submit a Static Website Tool or API Service | StaticStack',
  description: 'Propose a new static website tool, API, or service to include in the StaticStack directory.',
  currentNav: 'submit',
  rootPath: '/',
  canonicalUrl: 'https://www.staticstack.app/submit',
  ogImage: 'https://www.staticstack.app/submit/og-submit.webp',
  miniHero: {
    breadcrumbs: [
      { label: 'Home', url: '/' },
      { label: 'Submit a Tool', url: '/submit' }
    ],
    icon: ICONS.plusCircle,
    title: 'Submit a Tool',
    subtext: 'StaticStack is 100% community-curated and maintained on GitHub. Submissions are processed through <strong>GitHub Issues</strong> to ensure transparency, security, and spam prevention.'
  },
  content: submitContent
});
}

function getContributeHtml(ctx) {
  const {
    ROOT_DIR, fs, path, marked, ICONS, CATEGORY_ICONS, escapeHtml, renderStackSaveBtn,
    renderSidebarDonationWidget, categories, allTools, uniqueToolsCount, getToolSiteIcon,
    getRandomTools, renderLayout, cachedViewsMap, cachedLikesMap, initialTotalLikes, discovery, blogPosts
  } = ctx;
const contributingMd = fs.readFileSync(path.join(ROOT_DIR, 'contribute', 'CONTRIBUTING.md'), 'utf8');
const renderedContributing = marked.parse(contributingMd).replace(/^\s*<h1[^>]*>[\s\S]*?<\/h1>\s*/i, '');

const contributeContent = `
  <div class="markdown-body">
    ${renderedContributing}
  </div>
`;

return renderLayout({
  title: 'Contributing Guide - Static Website Toolkit',
  description: 'Learn how to contribute new tools, report updates, and submit pull requests to the Static Website Toolkit.',
  currentNav: 'contribute',
  rootPath: '/',
  canonicalUrl: 'https://www.staticstack.app/contribute',
  miniHero: {
    breadcrumbs: [
      { label: 'Home', url: '/' },
      { label: 'Contributing Guide', url: '/contribute' }
    ],
    icon: ICONS.gitPullRequest,
    title: 'Contributing Guide',
    subtext: 'Thank you for helping keep the Static Website Toolkit accurate, comprehensive, and valuable! Learn how to propose tools, improve docs, or open pull requests.',
    actions: `
      <a href="/submit" class="btn btn-primary btn-sm">Use Web Submit Form →</a>
      <a href="https://github.com/E6WeB/htmlstatic/issues" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">
        GitHub Issues ${ICONS.external}
      </a>
      <a href="https://github.com/E6WeB/htmlstatic" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">
        ${ICONS.github} View Repository
      </a>
    `
  },
  content: contributeContent
});
}

function getThankyouHtml(ctx) {
  const {
    ROOT_DIR, fs, path, marked, ICONS, CATEGORY_ICONS, escapeHtml, renderStackSaveBtn,
    renderSidebarDonationWidget, categories, allTools, uniqueToolsCount, getToolSiteIcon,
    getRandomTools, renderLayout, cachedViewsMap, cachedLikesMap, initialTotalLikes, discovery, blogPosts
  } = ctx;
const thankYouMd = fs.readFileSync(path.join(ROOT_DIR, 'thankyou', 'THANKYOU.md'), 'utf8');
const renderedThankYou = marked.parse(thankYouMd).replace(/^\s*<h1[^>]*>[\s\S]*?<\/h1>\s*/i, '');

const thankYouContent = `
  <div class="tool-page-layout" style="padding: 0 0 2.5rem;">
    <div class="tool-page-main">
      <div class="markdown-body thankyou-markdown">
        ${renderedThankYou}
      </div>
    </div>

    ${renderPostSidebar({ allTools, cachedViewsMap, getToolSiteIcon, rootPath: '/' })}
  </div>
`;

return renderLayout({
  title: 'Thank You & Credits - Static Website Toolkit',
  description: 'Special thanks to the contributors, maintainers, and community behind Static Website Toolkit.',
  currentNav: 'thankyou',
  rootPath: '/',
  canonicalUrl: 'https://www.staticstack.app/thankyou',
  miniHero: {
    breadcrumbs: [
      { label: 'Home', url: '/' },
      { label: 'Thank You & Credits', url: '/thankyou' }
    ],
    icon: ICONS.heart,
    title: 'Thank You & Credits',
    subtext: 'Recognizing the community, contributors, and tool creators who make modern static websites exceptional.',
    actions: `
      <a href="https://github.com/E6WeB/htmlstatic" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">
        ${ICONS.github} GitHub Repository ${ICONS.external}
      </a>
    `
  },
  content: thankYouContent
});
}

function getContactHtml(ctx) {
  const {
    ROOT_DIR, fs, path, marked, ICONS, CATEGORY_ICONS, escapeHtml, renderStackSaveBtn,
    renderSidebarDonationWidget, categories, allTools, uniqueToolsCount, getToolSiteIcon,
    getRandomTools, renderLayout, cachedViewsMap, cachedLikesMap, initialTotalLikes, discovery, blogPosts
  } = ctx;
  const contactMd = fs.readFileSync(path.join(ROOT_DIR, 'contact', 'CONTACT.md'), 'utf8');
  const renderedContactMd = marked.parse(contactMd).replace(/^\s*<h1[^>]*>[\s\S]*?<\/h1>\s*/i, '');

const contactContent = `
  <div class="tool-page-layout" style="padding: 0 0 2.5rem;">
    <div class="tool-page-main">
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:1.5rem; margin-bottom:2.25rem;">
      <!-- Facebook Group Card -->
      <div style="background:var(--bg-surface); border:1px solid var(--border-color); border-radius:var(--radius-lg); padding:2rem; box-shadow:var(--shadow-card); display:flex; flex-direction:column; justify-content:space-between;">
        <div>
          <div style="display:inline-flex; align-items:center; gap:0.5rem; padding:0.35rem 0.8rem; background:rgba(24, 119, 242, 0.1); color:#1877f2; border:1px solid rgba(24, 119, 242, 0.25); border-radius:var(--radius-full); font-size:0.8rem; font-weight:700; margin-bottom:1.15rem;">
            ${ICONS.facebook}
            <span>Facebook Community</span>
          </div>
          <h2 style="font-size:1.45rem; font-weight:800; color:var(--text-main); margin-bottom:0.65rem;">Connect in Our Facebook Group</h2>
          <p style="font-size:0.95rem; color:var(--text-muted); line-height:1.6; margin-bottom:1.5rem;">
            Join our official Facebook group to message the maintainer directly, share your static website builds, ask questions, and connect with fellow developers.
          </p>
        </div>
        <div style="display:flex; flex-direction:column; gap:0.75rem;">
          <a href="https://www.facebook.com/groups/staticshark" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="justify-content:center; width:100%;">
            ${ICONS.facebook}
            <span>StaticStack Official Group</span>
            ${ICONS.external}
          </a>
          <a href="/community" class="btn btn-secondary" style="justify-content:center; width:100%;">
            ${ICONS.comments}
            <span>Visit On-Site Community Forum</span>
            ${ICONS.arrowRight}
          </a>
        </div>
      </div>

      <!-- GitHub Point of Contact Card -->
      <div style="background:var(--bg-surface); border:1px solid var(--border-color); border-radius:var(--radius-lg); padding:2rem; box-shadow:var(--shadow-card); display:flex; flex-direction:column; justify-content:space-between;">
        <div>
          <div style="display:inline-flex; align-items:center; gap:0.5rem; padding:0.35rem 0.8rem; background:var(--accent-light); color:var(--accent); border:1px solid var(--accent-border); border-radius:var(--radius-full); font-size:0.8rem; font-weight:700; margin-bottom:1.15rem;">
            ${ICONS.github}
            <span>GitHub Point of Contact</span>
          </div>
          <h2 style="font-size:1.45rem; font-weight:800; color:var(--text-main); margin-bottom:0.65rem;">Reach Out on GitHub</h2>
          <p style="font-size:0.95rem; color:var(--text-muted); line-height:1.6; margin-bottom:1.5rem;">
            Have a question about the catalog, spotted a broken link, or want to collaborate on the codebase? Reach us directly on GitHub via Discussions or Issues.
          </p>
        </div>
        <div style="display:flex; flex-direction:column; gap:0.75rem;">
          <a href="https://github.com/E6WeB/htmlstatic/discussions" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="justify-content:center; width:100%;">
            ${ICONS.github}
            <span>Open a GitHub Discussion</span>
            ${ICONS.external}
          </a>
          <a href="https://github.com/E6WeB/htmlstatic/issues" target="_blank" rel="noopener noreferrer" class="btn btn-secondary" style="justify-content:center; width:100%;">
            ${ICONS.github}
            <span>Report an Issue on GitHub</span>
            ${ICONS.external}
          </a>
        </div>
      </div>
    </div>

      <!-- Contact Form Card -->
      <section aria-labelledby="contact-form-heading" style="background:var(--bg-surface); border:1px solid var(--border-color); border-radius:var(--radius-lg); padding:2rem; box-shadow:var(--shadow-card); margin-bottom:2.25rem;">
        <div style="display:inline-flex; align-items:center; gap:0.5rem; padding:0.35rem 0.8rem; background:var(--accent-light); color:var(--accent); border:1px solid var(--accent-border); border-radius:var(--radius-full); font-size:0.8rem; font-weight:700; margin-bottom:1.15rem;">
          ${ICONS.mail}
          <span>Direct Message</span>
        </div>
        <h2 id="contact-form-heading" style="font-size:1.45rem; font-weight:800; color:var(--text-main); margin-bottom:0.5rem;">Send Us a Message</h2>
        <p style="font-size:0.95rem; color:var(--text-muted); line-height:1.6; margin-bottom:1.5rem;">
          Have a question, partnership inquiry, or feedback you'd prefer to send privately? Fill out the form below and we'll get back to you by email.
        </p>

        <style>
          .contact-form-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
            gap: 1.15rem;
          }
          .contact-field {
            display: flex;
            flex-direction: column;
            gap: 0.35rem;
            margin-block-end: 1.15rem;
          }
          .contact-field label {
            font-size: 0.875rem;
            font-weight: 600;
            color: var(--text-main);
          }
          .contact-field .field-hint {
            font-size: 0.8rem;
            color: var(--text-subtle);
          }
          .contact-field input,
          .contact-field select,
          .contact-field textarea {
            width: 100%;
            box-sizing: border-box;
            padding: 0.7rem 0.9rem;
            min-height: 48px;
            border: 1px solid var(--border-color);
            border-radius: var(--radius-md);
            font: inherit;
            font-size: max(1rem, 1em);
            background: var(--bg-body);
            color: var(--text-main);
            transition: border-color 0.15s ease, box-shadow 0.15s ease;
          }
          .contact-field textarea {
            min-height: 132px;
            line-height: 1.55;
            resize: vertical;
          }
          .contact-field input:focus-visible,
          .contact-field select:focus-visible,
          .contact-field textarea:focus-visible {
            outline: 3px solid var(--accent);
            outline-offset: 2px;
          }
          .contact-field :is(input, select, textarea):is(:user-invalid, .user-invalid-fallback) {
            border-color: #d93025;
          }
          .contact-field .error-msg {
            display: none;
            color: #d93025;
            font-size: 0.85rem;
            font-weight: 500;
            margin-top: 0.15rem;
          }
          .contact-field :is(input, select, textarea):is(:user-invalid, .user-invalid-fallback) ~ .error-msg {
            display: block;
          }
          .contact-hp-field {
            position: absolute !important;
            clip-path: inset(50%) !important;
            overflow: hidden !important;
            width: 1px !important;
            height: 1px !important;
            margin: -1px !important;
            padding: 0 !important;
            border: 0 !important;
            white-space: nowrap !important;
          }
          .contact-status-banner {
            display: none;
            padding: 0.9rem 1rem;
            border-radius: var(--radius-md);
            font-size: 0.925rem;
            line-height: 1.5;
            margin-bottom: 1.25rem;
          }
          .contact-status-banner.is-visible {
            display: block;
          }
          .contact-status-banner.is-error {
            background: rgba(217, 48, 37, 0.1);
            border: 1px solid rgba(217, 48, 37, 0.35);
            color: #d93025;
          }
          .contact-status-banner.is-success {
            background: rgba(24, 128, 56, 0.1);
            border: 1px solid rgba(24, 128, 56, 0.35);
            color: #188038;
          }
          .visually-hidden:where(:not(:focus-within, :active)) {
            position: absolute !important;
            clip-path: inset(50%) !important;
            overflow: hidden !important;
            width: 1px !important;
            height: 1px !important;
            margin: -1px !important;
            padding: 0 !important;
            border: 0 !important;
            white-space: nowrap !important;
          }
          .contact-submit-row {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
            gap: 1rem;
          }
          .contact-submit-row .cf-turnstile {
            flex: 0 0 auto;
          }
          .contact-submit-row #contact-submit-btn {
            flex: 1 1 180px;
            min-height: 48px;
            justify-content: center;
          }
        </style>

        <div id="contact-status" class="contact-status-banner" role="status" aria-live="polite" tabindex="-1"></div>

        <form id="contact-form" action="/api/contact" method="POST" aria-labelledby="contact-form-heading">
          <!-- Anti-spam honeypot & time-trap -->
          <div class="contact-hp-field" aria-hidden="true">
            <label for="contact-botcheck">Leave this field empty</label>
            <input type="text" id="contact-botcheck" name="botcheck" tabindex="-1" autocomplete="off">
          </div>
          <input type="hidden" id="form_loaded_at" name="form_loaded_at" value="">

          <div class="contact-form-grid">
            <div class="contact-field">
              <label for="contact-first-name">First Name <span aria-hidden="true">*</span></label>
              <input type="text" id="contact-first-name" name="name" required autocomplete="given-name" enterkeyhint="next" data-error="contact-first-name-error">
              <div id="contact-first-name-error" class="error-msg">Please enter your first name.</div>
            </div>

            <div class="contact-field">
              <label for="contact-last-name">Last Name</label>
              <input type="text" id="contact-last-name" name="name_2" autocomplete="family-name" enterkeyhint="next">
            </div>
          </div>

          <div class="contact-form-grid">
            <div class="contact-field">
              <label for="contact-email">Email Address <span aria-hidden="true">*</span></label>
              <span id="contact-email-hint" class="field-hint">Format: you@example.com</span>
              <input type="email" id="contact-email" name="email" required autocomplete="email" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="next" aria-describedby="contact-email-hint" data-error="contact-email-error">
              <div id="contact-email-error" class="error-msg">Please enter a valid email address (e.g. you@example.com).</div>
            </div>

            <div class="contact-field">
              <label for="contact-phone">Phone Number <span aria-hidden="true">*</span></label>
              <span id="contact-phone-hint" class="field-hint">Format: +1 (555) 000-0000</span>
              <input type="tel" id="contact-phone" name="phone" required autocomplete="tel" minlength="7" maxlength="20" pattern="[0-9+\-\s().]{7,20}" enterkeyhint="next" aria-describedby="contact-phone-hint" data-error="contact-phone-error">
              <div id="contact-phone-error" class="error-msg">Please enter a valid phone number (at least 7 digits).</div>
            </div>
          </div>

          <div class="contact-field">
            <label for="contact-subject">Subject <span aria-hidden="true">*</span></label>
            <select id="contact-subject" name="choice" required data-error="contact-subject-error">
              <option value="" disabled selected>-- Select a Topic --</option>
              <option value="General Inquiry">General Inquiry</option>
              <option value="Tool Submission / Update">Tool Submission / Update</option>
              <option value="Partnership / Sponsorship">Partnership / Sponsorship</option>
              <option value="Bug / Broken Link Report">Bug / Broken Link Report</option>
              <option value="Other">Other</option>
            </select>
            <div id="contact-subject-error" class="error-msg">Please select a subject for your message.</div>
          </div>

          <div class="contact-field" style="margin-block-end: 1.5rem;">
            <label for="contact-message">Message <span aria-hidden="true">*</span></label>
            <span id="contact-message-hint" class="field-hint">Minimum 10 characters.</span>
            <textarea id="contact-message" name="message" rows="5" required minlength="10" aria-describedby="contact-message-hint" data-error="contact-message-error"></textarea>
            <div id="contact-message-error" class="error-msg">Please enter a message of at least 10 characters.</div>
          </div>

          <div class="contact-submit-row">
            <div class="cf-turnstile" data-sitekey="0x4AAAAAAGoKjBvzlxjf3kSt" data-theme="auto"></div>

            <button type="submit" id="contact-submit-btn" class="btn btn-primary">
              <span>Send Message</span>
              ${ICONS.arrowRight}
            </button>
          </div>
        </form>

        <script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>

        <script>
          (function() {
            var form = document.getElementById('contact-form');
            if (!form) return;
            var loadedEl = document.getElementById('form_loaded_at');
            if (loadedEl) loadedEl.value = String(Date.now());

            var statusEl = document.getElementById('contact-status');
            var submitBtn = document.getElementById('contact-submit-btn');

            function linkError(el, shown) {
              var errorId = el.dataset && el.dataset.error;
              if (!errorId) return;
              var ids = (el.getAttribute('aria-describedby') || '').split(/\\s+/).filter(function(id) { return id && id !== errorId; });
              if (shown) ids.push(errorId);
              if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
              else el.removeAttribute('aria-describedby');
            }

            var announcer = document.createElement('div');
            announcer.setAttribute('aria-live', 'polite');
            announcer.className = 'visually-hidden';
            document.body.appendChild(announcer);
            var announceTimer = null;
            var announcedField = null;
            var flagged = new WeakSet();
            var announced = new WeakSet();
            var dirtyState = new WeakMap();
            var supportsUserInvalid = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('selector(:user-invalid)');

            function announceError(el) {
              var err = document.getElementById(el.dataset.error);
              if (!err) return;
              var label = el.labels && el.labels[0] ? el.labels[0].textContent.replace(/\\*/g, '').trim() + ': ' : '';
              clearTimeout(announceTimer);
              announcer.textContent = '';
              announcedField = el;
              announceTimer = setTimeout(function() {
                announcer.textContent = label + err.textContent.trim();
              }, 500);
            }

            function syncField(el, announce, forceShow) {
              if (!el || !el.matches || !el.matches('input, select, textarea') || el.type === 'hidden') return;
              var invalid = supportsUserInvalid
                ? el.matches(':user-invalid')
                : (forceShow ? !el.validity.valid : el.classList.contains('user-invalid-fallback'));
              if (invalid) {
                if (announce && !announced.has(el)) {
                  announceError(el);
                  announced.add(el);
                }
                el.setAttribute('aria-invalid', 'true');
                linkError(el, true);
                flagged.add(el);
              } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
                el.setAttribute('aria-invalid', 'false');
                linkError(el, false);
                flagged.delete(el);
                announced.delete(el);
                if (announcedField === el) {
                  clearTimeout(announceTimer);
                  announcer.textContent = '';
                }
              }
            }

            form.querySelectorAll('input, select, textarea').forEach(function(el) {
              if (el.type !== 'hidden') syncField(el, false, false);
            });

            form.addEventListener('blur', function(e) {
              var el = e.target;
              if (!supportsUserInvalid && el.checkValidity) {
                var st = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
                st.hasBlurred = true;
                dirtyState.set(el, st);
                if (st.hasInteracted) el.classList.toggle('user-invalid-fallback', !el.validity.valid);
              }
              syncField(el, true, false);
            }, true);

            form.addEventListener('input', function(e) {
              var el = e.target;
              if (!supportsUserInvalid && el.checkValidity) {
                var st = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
                st.hasInteracted = true;
                dirtyState.set(el, st);
                if (st.hasBlurred) el.classList.toggle('user-invalid-fallback', !el.validity.valid);
              }
              if (el.hasAttribute('aria-invalid')) syncField(el, false, false);
            });

            form.addEventListener('change', function(e) {
              var el = e.target;
              if (!supportsUserInvalid && el.checkValidity) {
                var st = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
                st.hasInteracted = true;
                st.hasBlurred = true;
                dirtyState.set(el, st);
                el.classList.toggle('user-invalid-fallback', !el.validity.valid);
              }
              syncField(el, true, false);
            }, true);

            form.addEventListener('invalid', function(e) {
              var el = e.target;
              announced.add(el);
              if (!supportsUserInvalid && el.classList) el.classList.add('user-invalid-fallback');
              syncField(el, false, true);
            }, true);

            form.addEventListener('reset', function() {
              setTimeout(function() {
                form.querySelectorAll('input, select, textarea').forEach(function(el) {
                  dirtyState.delete(el);
                  el.classList.remove('user-invalid-fallback');
                  syncField(el, false, false);
                });
                if (loadedEl) loadedEl.value = String(Date.now());
              }, 0);
            });

            function showStatus(type, msg) {
              if (!statusEl) return;
              statusEl.className = 'contact-status-banner is-visible ' + (type === 'success' ? 'is-success' : 'is-error');
              statusEl.textContent = msg;
            }

            form.addEventListener('submit', async function(e) {
              e.preventDefault();
              if (!form.checkValidity()) {
                var firstInvalid = form.querySelector(':invalid');
                if (firstInvalid) firstInvalid.focus();
                return;
              }

              var turnstileEl = form.querySelector('[name="cf-turnstile-response"]');
              var turnstileToken = turnstileEl ? turnstileEl.value : (window.turnstile && window.turnstile.getResponse ? window.turnstile.getResponse() : '');
              if (!turnstileToken) {
                showStatus('error', 'Please complete the verification check before sending.');
                if (statusEl) statusEl.focus();
                return;
              }

              if (statusEl) statusEl.className = 'contact-status-banner';
              var originalHtml = submitBtn.innerHTML;
              submitBtn.disabled = true;
              submitBtn.textContent = 'Sending...';

              try {
                var payload = {
                  name: document.getElementById('contact-first-name').value.trim(),
                  name_2: document.getElementById('contact-last-name').value.trim(),
                  email: document.getElementById('contact-email').value.trim(),
                  phone: document.getElementById('contact-phone').value.trim(),
                  choice: document.getElementById('contact-subject').value,
                  message: document.getElementById('contact-message').value.trim(),
                  botcheck: document.getElementById('contact-botcheck').value,
                  form_loaded_at: loadedEl ? loadedEl.value : '',
                  'cf-turnstile-response': turnstileToken
                };

                var res = await fetch('/api/contact', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                  body: JSON.stringify(payload)
                });
                var data = await res.json().catch(function() { return {}; });

                if (res.ok && data.ok !== false) {
                  try { sessionStorage.setItem('staticstack_contact_name', payload.name); } catch (err) {}
                  window.location.href = '/thank-you/?name=' + encodeURIComponent(payload.name);
                  return;
                } else {
                  showStatus('error', data.error || 'Unable to send your message right now. Please try again or reach out via Facebook or GitHub.');
                  if (window.turnstile && window.turnstile.reset) window.turnstile.reset();
                  if (statusEl) statusEl.focus();
                }
              } catch (err) {
                showStatus('error', 'Network error while sending your message. Please try again later.');
                if (statusEl) statusEl.focus();
              } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalHtml;
              }
            });
          })();
        </script>
      </section>

      <div class="markdown-body">
        ${renderedContactMd}
      </div>
    </div>

    ${renderPostSidebar({ allTools, cachedViewsMap, getToolSiteIcon, rootPath: '/' })}
  </div>
`;

return renderLayout({
  title: 'Contact & Connect - Community & GitHub Hub | StaticStack',
  description: 'Get in touch with StaticStack via our direct contact form, official Facebook Group, or GitHub repository.',
  currentNav: 'contact',
  rootPath: '/',
  canonicalUrl: 'https://www.staticstack.app/contact',
  miniHero: {
    breadcrumbs: [
      { label: 'Home', url: '/' },
      { label: 'Contact & Connect', url: '/contact' }
    ],
    icon: ICONS.mail,
    title: 'Contact & Connect',
    subtext: 'Reach out directly using the contact form below, or connect with us in our official Facebook Group or on GitHub.',
    actions: `
      <a href="https://www.facebook.com/groups/staticshark" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
        ${ICONS.facebook} Facebook Group ${ICONS.external}
      </a>
      <a href="https://github.com/E6WeB/htmlstatic" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">
        ${ICONS.github} GitHub Repo ${ICONS.external}
      </a>
    `
  },
  content: contactContent
});
}

function get404Html(ctx) {
  const {
    ROOT_DIR, fs, path, marked, ICONS, CATEGORY_ICONS, escapeHtml, renderStackSaveBtn,
    renderSidebarDonationWidget, categories, allTools, uniqueToolsCount, getToolSiteIcon,
    getRandomTools, renderLayout, cachedViewsMap, cachedLikesMap, initialTotalLikes, discovery, blogPosts
  } = ctx;
const notFoundContent = `
  <section class="not-found-section">
    <div class="not-found-code" aria-hidden="true">404</div>
    <h1 class="not-found-title">Page Not Found</h1>
    <p class="not-found-desc">
      The page or resource you are looking for does not exist, has been moved, or is temporarily unavailable.
    </p>

    <!-- Quick Search on 404 -->
    <div class="not-found-search">
      ${renderSearchBar({
        inputId: 'not-found-search-input',
        inputName: 'q',
        placeholder: `Search ${uniqueToolsCount}+ static tools by name, description, keyword...`,
        buttonType: 'submit',
        formAction: '/search',
        formOnSubmit: 'if(!this.q.value.trim()){return false;}'
      })}
    </div>

    <div class="not-found-actions">
      <a href="/" class="btn btn-primary" style="display:inline-flex; align-items:center; gap:0.4rem;">
        ${ICONS.home} Back to Home
      </a>
      <a href="/archive" class="btn btn-secondary" style="display:inline-flex; align-items:center; gap:0.4rem;">
        ${ICONS.compass} Explore Master Archive
      </a>
      <a href="/submit" class="btn btn-secondary" style="display:inline-flex; align-items:center; gap:0.4rem;">
        ${ICONS.plusCircle} Submit a Tool
      </a>
      <a href="/community" class="btn btn-secondary" style="display:inline-flex; align-items:center; gap:0.4rem;">
        ${ICONS.comments} Community Forum
      </a>
    </div>
  </section>
`;

return renderLayout({
  title: '404 - Page Not Found | StaticStack',
  description: `The requested page could not be found on StaticStack. Explore ${uniqueToolsCount}+ curated zero-backend tools and services.`,
  currentNav: '',
  rootPath: '/',
  canonicalUrl: 'https://www.staticstack.app/404',
  miniHero: {
    breadcrumbs: [
      { label: 'Home', url: '/' },
      { label: '404 Not Found', url: '#' }
    ]
  },
  showFooter: false,
  showPreFooter: false,
  content: notFoundContent
});
}

function getStackHtml(ctx) {
  return ctx.renderStackPage({
    renderLayout: ctx.renderLayout,
    allTools: ctx.allTools,
    cachedViewsMap: ctx.cachedViewsMap,
    getToolSiteIcon: ctx.getToolSiteIcon
  });
}

function getBlogArticleHtml(ctx, post) {
  const { ROOT_DIR, fs, path, marked, allTools, categories, blogPosts, renderLayout, getToolSiteIcon, renderBlogArticlePage } = ctx;
  const articleMdPath = path.join(ROOT_DIR, 'blog', post.slug, 'article.md');
  let articleMd = '';
  if (fs.existsSync(articleMdPath)) {
    articleMd = fs.readFileSync(articleMdPath, 'utf8');
  } else {
    articleMd = `# ${post.title}\n\n${post.description}`;
  }
  const parsedArticleHtml = marked.parse(articleMd).replace(/^\s*<h1[^>]*>[\s\S]*?<\/h1>\s*/i, '');

  return renderBlogArticlePage({
    post,
    parsedHtml: parsedArticleHtml,
    allTools,
    categories,
    allPosts: blogPosts,
    renderLayout,
    getToolSiteIcon
  });
}

function getBlogIndexHtml(ctx) {
  const { blogPosts, allTools, categories, renderLayout, renderBlogIndexPage } = ctx;
  return renderBlogIndexPage({
    posts: blogPosts,
    allTools,
    categories,
    renderLayout
  });
}

function getToolHtml(ctx, tool) {
  const { ROOT_DIR, categories, renderLayout, getRandomTools, getToolSiteIcon, cachedViewsMap, cachedLikesMap, discovery, renderToolPage } = ctx;
  return renderToolPage({
    tool,
    allCategories: categories,
    rootDir: ROOT_DIR,
    renderLayout,
    getRandomTools,
    getToolSiteIcon,
    cachedViewsMap,
    cachedLikesMap,
    discovery
  });
}

function getCategoryHtml(ctx, cat) {
  const { ROOT_DIR, categories, renderLayout, getToolSiteIcon, cachedViewsMap, discovery, renderCategoryPage } = ctx;
  return renderCategoryPage({
    category: cat,
    allCategories: categories,
    rootDir: ROOT_DIR,
    renderLayout,
    getToolSiteIcon,
    cachedViewsMap,
    discovery
  });
}

function getNewToolsHtml(ctx) {
  const {
    ROOT_DIR, fs, path, escapeHtml, categories, allTools, uniqueToolsCount,
    getToolSiteIcon, renderLayout, discovery
  } = ctx;

  const sortedTools = getSortedToolsByAddedDate(ROOT_DIR, fs, path, allTools);
  const rowsHtml = renderRecentToolsRows(sortedTools, {
    getToolSiteIcon,
    escapeHtml,
    discovery,
    includeCategoryData: true
  });

  const categoryOptionsHtml = [...categories]
    .sort((a, b) => a.title.localeCompare(b.title))
    .map(cat => `<option value="${escapeHtml(cat.slug)}">${escapeHtml(cat.title)} (${cat.tools.length})</option>`)
    .join('');

  const newToolsContent = `
  <section style="padding: 2.5rem 0 3.5rem;">
    <div style="display:flex; justify-content:space-between; align-items:flex-end; margin-bottom:1.5rem; gap:1rem; flex-wrap:wrap;">
      <div>
        <div style="display:inline-flex; align-items:center; gap:0.45rem; padding:0.25rem 0.75rem; background:rgba(16, 185, 129, 0.1); color:#059669; border:1px solid rgba(16, 185, 129, 0.25); border-radius:var(--radius-full); font-size:0.775rem; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; margin-bottom:0.75rem;">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10"></circle>
            <polyline points="12 6 12 12 16 14"></polyline>
          </svg>
          <span>Directory Changelog</span>
        </div>
        <h1 style="font-size:clamp(1.75rem, 3.5vw, 2.35rem); font-weight:800; letter-spacing:-0.02em; margin-bottom:0.4rem; color:var(--text-main);">
          Recently Added Tools
        </h1>
        <p style="color:var(--text-muted); font-size:1rem; margin:0;">
          All <strong id="new-tools-visible-count">${uniqueToolsCount}</strong> curated static web tools ordered from newest to oldest.
        </p>
      </div>
      <div style="display:flex; align-items:center; gap:0.75rem; flex-wrap:wrap;">
        <label for="new-tools-cat-filter" class="sr-only">Filter by category</label>
        <select id="new-tools-cat-filter" style="padding:0.55rem 0.9rem; border:1px solid var(--border-color); border-radius:var(--radius-md); background:var(--bg-surface); color:var(--text-main); font-size:0.875rem; font-weight:500;">
          <option value="all">All Categories (${uniqueToolsCount})</option>
          ${categoryOptionsHtml}
        </select>
        <a href="/archive" class="btn btn-secondary" style="font-size:0.85rem;">Master Archive &rarr;</a>
      </div>
    </div>

    <div class="new-tools-list-wrap">
      <table class="new-tools-table">
        <thead>
          <tr>
            <th scope="col">Date Added</th>
            <th scope="col">Category</th>
            <th scope="col">Tool</th>
          </tr>
        </thead>
        <tbody id="new-tools-tbody">
          ${rowsHtml}
        </tbody>
      </table>
    </div>
  </section>
  <script>
    (function () {
      var select = document.getElementById('new-tools-cat-filter');
      var tbody = document.getElementById('new-tools-tbody');
      var countEl = document.getElementById('new-tools-visible-count');
      if (!select || !tbody) return;
      select.addEventListener('change', function () {
        var val = select.value;
        var rows = tbody.querySelectorAll('tr.new-tools-row');
        var visible = 0;
        for (var i = 0; i < rows.length; i++) {
          var match = val === 'all' || rows[i].getAttribute('data-category') === val;
          rows[i].style.display = match ? '' : 'none';
          if (match) visible++;
        }
        if (countEl) countEl.textContent = String(visible);
      });
    })();
  </script>
  `;

  return renderLayout({
    title: 'Recently Added Tools | StaticStack',
    description: `Browse the newest static web tools, APIs, and services added to StaticStack, sorted chronologically by date added.`,
    currentNav: 'archive',
    rootPath: '/',
    canonicalUrl: 'https://www.staticstack.app/new',
    miniHero: {
      breadcrumbs: [
        { label: 'Home', url: '/' },
        { label: 'Recently Added', url: '/new' }
      ]
    },
    content: newToolsContent
  });
}

function getPrivacyHtml(ctx) {
  const { renderLayout, ICONS, allTools, cachedViewsMap, getToolSiteIcon } = ctx;

  const privacyContent = `
  <div class="tool-page-layout" style="padding: 0 0 2.5rem;">
    <div class="tool-page-main">
      <section class="legal-page-section">
    <div class="legal-filter-bar" role="tablist" aria-label="Privacy Policy Section Filters">
      <button type="button" class="legal-filter-btn is-active" data-filter="all" role="tab" aria-selected="true">All Sections (6)</button>
      <button type="button" class="legal-filter-btn" data-filter="data" role="tab" aria-selected="false">Data &amp; Cookies</button>
      <button type="button" class="legal-filter-btn" data-filter="third-party" role="tab" aria-selected="false">Third Parties</button>
      <button type="button" class="legal-filter-btn" data-filter="rights" role="tab" aria-selected="false">Deletion &amp; Contact</button>
    </div>
    <div class="legal-cards-grid" data-legal-filter-grid>
      <article class="legal-card markdown-body" data-category="data">
        <div class="legal-card-header"><span class="legal-card-num">1</span><h2>Overview</h2></div>
        <p>StaticStack (<strong>staticstack.app</strong>) is a curated directory and community resource for static HTML and Jamstack web development. We respect your privacy and collect only the minimum information required to operate community features.</p>
      </article>

      <article class="legal-card markdown-body" data-category="data">
        <div class="legal-card-header"><span class="legal-card-num">2</span><h2>Information We Collect</h2></div>
        <ul>
          <li><strong>OAuth Account Information:</strong> If you choose to sign in with GitHub or Facebook, we receive your public profile identifier, display name, username/handle (if provided), and profile avatar URL. We do not receive or store your third-party password.</li>
          <li><strong>Community &amp; Saved Stack Data:</strong> When signed in, we store your saved tools in <em>My Static Stack</em>, forum topics, replies, tool comments, and votes.</li>
          <li><strong>Session Cookies:</strong> We use a strictly necessary signed session cookie (<code>staticstack_forum_session</code>) to keep you logged in across pages.</li>
          <li><strong>Aggregate Metrics:</strong> We record aggregate page view counts and thumbs-up likes without selling or sharing personal browsing profiles.</li>
        </ul>
      </article>

      <article class="legal-card markdown-body" data-category="data">
        <div class="legal-card-header"><span class="legal-card-num">3</span><h2>How We Use Information</h2></div>
        <ul>
          <li>To authenticate your session for the Community Forum, Tool Comments, and My Static Stack.</li>
          <li>To display your chosen name and avatar alongside comments or forum posts you publish.</li>
          <li>To maintain site security, prevent spam, and improve directory listings.</li>
        </ul>
      </article>

      <article class="legal-card markdown-body" data-category="third-party">
        <div class="legal-card-header"><span class="legal-card-num">4</span><h2>Third-Party Services</h2></div>
        <p>StaticStack integrates with third-party authentication providers (such as GitHub and Meta/Facebook Login) when you explicitly click a sign-in button. External tool websites linked from directory listings are governed by their own privacy policies.</p>
      </article>

      <article class="legal-card markdown-body" id="data-deletion" data-category="rights">
        <div class="legal-card-header"><span class="legal-card-num">5</span><h2>User Data Deletion Instructions</h2></div>
        <p>You can remove your data or disconnect StaticStack at any time:</p>
        <ol>
          <li><strong>Revoke Facebook App Access:</strong> Open your Facebook <em>Settings &amp; Privacy → Settings → Apps and Websites</em>, find <strong>StaticStack</strong>, and click <strong>Remove</strong>.</li>
          <li><strong>Revoke GitHub App Access:</strong> Open GitHub <em>Settings → Applications → Authorized OAuth Apps</em> and revoke <strong>StaticStack</strong>.</li>
          <li><strong>Delete Your StaticStack Account &amp; Data:</strong> Send a deletion request via our <a href="/contact">Contact Page</a> with your account handle or profile name, and we will permanently delete your user record, saved stack, and associated profile data.</li>
        </ol>
      </article>

      <article class="legal-card markdown-body" data-category="rights">
        <div class="legal-card-header"><span class="legal-card-num">6</span><h2>Contact</h2></div>
        <p>If you have questions about this Privacy Policy or data deletion, please reach out through our <a href="/contact">Contact Page</a>.</p>
      </article>
    </div>
    <p class="legal-updated">Last Updated: <strong>11.20.26</strong></p>
      </section>
    </div>

    ${renderPostSidebar({ allTools, cachedViewsMap, getToolSiteIcon, rootPath: '/' })}
  </div>
  <script>
    (function () {
      var btns = document.querySelectorAll('.legal-filter-btn');
      var cards = document.querySelectorAll('[data-legal-filter-grid] .legal-card');
      btns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var filter = btn.getAttribute('data-filter');
          btns.forEach(function (b) {
            var active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          cards.forEach(function (card) {
            var match = filter === 'all' || card.getAttribute('data-category') === filter;
            card.style.display = match ? '' : 'none';
          });
        });
      });
    })();
  </script>
  `;

  return renderLayout({
    title: 'Privacy Policy & Data Deletion | StaticStack',
    description: 'StaticStack Privacy Policy, OAuth authentication details, cookie usage, and user data deletion instructions.',
    currentNav: '',
    rootPath: '/',
    canonicalUrl: 'https://www.staticstack.app/privacy',
    miniHero: {
      breadcrumbs: [
        { label: 'Home', url: '/' },
        { label: 'Privacy Policy', url: '/privacy' }
      ],
      icon: ICONS.shield,
      title: 'Privacy Policy',
      subtext: 'How StaticStack handles OAuth sign-in, session cookies, and user data deletion requests.',
      actions: `
        <a href="/tos" class="btn btn-secondary btn-sm">Terms of Service</a>
        <a href="/contact" class="btn btn-primary btn-sm">Contact Us</a>
      `
    },
    content: privacyContent
  });
}

function getTosHtml(ctx) {
  const { renderLayout, ICONS, allTools, cachedViewsMap, getToolSiteIcon } = ctx;

  const tosContent = `
  <div class="tool-page-layout" style="padding: 0 0 2.5rem;">
    <div class="tool-page-main">
      <section class="legal-page-section">
    <div class="legal-filter-bar" role="tablist" aria-label="Terms of Service Section Filters">
      <button type="button" class="legal-filter-btn is-active" data-filter="all" role="tab" aria-selected="true">All Sections (6)</button>
      <button type="button" class="legal-filter-btn" data-filter="terms" role="tab" aria-selected="false">Terms &amp; Content</button>
      <button type="button" class="legal-filter-btn" data-filter="community" role="tab" aria-selected="false">Community</button>
      <button type="button" class="legal-filter-btn" data-filter="liability" role="tab" aria-selected="false">Liability &amp; Contact</button>
    </div>
    <div class="legal-cards-grid" data-legal-filter-grid>
      <article class="legal-card markdown-body" data-category="terms">
        <div class="legal-card-header"><span class="legal-card-num">1</span><h2>Acceptance of Terms</h2></div>
        <p>By accessing or using StaticStack (<strong>staticstack.app</strong>), you agree to be bound by these Terms of Service and our <a href="/privacy">Privacy Policy</a>.</p>
      </article>

      <article class="legal-card markdown-body" data-category="terms">
        <div class="legal-card-header"><span class="legal-card-num">2</span><h2>Directory &amp; Third-Party Tools</h2></div>
        <p>StaticStack is a curated directory of static HTML tools, templates, APIs, and resources. External tools and services linked on StaticStack are operated by independent third parties and are subject to their own terms, pricing, and availability.</p>
      </article>

      <article class="legal-card markdown-body" data-category="community">
        <div class="legal-card-header"><span class="legal-card-num">3</span><h2>User Accounts &amp; Community Conduct</h2></div>
        <ul>
          <li>You may sign in using supported OAuth providers (such as GitHub or Facebook) to save tools to <em>My Static Stack</em>, comment on tool pages, and participate in the Community Forum.</li>
          <li>You are responsible for content you post. Do not submit spam, abusive content, malicious links, or unauthorized commercial solicitations.</li>
          <li>We reserve the right to moderate, edit, or remove community posts, comments, or accounts that violate these terms.</li>
        </ul>
      </article>

      <article class="legal-card markdown-body" data-category="terms">
        <div class="legal-card-header"><span class="legal-card-num">4</span><h2>Intellectual Property</h2></div>
        <p>Original StaticStack guides, curation, and site design remain the property of StaticStack / E6WeB unless otherwise noted under open-source licensing. Third-party trademarks, logos, and product names belong to their respective owners.</p>
      </article>

      <article class="legal-card markdown-body" data-category="liability">
        <div class="legal-card-header"><span class="legal-card-num">5</span><h2>Disclaimer &amp; Limitation of Liability</h2></div>
        <p>StaticStack is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis without warranties of any kind. We are not liable for any damages arising from your use of StaticStack or third-party tools listed in the directory.</p>
      </article>

      <article class="legal-card markdown-body" data-category="liability">
        <div class="legal-card-header"><span class="legal-card-num">6</span><h2>Changes &amp; Contact</h2></div>
        <p>We may update these Terms of Service from time to time. Questions can be sent via our <a href="/contact">Contact Page</a>.</p>
      </article>
    </div>
    <p class="legal-updated">Last Updated: <strong>11.20.26</strong></p>
      </section>
    </div>

    ${renderPostSidebar({ allTools, cachedViewsMap, getToolSiteIcon, rootPath: '/' })}
  </div>
  <script>
    (function () {
      var btns = document.querySelectorAll('.legal-filter-btn');
      var cards = document.querySelectorAll('[data-legal-filter-grid] .legal-card');
      btns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var filter = btn.getAttribute('data-filter');
          btns.forEach(function (b) {
            var active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          cards.forEach(function (card) {
            var match = filter === 'all' || card.getAttribute('data-category') === filter;
            card.style.display = match ? '' : 'none';
          });
        });
      });
    })();
  </script>
  `;

  return renderLayout({
    title: 'Terms of Service | StaticStack',
    description: 'StaticStack Terms of Service covering directory listings, OAuth community accounts, acceptable use, and third-party tools.',
    currentNav: '',
    rootPath: '/',
    canonicalUrl: 'https://www.staticstack.app/tos',
    miniHero: {
      breadcrumbs: [
        { label: 'Home', url: '/' },
        { label: 'Terms of Service', url: '/tos' }
      ],
      icon: ICONS.bookOpen || ICONS.info,
      title: 'Terms of Service',
      subtext: 'Guidelines for using the StaticStack directory, My Static Stack, and Community Forum.',
      actions: `
        <a href="/privacy" class="btn btn-secondary btn-sm">Privacy Policy</a>
        <a href="/contact" class="btn btn-primary btn-sm">Contact Us</a>
      `
    },
    content: tosContent
  });
}

function getLibraryHtml(ctx) {
  const { ICONS, renderLayout } = ctx;

  const volumes = [
    {
      num: 1,
      title: 'StaticStack — Volume #1',
      range: 'Tools 1–100',
      pages: '211 pages',
      size: '36.3 MB',
      summary: 'AI & Content Creation, AI Models, Analytics, Auth, Booking, Browser Extensions, CDNs, Colors, Comments, Contact Forms, Content Management, CSS & UI, and Database tools.',
      fileId: '1ut-ydYrWpgSwqjOajPJW_e2jXLP9wLzu'
    },
    {
      num: 2,
      title: 'StaticStack — Volume #2',
      range: 'Tools 101–200',
      pages: '200+ pages',
      size: '39.1 MB',
      summary: 'Development Tools, Favicons & App Icons, Free DNS & SSL, Hosting & Deployment, HTML Templates, Icons & SVG Libraries, Images & Optimization, and Maps.',
      fileId: '1kvbP5QKrTrzJiRg8_KdnSOztBXgDKm5R'
    },
    {
      num: 3,
      title: 'StaticStack — Volume #3',
      range: 'Tools 201–300',
      pages: '200+ pages',
      size: '38.8 MB',
      summary: 'Interactive Scripts & Animation, Live Chat, Media Players, Monitoring, Newsletters, Payments & E-commerce, Privacy, Search, Security, Site Builders, and Static Site Generators.',
      fileId: '1-OUAQBbK9hFadiMl8JgSOqS_YzGzZ2bo'
    }
  ];

  const cardsHtml = volumes
    .map(
      (v) => `
      <article class="card" style="display:flex; flex-direction:column; justify-content:space-between; padding:1.5rem; gap:1rem;">
        <div>
          <div style="display:flex; align-items:center; justify-content:space-between; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.75rem;">
            <span class="badge badge-primary">${v.range}</span>
            <span class="badge" style="background:var(--bg-muted); color:var(--text-muted);">${v.size} · PDF</span>
          </div>
          <h2 style="margin:0 0 0.5rem; font-size:1.25rem;">${v.title}</h2>
          <p style="margin:0; color:var(--text-muted); font-size:0.95rem; line-height:1.55;">${v.summary}</p>
        </div>
        <div style="display:flex; gap:0.65rem; flex-wrap:wrap; padding-top:0.5rem; border-top:1px solid var(--border-color);">
          <a href="https://drive.google.com/file/d/${v.fileId}/view" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
            View PDF ${ICONS.external}
          </a>
          <a href="https://drive.google.com/uc?export=download&id=${v.fileId}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">
            Download PDF
          </a>
        </div>
      </article>`
    )
    .join('\n');

  const libraryContent = `
    <section style="margin-bottom:2rem;">
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:1.25rem;">
        ${cardsHtml}
      </div>
    </section>

    <section class="card" style="padding:1.5rem;">
      <h2 style="margin:0 0 0.5rem; font-size:1.15rem;">About the PDF Volumes</h2>
      <p style="margin:0; color:var(--text-muted); line-height:1.6;">
        Each StaticStack PDF volume includes a cover page, a clickable Table of Contents grouped by category,
        live website screenshots, integration snippets, and a <strong>↑ Cover (p.1)</strong> / <strong>TOC</strong> navigation bar on every page.
        All volumes are released under <strong>CC0-1.0</strong> (view or download freely).
      </p>
    </section>
  `;

  return renderLayout({
    title: 'PDF Library - StaticStack Offline Handbooks',
    description: 'View or download curated StaticStack PDF volumes (Tools 1–300) with clickable tables of contents, screenshots, and guides.',
    currentNav: 'library',
    rootPath: '/',
    canonicalUrl: 'https://www.staticstack.app/library',
    miniHero: {
      breadcrumbs: [
        { label: 'Home', url: '/' },
        { label: 'PDF Library', url: '/library' }
      ],
      icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>`,
      title: 'StaticStack PDF Library',
      subtext: 'View or download curated 100-tool PDF volumes with clickable tables of contents, cover screenshots, and offline-ready guides.'
    },
    content: libraryContent
  });
}

module.exports = {
  getHomeHtml,
  getNewToolsHtml,
  getPrivacyHtml,
  getTosHtml,
  getArchiveHtml,
  getSearchHtml,
  getSubmitHtml,
  getContributeHtml,
  getThankyouHtml,
  getLibraryHtml,
  getContactHtml,
  get404Html,
  getStackHtml,
  getBlogArticleHtml,
  getBlogIndexHtml,
  getToolHtml,
  getCategoryHtml
};

// ==========================================================================
// Tool Detail Page Template (`tools/<category>/<slug>.html`)
// ==========================================================================

const fs = require('fs');
const path = require('path');
const { marked } = require('marked');
const { ICONS, CATEGORY_ICONS, escapeHtml, renderStackSaveBtn } = require('../data/icons');
const { TOOL_PRICING } = require('../data/tool-pricing');
const { renderSidebarDonationWidget } = require('./sidebar-donation');
const { renderBlogPostsSidebarWidget, renderEmbedBadgeWidget, renderKnowGreatToolWidget, renderFacebookCommunityWidget, renderResourcesSidebarWidget } = require('./components/sidebar-shared');

let linkHealthCache = null;
function getLinkHealthMap(rootDir) {
  if (linkHealthCache) return linkHealthCache;
  const healthPath = path.join(rootDir, 'asset', 'json', 'link-health.json');
  try {
    if (fs.existsSync(healthPath)) {
      linkHealthCache = JSON.parse(fs.readFileSync(healthPath, 'utf8'));
    }
  } catch {}
  if (!linkHealthCache) linkHealthCache = {};
  return linkHealthCache;
}

let addedDatesCache = null;
function getAddedDatesMap(rootDir) {
  if (addedDatesCache) return addedDatesCache;
  const manifestPath = path.join(rootDir, 'asset', 'json', 'tool-added-dates.json');
  try {
    if (fs.existsSync(manifestPath)) {
      addedDatesCache = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    }
  } catch {}
  if (!addedDatesCache) addedDatesCache = {};
  return addedDatesCache;
}

function renderToolSupplementalHtml({ tool, allCategories, cleanMd, isOnline, health }) {
  // Skip auto-generating if the tool's Markdown already includes these sections (e.g., muse-ai.md)
  if (/^##\s+(?:Quick Comparison|FAQ|Verdict)\b/im.test(cleanMd || '')) {
    return '';
  }

  const currentCat = (allCategories || []).find(c => c.slug === tool.categorySlug);
  const siblings = currentCat && Array.isArray(currentCat.tools)
    ? currentCat.tools.filter(t => t.slug !== tool.slug).slice(0, 2)
    : [];

  const pricingLabel = tool.primaryBadge || 'Free';
  let pricingAnswer = `${escapeHtml(tool.name)} is listed under ${escapeHtml(pricingLabel)}. Check the official website for current plan details.`;
  if (/open source/i.test(pricingLabel)) {
    pricingAnswer = `Yes. ${escapeHtml(tool.name)} is open source, so you can inspect the code, customize it, or self-host it for free.`;
  } else if (/^free$/i.test(pricingLabel)) {
    pricingAnswer = `Yes. ${escapeHtml(tool.name)} is free to use for static websites.`;
  } else if (/freemium/i.test(pricingLabel)) {
    pricingAnswer = `${escapeHtml(tool.name)} offers a free starter tier alongside paid plans for higher limits or team features.`;
  } else if (/paid/i.test(pricingLabel)) {
    pricingAnswer = `${escapeHtml(tool.name)} is a paid service without a permanent free tier. Visit the official site for current pricing.`;
  }

  const comparisonRows = [
    `<tr>
      <td><strong>${escapeHtml(tool.name)}</strong></td>
      <td>${escapeHtml(pricingLabel)}</td>
      <td>${escapeHtml(tool.description || '')}</td>
    </tr>`,
    ...siblings.map(s => `<tr>
      <td><a href="../../tools/${escapeHtml(s.categorySlug)}/${escapeHtml(s.slug)}"><strong>${escapeHtml(s.name)}</strong></a></td>
      <td>${escapeHtml(s.primaryBadge || 'Free')}</td>
      <td>${escapeHtml(s.description || '')}</td>
    </tr>`)
  ].join('');

  const comparisonHtml = siblings.length > 0 ? `
    <hr>
    <h2>Quick Comparison</h2>
    <table>
      <thead>
        <tr>
          <th>Tool</th>
          <th>Terms</th>
          <th>Summary</th>
        </tr>
      </thead>
      <tbody>
        ${comparisonRows}
      </tbody>
    </table>
  ` : '';

  const altNames = siblings.map(s => `<a href="../../tools/${escapeHtml(s.categorySlug)}/${escapeHtml(s.slug)}">${escapeHtml(s.name)}</a>`).join(' and ');
  const altAnswer = siblings.length > 0
    ? `Popular alternatives in <a href="../../category/${escapeHtml(tool.categorySlug)}/">${escapeHtml(tool.categoryTitle)}</a> include ${altNames}.`
    : `Browse the <a href="../../category/${escapeHtml(tool.categorySlug)}/">${escapeHtml(tool.categoryTitle)}</a> category for related tools.`;

  const CATEGORY_CONS = {
    'ai-content-creation': [
      'Generated copy usually needs human editing for accuracy and brand voice',
      'Usage quotas and rate limits apply on free or starter tiers'
    ],
    'ai-models': [
      'API costs scale quickly with large prompts or high traffic',
      'Responses can still hallucinate and need validation for critical content'
    ],
    'analytics-privacy': [
      'Ad blockers may still filter client-side analytics scripts',
      'Privacy-first tools intentionally skip detailed user-level tracking'
    ],
    'authentication-users': [
      'Adds an external identity dependency to an otherwise static site',
      'MAU caps and SSO/enterprise features often trigger paid tiers'
    ],
    'booking-scheduling': [
      'Embedded booking widgets can add noticeable third-party JS weight',
      'Custom branding and team routing usually require paid plans'
    ],
    'browser-extensions': [
      'Limited to supported desktop browsers rather than universal web embeds',
      'Requires installing and keeping an extension up to date'
    ],
    'cdns-asset-libraries': [
      'Relies on an external CDN—assets fail if blocked or offline',
      'Unpinned URLs can introduce unexpected breaking changes'
    ],
    'colors-accessibility': [
      'Palettes still need real-world testing across light and dark themes',
      'Automated contrast checks do not replace full accessibility audits'
    ],
    'comments-community': [
      'Comment embeds add moderation overhead and spam management',
      'GitHub-based widgets require visitors to have a GitHub account'
    ],
    'contact-forms': [
      'Monthly submission caps apply on most free plans',
      'Still needs spam filtering (honeypot, Turnstile, or CAPTCHA) for public forms'
    ],
    'content-management': [
      'Git-based or API CMS setups require initial schema and build-hook setup',
      'Headless platforms add an external service to monitor during builds'
    ],
    'css-components': [
      'Prebuilt styles can look generic without custom theme overrides',
      'Loading the full stylesheet may include unused CSS on simple pages'
    ],
    'database-storage': [
      'Moves beyond pure static hosting by introducing data state and API keys',
      'Row/storage limits and cold starts apply on free serverless tiers'
    ],
    'development-tools': [
      'Learning curve and setup time vary across local toolchains',
      'Desktop apps and editors require periodic updates to stay current'
    ],
    'favicons-app-icons': [
      'Low-resolution source logos will look blurry across larger touch icons',
      'Browser caching can delay seeing newly updated favicons immediately'
    ],
    'free-dns-ssl': [
      'DNS misconfigurations can temporarily take your site or email offline',
      'Free DNS plans generally offer fewer SLAs or advanced routing rules'
    ],
    'hosting-deployment': [
      'Build minutes, bandwidth, and commercial-use caps apply on free tiers',
      'Platform-specific config files can add minor lock-in when migrating'
    ],
    'html-templates': [
      'Popular templates need customization so your site does not look cookie-cutter',
      'Older templates may rely on outdated CSS/JS libraries worth trimming'
    ],
    'icons-svg-libraries': [
      'Mixing icons from different packs can break visual consistency',
      'Large icon font bundles hurt load times compared to cherry-picked inline SVGs'
    ],
    'images-optimization': [
      'External image proxies depend on third-party uptime and rate limits',
      'Aggressive compression can degrade fine detail or gradients if overdone'
    ],
    'interactive-scripts': [
      'Extra animation or widget scripts can hurt Core Web Vitals if not lazy-loaded',
      'Heavy motion effects need `prefers-reduced-motion` fallbacks'
    ],
    'live-chat': [
      'Third-party chat widgets add noticeable JavaScript and network requests',
      'Requires someone monitoring incoming chats to be effective'
    ],
    'maps-geolocation': [
      'Map tile quotas and API keys must be managed carefully on busy sites',
      'Interactive map bundles can be heavy on low-powered mobile devices'
    ],
    'media-players': [
      'Self-hosted video files quickly consume bandwidth on static hosts',
      'Custom players add extra JavaScript compared to native `<video>`/`<audio>`'
    ],
    'monitoring-errors': [
      'Client-side SDKs can be blocked by privacy extensions or ad blockers',
      'Alert limits, check intervals, or log retention are capped on free plans'
    ],
    'newsletters-email': [
      'Custom sending domains require SPF/DKIM/DMARC DNS configuration',
      'Strict deliverability rules and monthly send caps apply on free tiers'
    ],
    'payments-ecommerce': [
      'Payment processors charge per-transaction fees even with zero monthly cost',
      'Full checkout flows still rely on hosted redirects or third-party scripts'
    ],
    'privacy-cookie-consent': [
      'Cookie banners add visual friction if your site does not actually track users',
      'Compliance templates do not replace legal advice for regulated industries'
    ],
    'search': [
      'Client-side search indexes can grow large on sites with thousands of pages',
      'Hosted search tiers charge quickly as record counts and queries scale'
    ],
    'security-spam-protection': [
      'Visible challenges can add friction for legitimate visitors if misconfigured',
      'Server-side token verification requires a serverless function or form backend'
    ],
    'site-builder': [
      'Visual exports can produce heavier markup than hand-coded HTML',
      'Hosted builders may restrict portability or custom code on lower tiers'
    ],
    'static-site-generators': [
      'Adds a local build step and dependency maintenance compared to plain HTML',
      'Templating syntax and plugin ecosystems have an initial learning curve'
    ],
    'stock-photos-illustrations': [
      'Widely used free assets can appear on many other websites',
      'Large source files should be resized and converted to WebP before publishing'
    ],
    'surveys-feedback': [
      'Response caps or branding badges typically apply on free tiers',
      'Embedded widgets rely on external scripts loading cleanly'
    ],
    'tutorials': [
      'External guides and videos can become outdated as tools evolve',
      'Requires hands-on follow-through to adapt examples to your own stack'
    ],
    'typography-fonts': [
      'Custom webfonts add payload and can cause layout shift without `font-display: swap`',
      'External font CDNs add a third-party request unless you self-host `.woff2` files'
    ]
  };

  // Extract up to 2 real highlights from the tool's own markdown
  const extractedPros = [];
  const hlMatch = (cleanMd || '').match(/##\s+Key Highlights(?:\s*&\s*Features)?\s*\n+([\s\S]*?)(?=\n+---|\n+##|$)/i);
  if (hlMatch) {
    for (const line of hlMatch[1].split(/\r?\n/)) {
      const bm = line.match(/^[-*]\s+(.+)/);
      if (!bm) continue;
      const plain = bm[1]
        .replace(/\*\*([^*]+)\*\*/g, '$1')
        .replace(/`([^`]+)`/g, '$1')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .trim();
      if (plain) extractedPros.push(plain);
      if (extractedPros.length >= 2) break;
    }
  }

  let pricingPro = 'Free to get started for static site builds';
  let pricingCon = 'Advanced features or higher usage may require extra setup';
  if (/open source/i.test(pricingLabel)) {
    pricingPro = 'Open-source license—free to inspect, customize, or self-host';
    pricingCon = 'Self-hosting or custom builds require basic setup and upkeep';
  } else if (/^free$/i.test(pricingLabel)) {
    pricingPro = 'Free to use with no paid-tier lock-in';
    pricingCon = 'Fewer enterprise SLAs or dedicated support guarantees';
  } else if (/freemium/i.test(pricingLabel)) {
    pricingPro = 'Free starter tier for testing and small static sites';
    pricingCon = 'Higher traffic, seats, or usage limits require a paid upgrade';
  } else if (/paid/i.test(pricingLabel)) {
    pricingPro = 'Dedicated commercial hosting, support, and reliability';
    pricingCon = 'Paid plans only—no permanent free tier for ongoing use';
  } else if (/beta/i.test(pricingLabel)) {
    pricingPro = 'Early access to modern static web capabilities';
    pricingCon = 'Beta status means features or APIs may still change';
  }

  const pricingDetails = TOOL_PRICING[tool.slug];
  const pricingBullets = pricingDetails
    ? `
      <li><strong>Free Tier:</strong> ${escapeHtml(pricingDetails.freeTier)}</li>
      <li><strong>Paid Plans:</strong> ${escapeHtml(pricingDetails.paidFrom)}</li>
      <li><strong>Key Limits:</strong> ${escapeHtml(pricingDetails.limits)}</li>`
    : '';

  // Build unique Pros (tool highlights + pricing pro) and honest Cons (pricing limits + category trade-offs)
  const prosList = [...extractedPros, pricingPro].slice(0, 3);
  const catCons = CATEGORY_CONS[tool.categorySlug] || [
    'May need configuration to match your exact static workflow',
    'Relies on external docs or updates as web standards evolve'
  ];
  const consList = [];
  if (pricingDetails && pricingDetails.limits) {
    consList.push(pricingDetails.limits);
  }
  consList.push(pricingCon, ...catCons);
  const finalCons = consList.slice(0, 3);

  const proConRows = [0, 1, 2].map(i => `
        <tr>
          <td>${escapeHtml(prosList[i] || '')}</td>
          <td>${escapeHtml(finalCons[i] || '')}</td>
        </tr>`).join('');

  return `
    <hr>
    <h2>Pricing, Privacy &amp; Static Site Fit</h2>
    <ul>
      <li><strong>Pricing / License:</strong> ${escapeHtml(pricingLabel)}</li>${pricingBullets}
      <li><strong>Static Site Integration:</strong> Built to work with static HTML, CSS, and Jamstack workflows without maintaining a custom backend server.</li>
      <li><strong>Link Status:</strong> ${isOnline ? 'Verified Online' : 'Currently Offline / Archived'} (checked ${escapeHtml(health.checked_at || 'recently')}).</li>
    </ul>
    <hr>
    <h2>Pros &amp; Cons</h2>
    <table>
      <thead>
        <tr>
          <th>Pros</th>
          <th>Cons</th>
        </tr>
      </thead>
      <tbody>${proConRows}
      </tbody>
    </table>
    ${comparisonHtml}
    <hr>
    <h2>FAQ</h2>
    <div class="tool-faq-accordion">
      <details class="tool-faq-item">
        <summary>Is ${escapeHtml(tool.name)} free to use?</summary>
        <div class="tool-faq-answer"><p>${pricingAnswer}</p></div>
      </details>
      <details class="tool-faq-item">
        <summary>Does ${escapeHtml(tool.name)} work with static HTML websites?</summary>
        <div class="tool-faq-answer"><p>Yes. ${escapeHtml(tool.name)} is curated specifically for static HTML and Jamstack builds without server maintenance.</p></div>
      </details>
      <details class="tool-faq-item">
        <summary>What category does ${escapeHtml(tool.name)} belong to?</summary>
        <div class="tool-faq-answer"><p>It is listed under <a href="../../category/${escapeHtml(tool.categorySlug)}/">${escapeHtml(tool.categoryTitle)}</a>.</p></div>
      </details>
      <details class="tool-faq-item">
        <summary>What are good alternatives to ${escapeHtml(tool.name)}?</summary>
        <div class="tool-faq-answer"><p>${altAnswer}</p></div>
      </details>
    </div>
    <hr>
    <h2>Verdict</h2>
    <p><strong>${escapeHtml(tool.name)}</strong> is a solid fit for static site builders looking for ${escapeHtml((tool.description || 'a lightweight static web tool').replace(/\.$/, '').toLowerCase())} under a <strong>${escapeHtml(pricingLabel)}</strong> model. Compare it against other <a href="../../category/${escapeHtml(tool.categorySlug)}/">${escapeHtml(tool.categoryTitle)}</a> options before locking in your stack.</p>
  `;
}

function renderToolPage({
  tool,
  allCategories = [],
  rootDir,
  renderLayout,
  getRandomTools,
  getToolSiteIcon,
  cachedViewsMap,
  cachedLikesMap,
  discovery = null
}) {
  const toolKey = `htmlstatic-${tool.categorySlug}-${tool.slug}`;
  const initialViews = (cachedViewsMap && cachedViewsMap[toolKey] !== undefined)
    ? Number(cachedViewsMap[toolKey])
    : 0;
  const toolSlugPath = `/tools/${tool.categorySlug}/${tool.slug}`;
  const initialLikes = (cachedLikesMap && cachedLikesMap[toolSlugPath] !== undefined)
    ? Number(cachedLikesMap[toolSlugPath])
    : 0;
  let dateAddedFormatted = '';
  const addedDates = getAddedDatesMap(rootDir);
  const normRel = String(tool.relPath || '').replace(/\\/g, '/');
  const iso = addedDates[normRel];
  if (iso) {
    const dt = new Date(iso);
    if (!Number.isNaN(dt.getTime())) {
      const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
      const dd = String(dt.getUTCDate()).padStart(2, '0');
      const yy = String(dt.getUTCFullYear()).slice(-2);
      dateAddedFormatted = `${mm}.${dd}.${yy}`;
    }
  }
  let cleanMd = tool.rawMd || `# ${tool.name}\n\n> ${tool.description}\n\n- **Website**: ${tool.websiteUrl}`;
  // Strip trailing markdown navigation links
  cleanMd = cleanMd.replace(/\n+---\s*\n+\[.*?Back to[\s\S]*$/i, '').trimEnd();
  // Strip tags from markdown body so they render in dedicated interactive section above Discussion
  cleanMd = cleanMd.replace(/\n\s*(?:[-*]|\d+\.)\s*\*\*(?:Tags|Keywords|Tags\s*[\/&]\s*Keywords)\*\*:[^\n\r]+/gi, '');
  cleanMd = cleanMd.replace(/\n+---\s*\n+##\s+(?:Tags|Keywords|Tags\s*[\/&]\s*Keywords)\b[\s\S]*?(?=\n+---|\n+##|$)/gi, '');

  // Render markdown with relative link rewriting
  let parsedHtml = marked.parse(cleanMd);
  // Strip redundant duplicate H1 from top of markdown body (miniHero provides the primary H1)
  parsedHtml = parsedHtml.replace(/^\s*<h1[^>]*>[\s\S]*?<\/h1>\s*/i, '');
  parsedHtml = parsedHtml
    .replace(/href="(?:\.\.\/)+README\.md#([^"]+)"/g, 'href="../../archive#$1"')
    .replace(/href="(?:\.\.\/)+README\.md"/g, 'href="../../archive"')
    .replace(/href="(?:\.\.\/)+(?:tools\/)?([a-z0-9\-]+)\/([a-z0-9\-]+)\.md"/g, 'href="../../tools/$1/$2"')
    .replace(/href="([a-z0-9\-]+)\.md"/g, 'href="../../tools/' + tool.categorySlug + '/$1"');

  // Inject Option 1: Minimal Glowing Status Dot next to Official Website link
  const healthMap = getLinkHealthMap(rootDir);
  const health = healthMap[tool.slug] || { status: 'online', code: 200, checked_at: new Date().toISOString().split('T')[0] };
  const isOnline = tool.categorySlug !== 'inactive' && health.status !== 'offline';
  const statusTitle = isOnline
    ? `Website verified: Live (HTTP ${health.code || 200}) • Checked ${health.checked_at || 'recently'}`
    : `Website status warning: Unreachable (${health.error || health.code || 'Offline'}) • Checked ${health.checked_at || 'recently'}`;
  const dotClass = isOnline ? 'status-online' : 'status-offline';
  const statusDotHtml = `<span class="link-status-dot ${dotClass}" title="${escapeHtml(statusTitle)}" aria-label="${escapeHtml(statusTitle)}"></span>`;

  parsedHtml = parsedHtml.replace(
    /(<li>\s*<strong>Official Website<\/strong>:\s*<a\s+[^>]*>[^<]+<\/a>)(\s*<\/li>)/i,
    `$1 ${statusDotHtml}$2`
  );

  if (tool.categorySlug === 'inactive' && !cleanMd.includes('Website Status')) {
    const alertHtml = `
      <div class="alert alert-warning" style="margin-bottom:1.5rem; padding:0.875rem 1.25rem; border-radius:var(--radius-md); background:rgba(239, 68, 68, 0.08); border:1px solid rgba(239, 68, 68, 0.25); color:var(--text-main); font-size:0.9rem; line-height:1.5;">
        <strong style="color:var(--danger, #ef4444); display:inline-flex; align-items:center; gap:0.35rem;">⚠️ Notice: Inactive / Down</strong> &mdash; The official website for this tool is currently inaccessible or down.
      </div>
    `;
    parsedHtml = alertHtml + parsedHtml;
  }

  const coverRelativeName = `${tool.slug}-cover.webp`;
  const coverDiskPath = path.join(rootDir, 'tools', tool.categorySlug, coverRelativeName);
  let coverImageHtml = '';
  const hasEmbeddedVideo = cleanMd.includes('video-container');
  if (fs.existsSync(coverDiskPath) && !hasEmbeddedVideo) {
    coverImageHtml = `
          <div class="tool-cover-banner" style="margin-bottom:1.5rem; border-radius:var(--radius-lg); overflow:hidden; border:1px solid var(--border-color); box-shadow:var(--shadow-card); background:var(--bg-surface);">
            <img src="${coverRelativeName}" 
                 alt="${escapeHtml(tool.name)} Screenshot Preview" 
                 width="1280" 
                 height="720" 
                 loading="eager" 
                 fetchpriority="high" 
                 decoding="async" 
                 style="width:100%; height:auto; aspect-ratio:16/9; object-fit:cover; display:block;">
          </div>
    `;
  } else if (tool.categorySlug === 'inactive' && !hasEmbeddedVideo) {
    coverImageHtml = `
          <div class="tool-cover-banner" style="margin-bottom:1.5rem; border-radius:var(--radius-lg); overflow:hidden; border:1px solid var(--border-color); box-shadow:var(--shadow-card); background:var(--bg-surface);">
            <img src="/asset/img/404.webp" 
                 alt="${escapeHtml(tool.name)} Screenshot Preview" 
                 width="1280" 
                 height="720" 
                 loading="eager" 
                 fetchpriority="high" 
                 decoding="async" 
                 style="width:100%; height:auto; aspect-ratio:16/9; object-fit:cover; display:block;">
          </div>
    `;
  }

  // Prioritize sibling tools in the same category as relevant alternatives
  const currentCategory = allCategories.find(c => c.slug === tool.categorySlug);
  const siblingTools = (currentCategory?.tools || []).filter(t => t.slug !== tool.slug);

  const relatedTools = [...siblingTools.slice(0, 4)];
  if (relatedTools.length < 4) {
    const fillers = getRandomTools(tool.slug, 4 - relatedTools.length);
    fillers.forEach(f => {
      if (!relatedTools.some(r => r.slug === f.slug)) {
        relatedTools.push(f);
      }
    });
  }

  const hasCategoryAlternatives = siblingTools.length > 0;
  const relatedWidgetTitle = hasCategoryAlternatives
    ? `${escapeHtml(tool.categoryTitle)} Alternatives`
    : 'Discover Related Tools';
  const relatedWidgetLink = hasCategoryAlternatives
    ? `../../category/${tool.categorySlug}/`
    : '../../archive';
  const relatedWidgetLinkLabel = hasCategoryAlternatives
    ? 'View Category &rarr;'
    : 'View All &rarr;';

  const relatedToolsHtml = relatedTools.map(rt => {
    let rtBadgeClass = 'badge-freemium';
    const rtPBadge = rt.primaryBadge.toLowerCase();
    if (rtPBadge.includes('open source')) {
      rtBadgeClass = 'badge-open-source';
    } else if (rtPBadge.includes('freemium')) {
      rtBadgeClass = 'badge-freemium';
    } else if (rtPBadge.includes('free')) {
      rtBadgeClass = 'badge-free';
    } else if (rtPBadge.includes('paid')) {
      rtBadgeClass = 'badge-paid';
    }

    return `
      <a href="../../tools/${rt.categorySlug}/${rt.slug}" class="sidebar-tool-card" title="${escapeHtml(rt.name)} - ${escapeHtml(rt.categoryTitle || tool.categoryTitle)}">
        <span class="sidebar-tool-icon" style="display:inline-flex; align-items:center; justify-content:center;">
          ${getToolSiteIcon(rt, 20)}
        </span>
        <div class="sidebar-tool-info">
          <div class="sidebar-tool-name">
            <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(rt.name)}</span>
            <span class="badge ${rtBadgeClass}" style="font-size:0.65rem; padding:0.1rem 0.4rem;">${escapeHtml(rt.primaryBadge)}</span>
          </div>
          <div class="sidebar-tool-desc">${escapeHtml(rt.tagline || rt.description)}</div>
        </div>
      </a>
    `;
  }).join('');

  let toolTagsHtml = '';
  if (tool.tags && tool.tags.length > 0) {
    const pills = tool.tags.map(t => {
      const cleanTag = escapeHtml(t);
      return `<a href="/search?q=${encodeURIComponent(t)}" class="tool-tag-pill" title="Search tools tagged #${cleanTag}">#${cleanTag}</a>`;
    }).join('');

    toolTagsHtml = `
            <!-- Tool Tags / Keywords (Above Discussion) -->
            <div class="tool-tags-section">
              <span class="tool-tags-label">${ICONS.tag} Tags</span>
              <div class="tool-tags-list">
                ${pills}
              </div>
            </div>
    `;
  }

  let toolTitle = `${tool.name} - ${tool.categoryTitle} | StaticStack`;
  if (toolTitle.length > 60) {
    toolTitle = `${tool.name} - Static Web Tool & Guide | StaticStack`;
  }
  if (toolTitle.length > 60) {
    toolTitle = `${tool.name} - Static Website Tool | StaticStack`;
  }
  if (toolTitle.length > 60) {
    toolTitle = `${tool.name} | StaticStack`;
  }

  let toolDesc = `${tool.name}: ${tool.description}. Guide, integration examples, and features for static websites.`;
  if (toolDesc.length > 160) {
    toolDesc = `${tool.name}: ${tool.description}. Static website integration guide and features.`;
  }
  if (toolDesc.length > 160) {
    toolDesc = `${tool.name}: ${tool.description}.`;
  }
  if (toolDesc.length > 160) {
    toolDesc = toolDesc.slice(0, 157).replace(/\s+\S*$/, '') + '...';
  }

  const toolKeywordsList = Array.from(new Set([
    tool.name,
    tool.categoryTitle,
    ...(tool.tags || []).map(t => t.replace(/-/g, ' ')),
    ...(tool.tags || []),
    `${tool.name} static website`,
    `${tool.name} alternative`,
    `${tool.name} integration`,
    'static site tool',
    'jamstack',
    'zero backend'
  ]));
  const toolKeywordsStr = toolKeywordsList.join(', ');
  const isFreeOffer = /free|open source|freemium/i.test(tool.primaryBadge || '');
  const toolCanonical = `https://www.staticstack.app/tools/${tool.categorySlug}/${tool.slug}`;
  const toolOgImg = coverImageHtml
    ? `https://www.staticstack.app/tools/${tool.categorySlug}/${coverRelativeName}`
    : 'https://www.staticstack.app/asset/img/og-image.webp';

  const toolJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: tool.name,
        description: tool.description,
        url: toolCanonical,
        sameAs: tool.websiteUrl,
        image: toolOgImg,
        applicationCategory: tool.categoryTitle,
        operatingSystem: 'Web, Static HTML, Jamstack',
        dateModified: health.checked_at || new Date().toISOString().split('T')[0],
        keywords: toolKeywordsStr,
        offers: {
          '@type': 'Offer',
          price: isFreeOffer ? '0' : '0',
          priceCurrency: 'USD',
          category: tool.primaryBadge || 'Free'
        }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.staticstack.app/' },
          { '@type': 'ListItem', position: 2, name: 'Archive', item: 'https://www.staticstack.app/archive' },
          { '@type': 'ListItem', position: 3, name: tool.categoryTitle, item: `https://www.staticstack.app/category/${tool.categorySlug}/` },
          { '@type': 'ListItem', position: 4, name: tool.name, item: toolCanonical }
        ]
      }
    ]
  };

  const supplementalHtml = renderToolSupplementalHtml({ tool, allCategories, cleanMd, isOnline, health });

  // Ensure every <h2> has an id for TOC anchoring, and build In This Article TOC
  const ensureHeadingIds = (html) => html.replace(/<h2(?![^>]*\bid=)([^>]*)>([\s\S]*?)<\/h2>/gi, (m, attrs, inner) => {
    const clean = inner.replace(/<[^>]*>/g, '').trim();
    const slug = clean.toLowerCase().replace(/&amp;/g, 'and').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-');
    return `<h2 id="${slug}"${attrs}>${inner}</h2>`;
  });
  const parsedHtmlWithIds = ensureHeadingIds(parsedHtml);
  const supplementalHtmlWithIds = ensureHeadingIds(supplementalHtml);
  const combinedBodyHtml = `${parsedHtmlWithIds}\n${supplementalHtmlWithIds}`;
  const tocMatches = [...combinedBodyHtml.matchAll(/<h2[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/gi)];
  const toolTocItems = [];
  const seenIds = new Set();
  for (const m of tocMatches) {
    const id = m[1];
    const label = m[2].replace(/<[^>]*>/g, '').trim();
    if (id && label && !seenIds.has(id)) {
      seenIds.add(id);
      toolTocItems.push({ id, label });
    }
  }
  const toolTocHtml = toolTocItems.map((item, idx) => `
    <li>
      <a href="#${escapeHtml(item.id)}">
        <span>${idx + 1}. ${item.label}</span>
        ${ICONS.chevronRight}
      </a>
    </li>
  `).join('');

  return renderLayout({
    title: toolTitle,
    description: toolDesc,
    keywords: toolKeywordsStr,
    jsonLd: toolJsonLd,
    currentNav: 'archive',
    canonicalUrl: toolCanonical,
    ...(coverImageHtml ? {
      ogImage: toolOgImg,
      ogImageWidth: 1280,
      ogImageHeight: 720
    } : {}),
    miniHero: {
      breadcrumbs: [
        { label: 'Home', url: '../../' },
        { label: 'Archive', url: '../../archive' },
        { label: tool.categoryTitle, url: `../../category/${tool.categorySlug}/` },
        { label: tool.name, url: '#' }
      ],
      badgeRow: `
        ${(tool.badges && tool.badges.length > 0 ? tool.badges : [tool.primaryBadge]).map(b => {
          const lb = (b || '').toLowerCase();
          let bClass = 'badge-freemium';
          let bIcon = ICONS.star;
          if (lb.includes('open source')) {
            bClass = 'badge-open-source';
            bIcon = ICONS.branch;
          } else if (lb.includes('beta')) {
            bClass = 'badge-beta';
            bIcon = ICONS.zap;
          } else if (lb.includes('freemium')) {
            bClass = 'badge-freemium';
            bIcon = ICONS.star;
          } else if (lb.includes('free')) {
            bClass = 'badge-free';
            bIcon = ICONS.check;
          } else if (lb.includes('paid')) {
            bClass = 'badge-paid';
            bIcon = ICONS.tag;
          }
          return `<span class="badge ${bClass}">${bIcon} ${escapeHtml(b)}</span>`;
        }).join('\n        ')}
        ${discovery ? discovery.renderDiscoveryPills(tool) : ''}
        <a href="../../category/${tool.categorySlug}/" class="badge badge-freemium" style="text-decoration:none; display:inline-flex; align-items:center; gap:0.35rem;" title="Explore all ${escapeHtml(tool.categoryTitle)} tools">
          <span style="display:inline-flex; align-items:center;">${CATEGORY_ICONS[tool.categorySlug] || ICONS.zap}</span>
          ${escapeHtml(tool.categoryTitle)}
        </a>
      `,
      icon: getToolSiteIcon(tool, 36),
      title: escapeHtml(tool.name),
      subtext: escapeHtml(tool.tagline || tool.description),
      actions: `
        ${renderStackSaveBtn(tool.slug, tool.name)}
        <button type="button" class="iine-button" data-icon="thumbs_up" data-slug="/tools/${tool.categorySlug}/${tool.slug}" aria-label="Upvote ${escapeHtml(tool.name)}" title="Send appreciation for ${escapeHtml(tool.name)}">
          <span class="icon">${ICONS.thumbsUp}</span>
          <span class="counter">${initialLikes}</span>
        </button>
        <a href="${tool.websiteUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="font-size:0.95rem; padding:0.6rem 1.15rem;">
          Visit ${escapeHtml(tool.name)} ${ICONS.external}
        </a>
      `,
      extraHtml: `
        <div style="display:flex; align-items:center; gap:1.5rem; font-size:0.875rem; color:var(--text-muted); border-top:1px solid var(--border-color); padding-top:1rem; margin-top:0.5rem; flex-wrap:wrap;">
          <div style="display:flex; align-items:center; gap:0.4rem;">
            <span style="color:var(--text-subtle); display:inline-flex;">${ICONS.globe}</span>
            <strong>Official Website:</strong>
            <a href="${tool.websiteUrl}" target="_blank" rel="noopener noreferrer">${escapeHtml(tool.websiteLabel)} ${ICONS.external}</a>
          </div>
          <div style="display:flex; align-items:center; gap:0.4rem;">
            <span style="color:var(--text-subtle); display:inline-flex;">${ICONS.tag}</span>
            <strong>Category:</strong>
            <a href="../../archive#${tool.categorySlug}">${escapeHtml(tool.categoryTitle)}</a>
          </div>
          ${dateAddedFormatted ? `
          <div style="display:flex; align-items:center; gap:0.4rem;">
            <span style="color:var(--text-subtle); display:inline-flex;">${ICONS.calendar || '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>'}</span>
            <strong>Date Added:</strong>
            <span style="font-weight:600; color:var(--text-main); font-variant-numeric:tabular-nums;">${dateAddedFormatted}</span>
          </div>` : ''}
          <div style="display:flex; align-items:center; gap:0.4rem;">
            <span style="color:var(--text-subtle); display:inline-flex;">${ICONS.eye}</span>
            <strong>Views:</strong>
            <span id="tool-view-count" class="tool-view-count" data-key="${toolKey}" style="font-weight:600; color:var(--text-main); font-variant-numeric:tabular-nums;">${initialViews.toLocaleString()}</span>
          </div>
          <div class="mini-hero-extra-edit" style="margin-left:auto;">
            <a href="https://github.com/E6WeB/htmlstatic/blob/main/${tool.relPath}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">
              ${ICONS.github} Edit Markdown Guide
            </a>
          </div>
        </div>
      `
    },
    rootPath: '../../',
    content: `
      <div class="tool-page-layout">
        <!-- Main Documentation & Discussion -->
        <div class="tool-page-main">
          ${coverImageHtml}
          <article style="padding: 0 0 2rem;">
            <!-- Rendered Documentation -->
            <div class="markdown-body">
              ${parsedHtmlWithIds}
              ${supplementalHtmlWithIds}
            </div>

            ${toolTagsHtml}

            <!-- First-Party Tool Discussion (Unified GitHub SSO) -->
            <section class="tool-comments-section" style="margin-bottom:2.5rem; background:var(--bg-surface); border:1px solid var(--border-color); border-radius:var(--radius-lg); padding:2rem; box-shadow:var(--shadow-card);">
              <div style="margin-bottom:1.5rem; padding-bottom:1rem; border-bottom:1px solid var(--border-color);">
                <div style="display:flex; align-items:center; gap:0.55rem;">
                  <span style="color:var(--accent); display:inline-flex; align-items:center;">${ICONS.chatBubbles}</span>
                  <h3 style="font-size:1.25rem; font-weight:700; margin:0; color:var(--text-main);">Discussion</h3>
                </div>
                <p style="font-size:0.875rem; color:var(--text-muted); margin:0.35rem 0 0 0;">Ask questions, share integration tips, or leave feedback.</p>
              </div>
              <div id="tool-comments-app" data-tool-slug="${escapeHtml(tool.slug)}" data-tool-name="${escapeHtml(tool.name)}">
                <p style="color:var(--text-muted); font-size:0.9rem; margin:0;">Loading discussion…</p>
              </div>
              <script defer src="/asset/js/tool-comments.js?v=5"></script>
            </section>

            <!-- Tool View Counter: Only counts new unique visitors -->
            <script>
              (function() {
                const countEl = document.getElementById('tool-view-count');
                if (!countEl) return;
                const key = countEl.getAttribute('data-key');
                if (!key) return;

                const viewedKey = 'hs_viewed_' + key;
                let alreadyViewed = false;
                try {
                  alreadyViewed = !!localStorage.getItem(viewedKey) || (document.cookie.indexOf(viewedKey + '=1') !== -1);
                } catch (e) {}

                // If this is a new viewer, mark immediately in localStorage & cookie so reloads never double-count
                if (!alreadyViewed) {
                  try {
                    localStorage.setItem(viewedKey, '1');
                    document.cookie = viewedKey + '=1; path=/; max-age=315360000; SameSite=Lax';
                  } catch (e) {}
                }

                function updateDisplay(val) {
                  const num = Number(val);
                  if (!isNaN(num) && num >= 0) {
                    countEl.textContent = num.toLocaleString();
                  }
                }

                // Call StaticStack API (hit=1 ONLY if this is a brand new user viewing for the first time)
                const apiParam = alreadyViewed ? '&hit=0' : '&hit=1';
                fetch('/community/api?action=tool-view&key=' + encodeURIComponent(key) + apiParam)
                  .then(function(res) {
                    if (!res.ok) throw new Error('API error');
                    return res.json();
                  })
                  .then(function(data) {
                    if (data && data.value !== undefined) {
                      updateDisplay(data.value);
                    }
                  })
                  .catch(function() {
                    // Fallback to local views cache if community API is unreachable
                    fetch('/asset/json/tool-views-cache.json')
                      .then(function(res) { return res.ok ? res.json() : null; })
                      .then(function(data) {
                        if (data && data[key] !== undefined) {
                          updateDisplay(data[key]);
                        } else if (countEl.textContent === '--') {
                          countEl.textContent = '0';
                        }
                      })
                      .catch(function() {
                        if (countEl.textContent === '--') {
                          countEl.textContent = '0';
                        }
                      });
                  });
              })();
            </script>

            <!-- Bottom Navigation -->
            <div style="display:flex; justify-content:space-between; align-items:center; gap:1rem; flex-wrap:wrap; padding-top:2rem; border-top:1px solid var(--border-color);">
              <a href="../../archive#${tool.categorySlug}" class="btn btn-secondary">
                ${ICONS.arrowLeft} Back to ${escapeHtml(tool.categoryTitle)}
              </a>
              <a href="../../archive" class="btn btn-secondary">
                Browse Full Archive
              </a>
              <a href="${tool.websiteUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
                Visit Official Site ${ICONS.external}
              </a>
            </div>
          </article>
        </div>

        <!-- Right Sidebar -->
        <aside class="tool-page-sidebar">
          <!-- Static Site Hints & Tips Card -->
          <div class="sidebar-widget">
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

          ${renderBlogPostsSidebarWidget({ title: 'Blog Post', rootPath: '../../' })}

          <!-- Related Tools & Category Alternatives Card -->
          <div class="sidebar-widget">
            <div class="sidebar-widget-header" style="justify-content:space-between;">
              <div style="display:flex; align-items:center; gap:0.5rem;">
                <span style="color:var(--accent); display:inline-flex; align-items:center;">${ICONS.star}</span>
                <h4 class="sidebar-widget-title">${relatedWidgetTitle}</h4>
              </div>
              <a href="${relatedWidgetLink}" style="font-size:0.75rem; color:var(--accent); font-weight:600; text-decoration:none;">${relatedWidgetLinkLabel}</a>
            </div>
            <div class="sidebar-widget-body" style="display:flex; flex-direction:column; gap:0.4rem;">
              ${relatedToolsHtml}
            </div>
          </div>

          ${renderSidebarDonationWidget()}

          ${renderEmbedBadgeWidget({ tool })}

          ${renderKnowGreatToolWidget('../../submit')}

          ${renderFacebookCommunityWidget()}

        ${renderResourcesSidebarWidget('../../')}
        </aside>
      </div>
    `
  });
}

module.exports = {
  renderToolPage
};


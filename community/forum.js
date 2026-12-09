// community/forum.js - Pure Node.js & PostgreSQL forum backend for StaticStack
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const ROOT_DIR = path.join(__dirname, '..');

// Top Viewed Tools & Likes in-memory cache and background updater
const VIEWS_CACHE_FILE = path.join(ROOT_DIR, 'asset', 'json', 'tool-views-cache.json');
const LIKES_CACHE_FILE = path.join(ROOT_DIR, 'asset', 'json', 'tool-likes-cache.json');
let topToolsCache = global.__staticstack_top_tools_cache || null;
let allToolViewsCache = global.__staticstack_all_tool_views || null;
let allToolLikesCache = global.__staticstack_all_tool_likes || null;
let topToolsLastFetch = global.__staticstack_top_tools_last_fetch || 0;
let isRefreshingTopTools = false;
const TOP_TOOLS_CACHE_TTL = 60 * 60 * 1000; // 1 hour

if (!allToolViewsCache) {
  try {
    if (fs.existsSync(VIEWS_CACHE_FILE)) {
      allToolViewsCache = JSON.parse(fs.readFileSync(VIEWS_CACHE_FILE, 'utf8'));
      global.__staticstack_all_tool_views = allToolViewsCache;
    }
  } catch {}
}
if (!allToolViewsCache) allToolViewsCache = {};

if (!allToolLikesCache) {
  try {
    if (fs.existsSync(LIKES_CACHE_FILE)) {
      allToolLikesCache = JSON.parse(fs.readFileSync(LIKES_CACHE_FILE, 'utf8'));
      global.__staticstack_all_tool_likes = allToolLikesCache;
    }
  } catch {}
}
if (!allToolLikesCache) allToolLikesCache = {};

const CATEGORY_ICONS = {
  'ai-content-creation': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path></svg>`,
  'ai-models': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect><rect x="9" y="9" width="6" height="6"></rect><line x1="9" y1="1" x2="9" y2="4"></line><line x1="15" y1="1" x2="15" y2="4"></line><line x1="9" y1="20" x2="9" y2="23"></line><line x1="15" y1="20" x2="15" y2="23"></line><line x1="20" y1="9" x2="23" y2="9"></line><line x1="20" y1="15" x2="23" y2="15"></line><line x1="1" y1="9" x2="4" y2="9"></line><line x1="1" y1="15" x2="4" y2="15"></line></svg>`,
  'analytics-privacy': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>`,
  'authentication-users': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`,
  'booking-scheduling': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`,
  'browser-extensions': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="4"></circle><line x1="21.17" y1="8" x2="12" y2="8"></line><line x1="3.95" y1="6.06" x2="8.54" y2="14"></line><line x1="10.88" y1="21.94" x2="15.46" y2="14"></line></svg>`,
  'comments-community': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>`,
  'contact-forms': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>`,
  'content-management': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>`,
  'css-components': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>`,
  'database-storage': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>`,
  'development-tools': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>`,
  'hosting-deployment': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"></path></svg>`,
  'images-optimization': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>`,
  'interactive-scripts': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>`,
  'live-chat': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>`,
  'maps-geolocation': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon><line x1="8" y1="2" x2="8" y2="18"></line><line x1="16" y1="6" x2="16" y2="22"></line></svg>`,
  'media-players': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polygon points="10 8 16 12 10 16 10 8"></polygon></svg>`,
  'monitoring-errors': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>`,
  'newsletters-email': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>`,
  'payments-ecommerce': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>`,
  'search': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`,
  'security-spam-protection': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`,
  'static-site-generators': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>`,
  'surveys-feedback': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path></svg>`,
  'typography-fonts': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 7 4 4 20 4 20 7"></polyline><line x1="9" y1="20" x2="15" y2="20"></line><line x1="12" y1="4" x2="12" y2="20"></line></svg>`,
  'tutorials': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>`
};

const TOOLS_DATA_FILE = path.join(__dirname, '..', 'asset', 'json', 'tools-data.json');
let toolsDataCache = global.__staticstack_tools_data_cache || null;

function getToolsData() {
  if (!toolsDataCache) {
    try {
      if (fs.existsSync(TOOLS_DATA_FILE)) {
        toolsDataCache = JSON.parse(fs.readFileSync(TOOLS_DATA_FILE, 'utf8'));
        global.__staticstack_tools_data_cache = toolsDataCache;
      }
    } catch (e) {}
  }
  return toolsDataCache || [];
}

let viewsCacheWriteTimer = null;
function persistViewsCacheAsync() {
  if (viewsCacheWriteTimer) clearTimeout(viewsCacheWriteTimer);
  viewsCacheWriteTimer = setTimeout(() => {
    viewsCacheWriteTimer = null;
    fs.promises.writeFile(VIEWS_CACHE_FILE, JSON.stringify(allToolViewsCache, null, 2)).catch(() => {});
  }, 500);
}

let likesCacheWriteTimer = null;
function persistLikesCacheAsync() {
  if (likesCacheWriteTimer) clearTimeout(likesCacheWriteTimer);
  likesCacheWriteTimer = setTimeout(() => {
    likesCacheWriteTimer = null;
    fs.promises.writeFile(LIKES_CACHE_FILE, JSON.stringify(allToolLikesCache, null, 2)).catch(() => {});
  }, 500);
}

function getDomainFromUrl(url) {
  try {
    if (!url) return '';
    const u = new URL(url);
    return u.hostname.replace(/^www\./, '');
  } catch (e) {
    return '';
  }
}

function buildTopToolsList(viewsMap = {}) {
  const categories = getToolsData();

  if (!categories || !categories.length) {
    return DEFAULT_TOP_TOOLS;
  }

  const list = [];
  categories.forEach(cat => {
    (cat.tools || []).forEach(t => {
      const key = `htmlstatic-${cat.slug}-${t.slug}`;
      const views = Number(viewsMap[key]) || 0;
      let badgeClass = 'badge-freemium';
      const pBadge = (t.badges && t.badges[0]) || 'Free';
      const pBadgeLower = pBadge.toLowerCase();
      if (pBadgeLower.includes('open source')) {
        badgeClass = 'badge-open-source';
      } else if (pBadgeLower.includes('freemium')) {
        badgeClass = 'badge-freemium';
      } else if (pBadgeLower.includes('free')) {
        badgeClass = 'badge-free';
      } else if (pBadgeLower.includes('paid')) {
        badgeClass = 'badge-paid';
      }

      const domain = getDomainFromUrl(t.websiteUrl);

      list.push({
        name: t.name,
        slug: t.slug,
        desc: t.description,
        description: t.description,
        url: `/tools/${cat.slug}/${t.slug}`,
        categorySlug: cat.slug,
        categoryTitle: cat.title,
        primaryBadge: pBadge,
        badgeClass: badgeClass,
        websiteUrl: t.websiteUrl || '',
        domain: domain,
        faviconUrl: `/tools/${cat.slug}/${t.slug}-icon.webp`,
        key: key,
        iconSvg: CATEGORY_ICONS[cat.slug] || CATEGORY_ICONS['development-tools'],
        views: views
      });
    });
  });

  list.sort((a, b) => {
    if (b.views !== a.views) return b.views - a.views;
    return a.name.localeCompare(b.name);
  });

  return list;
}

const DEFAULT_TOP_TOOLS = [
  {
    name: 'imgmov',
    slug: 'imgmov',
    desc: 'AI generator for commercial product videos, images, and visual assets.',
    url: '/tools/ai-content-creation/imgmov',
    categorySlug: 'ai-content-creation',
    categoryTitle: 'AI & Content Creation',
    primaryBadge: 'Freemium',
    badgeClass: 'badge-freemium',
    iconSvg: CATEGORY_ICONS['ai-content-creation'],
    views: 21
  },
  {
    name: 'Pic2SVG',
    slug: 'pic2svg',
    desc: 'Convert raster images into scalable, editable SVG vector paths.',
    url: '/tools/images-optimization/pic2svg',
    categorySlug: 'images-optimization',
    categoryTitle: 'Images & Optimization',
    primaryBadge: 'Freemium',
    badgeClass: 'badge-freemium',
    iconSvg: CATEGORY_ICONS['images-optimization'],
    views: 13
  },
  {
    name: 'ChatGPT',
    slug: 'chatgpt',
    desc: 'The leading conversational AI model for drafting copy and content.',
    url: '/tools/ai-content-creation/chatgpt',
    categorySlug: 'ai-content-creation',
    categoryTitle: 'AI & Content Creation',
    primaryBadge: 'Freemium',
    badgeClass: 'badge-freemium',
    iconSvg: CATEGORY_ICONS['ai-content-creation'],
    views: 4
  },
  {
    name: 'CountAPI',
    slug: 'countapi',
    desc: 'Free, key-based hit counter and view tracking API.',
    url: '/tools/analytics-privacy/countapi',
    categorySlug: 'analytics-privacy',
    categoryTitle: 'Analytics & Privacy',
    primaryBadge: 'Open Source',
    badgeClass: 'badge-open-source',
    iconSvg: CATEGORY_ICONS['analytics-privacy'],
    views: 4
  }
];

// Initialize topToolsCache immediately from local views cache
if (!topToolsCache) {
  topToolsCache = buildTopToolsList(allToolViewsCache).slice(0, 4);
  global.__staticstack_top_tools_cache = topToolsCache;
}

async function refreshTopToolsCache() {
  if (isRefreshingTopTools) return;
  isRefreshingTopTools = true;
  try {
    // 1. Sync recorded views with PostgreSQL tool_views table
    try {
      const dbRes = await pool.query('SELECT tool_key, views FROM tool_views');
      if (dbRes && dbRes.rows) {
        dbRes.rows.forEach(r => {
          const cnt = parseInt(r.views, 10) || 0;
          if (r.tool_key) {
            allToolViewsCache[r.tool_key] = Math.max(allToolViewsCache[r.tool_key] || 0, cnt);
          }
        });
      }
    } catch (dbErr) {
      // Postgres pool might still be connecting
    }

    // 2. Persist updated viewsMap to cache file asynchronously
    persistViewsCacheAsync();

    // 3. Build updated top tools list
    const top4 = buildTopToolsList(allToolViewsCache).slice(0, 4);
    if (top4.length > 0) {
      topToolsCache = top4;
      global.__staticstack_top_tools_cache = top4;
      topToolsLastFetch = Date.now();
      global.__staticstack_top_tools_last_fetch = topToolsLastFetch;
    }
  } catch (err) {
    console.error('[TopTools] Error refreshing view cache:', err.message);
  } finally {
    isRefreshingTopTools = false;
  }
}

async function getTopTools() {
  topToolsCache = buildTopToolsList(allToolViewsCache).slice(0, 4);
  global.__staticstack_top_tools_cache = topToolsCache;
  return topToolsCache;
}

function updateToolView(key, views) {
  if (!key) return;
  const num = Number(views) || 0;
  allToolViewsCache[key] = num;
  if (global.__staticstack_all_tool_views) {
    global.__staticstack_all_tool_views[key] = num;
  }
  topToolsCache = buildTopToolsList(allToolViewsCache).slice(0, 4);
  global.__staticstack_top_tools_cache = topToolsCache;
  persistViewsCacheAsync();
  pool.query(
    `INSERT INTO tool_views (tool_key, views, updated_at)
     VALUES ($1, $2, NOW())
     ON CONFLICT (tool_key) DO UPDATE SET views = EXCLUDED.views, updated_at = NOW()`,
    [key, num]
  ).catch(() => {});
  return topToolsCache;
}

let cachedForumTopics = [
  { id: 3, title: 'Welcome to the StaticStack Announcements Channel!' },
  { id: 4, title: 'If you see a tool that is not in the right category.' },
  { id: 5, title: 'StaticStack Is Growing!' },
  { id: 6, title: 'StaticStack Website Discussion' },
  { id: 7, title: 'StaticStack Introduces Category Hubs: Explore Tools, Resources, and FAQs' }
];

async function syncForumTopics() {
  try {
    const res = await pool.query('SELECT id, title FROM forum_topics WHERE is_hidden = FALSE ORDER BY id ASC');
    if (res && res.rows && res.rows.length) {
      cachedForumTopics = res.rows.map(r => ({ id: Number(r.id), title: r.title }));
    }
  } catch (e) {}
  return cachedForumTopics;
}
syncForumTopics().catch(() => {});

// Initialize singleton PostgreSQL pool with SSL
const pool = global.__staticstack_pg_pool || new Pool({
  host: process.env.DB_HOST || 'psql.fr-roub1.bengt.wasmernet.com',
  port: parseInt(process.env.DB_PORT, 10) || 20184,
  database: process.env.DB_NAME || 'staticstack_forum',
  user: process.env.DB_USERNAME || 'user_37640154',
  password: process.env.DB_PASSWORD || 'pw_tPEkBaA5KVeRRS9JlwCEJ6busfl2hcKX',
  ssl: { rejectUnauthorized: false },
  max: 10,
  idleTimeoutMillis: 30000
});
global.__staticstack_pg_pool = pool;

if (!global.__staticstack_db_initialized) {
  global.__staticstack_db_initialized = true;
  // Ensure tool_view_ips, tool_likes, and tool_like_ips tables exist
  pool.query(`
    CREATE TABLE IF NOT EXISTS tool_view_ips (
      ip VARCHAR(64) NOT NULL,
      tool_key VARCHAR(128) NOT NULL,
      viewed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
      PRIMARY KEY (ip, tool_key)
    );
    CREATE INDEX IF NOT EXISTS idx_tool_view_ips_time ON tool_view_ips (viewed_at);
    CREATE INDEX IF NOT EXISTS idx_tool_view_ips_key ON tool_view_ips (tool_key);
    CREATE TABLE IF NOT EXISTS tool_views (
      tool_key VARCHAR(128) PRIMARY KEY,
      views INTEGER NOT NULL DEFAULT 0,
      updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS tool_view_events (
      id SERIAL PRIMARY KEY,
      ip VARCHAR(64) NOT NULL,
      tool_key VARCHAR(128) NOT NULL,
      viewed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_tool_view_events_time ON tool_view_events (viewed_at);
    CREATE INDEX IF NOT EXISTS idx_tool_view_events_key ON tool_view_events (tool_key);
    CREATE INDEX IF NOT EXISTS forum_topics_visible_updated_idx ON forum_topics (updated_at DESC) WHERE is_hidden = FALSE;
    CREATE INDEX IF NOT EXISTS forum_replies_visible_topic_idx ON forum_replies (topic_id, created_at ASC) WHERE is_hidden = FALSE;
    CREATE TABLE IF NOT EXISTS tool_likes (
      tool_slug VARCHAR(160) PRIMARY KEY,
      likes INTEGER NOT NULL DEFAULT 0,
      updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS tool_like_ips (
      ip VARCHAR(64) NOT NULL,
      tool_slug VARCHAR(160) NOT NULL,
      liked_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
      PRIMARY KEY (ip, tool_slug)
    );
    CREATE INDEX IF NOT EXISTS idx_forum_votes_topic_id ON forum_votes (topic_id) WHERE topic_id IS NOT NULL;
    CREATE INDEX IF NOT EXISTS idx_forum_votes_reply_id ON forum_votes (reply_id) WHERE reply_id IS NOT NULL;
    ALTER TABLE forum_topics ADD COLUMN IF NOT EXISTS accepted_reply_id INTEGER REFERENCES forum_replies(id) ON DELETE SET NULL;
    ALTER TABLE forum_topics ADD COLUMN IF NOT EXISTS tool_slug VARCHAR(160);
    CREATE INDEX IF NOT EXISTS idx_forum_topics_tool_slug ON forum_topics (tool_slug) WHERE tool_slug IS NOT NULL;
    CREATE TABLE IF NOT EXISTS user_stack_bookmarks (
      user_id INTEGER NOT NULL,
      tool_slug VARCHAR(160) NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
      PRIMARY KEY (user_id, tool_slug)
    );
    CREATE TABLE IF NOT EXISTS tool_comments (
      id SERIAL PRIMARY KEY,
      tool_slug VARCHAR(160) NOT NULL,
      user_id INTEGER NOT NULL REFERENCES forum_users(id) ON DELETE CASCADE,
      body TEXT NOT NULL,
      is_hidden BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_tool_comments_slug ON tool_comments (tool_slug, created_at DESC);
    INSERT INTO forum_categories (slug, name, description) VALUES
      ('announcements', 'Announcements', 'Official news, platform updates, and announcements from StaticStack.'),
      ('help', 'Help and Questions', 'Ask questions about building and maintaining static websites.'),
      ('tools', 'Tools and Components', 'Share useful tools, scripts, libraries, and components.'),
      ('showcase', 'Show and Tell', 'Show the static websites and projects you are building.'),
      ('discussion', 'General Discussion', 'Talk about HTML, CSS, JavaScript, and the static web.'),
      ('support', 'StaticStack Support', 'Question and answer only about the StaticStack website.'),
      ('tools-discussion', 'Tools Discussion', 'Discussions and comments about tools in the StaticStack directory.')
    ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description;
  `).then(async () => {
    purgeStaleStackBookmarks().catch(() => {});
    try {
      const dbLikes = await pool.query('SELECT tool_slug, likes FROM tool_likes');
      for (const row of dbLikes.rows) {
        const dbVal = Number(row.likes) || 0;
        const localVal = Number(allToolLikesCache[row.tool_slug]) || 0;
        if (dbVal > localVal) {
          allToolLikesCache[row.tool_slug] = dbVal;
        }
      }
      const syncSlugs = [];
      const syncCounts = [];
      for (const [slug, count] of Object.entries(allToolLikesCache)) {
        const num = Number(count) || 0;
        if (num > 0) {
          syncSlugs.push(slug);
          syncCounts.push(num);
        }
      }
      if (syncSlugs.length > 0) {
        await pool.query(
          `INSERT INTO tool_likes (tool_slug, likes, updated_at)
           SELECT s, c, NOW()
           FROM UNNEST($1::text[], $2::int[]) AS t(s, c)
           ON CONFLICT (tool_slug) DO UPDATE SET likes = GREATEST(tool_likes.likes, EXCLUDED.likes)`,
          [syncSlugs, syncCounts]
        );
      }
      persistLikesCacheAsync();
    } catch {}
    try {
      // Prune rolling 14-day view events and 48-hour IP cooldown rows
      await pool.query("DELETE FROM tool_view_events WHERE viewed_at < NOW() - INTERVAL '14 days'");
      await pool.query("DELETE FROM tool_view_ips WHERE viewed_at < NOW() - INTERVAL '48 hours'");

      // One-time backfill of recent tool_view_ips into tool_view_events if empty
      await pool.query(`
        INSERT INTO tool_view_events (ip, tool_key, viewed_at)
        SELECT ip, tool_key, viewed_at FROM tool_view_ips
        WHERE viewed_at > NOW() - INTERVAL '14 days'
          AND NOT EXISTS (SELECT 1 FROM tool_view_events LIMIT 1)
      `);

      // Sync persistent tool_views counts with local cache
      const dbViews = await pool.query('SELECT tool_key, views FROM tool_views');
      for (const row of dbViews.rows) {
        const dbVal = Number(row.views) || 0;
        const localVal = Number(allToolViewsCache[row.tool_key]) || 0;
        if (dbVal > localVal) {
          allToolViewsCache[row.tool_key] = dbVal;
        }
      }
      const viewKeys = [];
      const viewCounts = [];
      for (const [k, count] of Object.entries(allToolViewsCache)) {
        const num = Number(count) || 0;
        if (num > 0) {
          viewKeys.push(k);
          viewCounts.push(num);
        }
      }
      if (viewKeys.length > 0) {
        await pool.query(
          `INSERT INTO tool_views (tool_key, views, updated_at)
           SELECT k, v, NOW()
           FROM UNNEST($1::text[], $2::int[]) AS t(k, v)
           ON CONFLICT (tool_key) DO UPDATE SET views = GREATEST(tool_views.views, EXCLUDED.views)`,
          [viewKeys, viewCounts]
        );
      }
      topToolsCache = buildTopToolsList(allToolViewsCache).slice(0, 4);
      global.__staticstack_top_tools_cache = topToolsCache;
      persistViewsCacheAsync();
    } catch {}
  }).catch(() => {});

  // Background warm-up once per process
  setTimeout(() => {
    refreshTopToolsCache().catch(() => {});
  }, 1500);
}

// 24-hour IP-based tool view rate limiting (1 view per day per IP)
const VIEW_COOLDOWN_MS = 24 * 60 * 60 * 1000;
const IP_VIEWS_FILE = path.join(ROOT_DIR, 'asset', 'json', 'tool-view-ips.json');
let toolIpTimestamps = {}; // { [tool_key]: { [ip]: timestamp } }

try {
  if (fs.existsSync(IP_VIEWS_FILE)) {
    toolIpTimestamps = JSON.parse(fs.readFileSync(IP_VIEWS_FILE, 'utf8'));
  }
} catch (e) {
  toolIpTimestamps = {};
}

let persistIpViewsTimeout = null;
function persistIpViewsAsync() {
  if (persistIpViewsTimeout) return;
  persistIpViewsTimeout = setTimeout(() => {
    persistIpViewsTimeout = null;
    try {
      // Prune entries older than 48 hours to prevent unbounded file growth
      const cutoff = Date.now() - (48 * 60 * 60 * 1000);
      for (const tKey of Object.keys(toolIpTimestamps)) {
        for (const [ipAddr, ts] of Object.entries(toolIpTimestamps[tKey] || {})) {
          if (ts < cutoff) {
            delete toolIpTimestamps[tKey][ipAddr];
          }
        }
        if (Object.keys(toolIpTimestamps[tKey]).length === 0) {
          delete toolIpTimestamps[tKey];
        }
      }
      fs.writeFileSync(IP_VIEWS_FILE, JSON.stringify(toolIpTimestamps, null, 2), 'utf8');
    } catch (err) {
      console.error('[Views] Failed to persist tool-view-ips:', err.message);
    }
  }, 1000);
}

function getClientIp(req) {
  if (req.headers['cf-connecting-ip']) {
    return req.headers['cf-connecting-ip'].trim();
  }
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    const list = forwarded.split(',');
    if (list.length > 0 && list[0].trim()) {
      return list[0].trim();
    }
  }
  const rawIp = req.headers['x-real-ip'] || (req.socket && req.socket.remoteAddress) || '127.0.0.1';
  return rawIp.startsWith('::ffff:') ? rawIp.slice(7) : rawIp;
}

async function recordToolView(req, key, hitRequested = true) {
  if (!key || typeof key !== 'string') return { error: 'Invalid key' };
  const cleanKey = key.trim();
  const ip = getClientIp(req);
  const now = Date.now();

  let alreadyViewed = false;
  let lastViewed = 0;

  // 1. Check local persistent IP file (strictly 1-view-per-day-per-IP)
  if (toolIpTimestamps[cleanKey] && toolIpTimestamps[cleanKey][ip]) {
    lastViewed = Number(toolIpTimestamps[cleanKey][ip]) || 0;
    if (now - lastViewed < VIEW_COOLDOWN_MS) {
      alreadyViewed = true;
    }
  }

  // 2. Check PostgreSQL database if connected
  if (!alreadyViewed) {
    try {
      const res = await pool.query(
        "SELECT viewed_at FROM tool_view_ips WHERE ip = $1 AND tool_key = $2 AND viewed_at > NOW() - INTERVAL '24 hours'",
        [ip, cleanKey]
      );
      if (res.rows.length > 0) {
        alreadyViewed = true;
        lastViewed = new Date(res.rows[0].viewed_at).getTime();
        if (!toolIpTimestamps[cleanKey]) toolIpTimestamps[cleanKey] = {};
        toolIpTimestamps[cleanKey][ip] = lastViewed;
      }
    } catch (e) {}
  }

  const shouldHit = hitRequested && !alreadyViewed;
  let currentCount = allToolViewsCache[cleanKey] !== undefined ? Number(allToolViewsCache[cleanKey]) : 0;

  if (shouldHit) {
    if (!toolIpTimestamps[cleanKey]) toolIpTimestamps[cleanKey] = {};
    toolIpTimestamps[cleanKey][ip] = now;
    persistIpViewsAsync();

    // Increment local verified counter
    currentCount += 1;
    allToolViewsCache[cleanKey] = currentCount;
    topToolsCache = buildTopToolsList(allToolViewsCache).slice(0, 4);
    global.__staticstack_top_tools_cache = topToolsCache;
    persistViewsCacheAsync();

    // Record to PostgreSQL if connected
    try {
      await pool.query(
        `INSERT INTO tool_view_ips (ip, tool_key, viewed_at)
         VALUES ($1, $2, NOW())
         ON CONFLICT (ip, tool_key)
         DO UPDATE SET viewed_at = NOW()`,
        [ip, cleanKey]
      );
      const countRes = await pool.query(
        `INSERT INTO tool_views (tool_key, views, updated_at)
         VALUES ($1, $2, NOW())
         ON CONFLICT (tool_key)
         DO UPDATE SET views = GREATEST(tool_views.views + 1, EXCLUDED.views), updated_at = NOW()
         RETURNING views`,
        [cleanKey, currentCount]
      );
      if (countRes.rows.length > 0) {
        currentCount = Number(countRes.rows[0].views) || currentCount;
        allToolViewsCache[cleanKey] = currentCount;
      }
      await pool.query(
        `INSERT INTO tool_view_events (ip, tool_key, viewed_at) VALUES ($1, $2, NOW())`,
        [ip, cleanKey]
      );

      // Throttled cleanup (at most once per hour) to keep rolling 14-day window bounded
      const lastPrune = global.__staticstack_last_view_prune || 0;
      if (now - lastPrune > 60 * 60 * 1000) {
        global.__staticstack_last_view_prune = now;
        pool.query("DELETE FROM tool_view_events WHERE viewed_at < NOW() - INTERVAL '14 days'").catch(() => {});
        pool.query("DELETE FROM tool_view_ips WHERE viewed_at < NOW() - INTERVAL '48 hours'").catch(() => {});
      }
    } catch (e) {}

    return {
      key: cleanKey,
      value: currentCount,
      counted: true,
      cooldown_hours: 24
    };
  } else {
    // Already viewed within 24h from this IP -> DO NOT INCREMENT!
    const timeRemaining = lastViewed ? Math.max(0, VIEW_COOLDOWN_MS - (now - lastViewed)) : 0;
    return {
      key: cleanKey,
      value: currentCount,
      counted: false,
      cooldown_hours: 24,
      cooldown_remaining_seconds: Math.ceil(timeRemaining / 1000)
    };
  }
}

async function recordToolLike(req, slug, hitRequested = false) {
  if (!slug || typeof slug !== 'string') return { error: 'Invalid slug' };
  const cleanSlug = slug.trim().replace(/\.html$/, '');
  const ip = getClientIp(req);

  let currentCount = allToolLikesCache[cleanSlug] !== undefined ? Number(allToolLikesCache[cleanSlug]) : 0;
  let alreadyLiked = false;

  try {
    const ipRes = await pool.query(
      'SELECT 1 FROM tool_like_ips WHERE ip = $1 AND tool_slug = $2',
      [ip, cleanSlug]
    );
    if (ipRes.rows.length > 0) {
      alreadyLiked = true;
    }
  } catch (e) {}

  if (hitRequested && !alreadyLiked) {
    currentCount += 1;
    allToolLikesCache[cleanSlug] = currentCount;
    persistLikesCacheAsync();
    alreadyLiked = true;

    try {
      await pool.query(
        `INSERT INTO tool_like_ips (ip, tool_slug, liked_at)
         VALUES ($1, $2, NOW())
         ON CONFLICT (ip, tool_slug) DO NOTHING`,
        [ip, cleanSlug]
      );
      await pool.query(
        `INSERT INTO tool_likes (tool_slug, likes, updated_at)
         VALUES ($1, $2, NOW())
         ON CONFLICT (tool_slug) DO UPDATE SET likes = $2, updated_at = NOW()`,
        [cleanSlug, currentCount]
      );
    } catch (e) {}

    return {
      slug: cleanSlug,
      likes: currentCount,
      liked: true,
      counted: true
    };
  }

  return {
    slug: cleanSlug,
    likes: currentCount,
    liked: alreadyLiked,
    counted: false
  };
}

const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID || 'Ov23liDIeZsYUApYQwiD';
const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET || '8d91e6a78d709127370caedb9c2fe4af89a02b0f';
const SESSION_SECRET = process.env.SESSION_SECRET || 'e2ebd658d6c89eba64ecea98029d623aa3aa25d7e09e1c1b267496eaa6a3fceb';
const ADMIN_GITHUB_LOGIN = (process.env.ADMIN_GITHUB_LOGIN || 'E6WeB').toLowerCase().trim();
const SESSION_COOKIE_NAME = process.env.SESSION_COOKIE || 'staticstack_forum_session';
const cookieFlags = (process.env.APP_BASE_URL || '').startsWith('https')
  ? 'SameSite=Lax; Secure'
  : 'SameSite=Lax';

function getAppBaseUrl(req) {
  if (process.env.APP_BASE_URL) return process.env.APP_BASE_URL.replace(/\/+$/, '');
  const host = req.headers.host || 'www.staticstack.app';
  const proto = req.headers['x-forwarded-proto'] || (host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https');
  return `${proto}://${host}`;
}

const escapeHtml = (str) =>
  String(str || '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));

function parseCookies(req) {
  const list = {};
  const rc = req.headers.cookie;
  if (rc) {
    rc.split(';').forEach(cookie => {
      const parts = cookie.split('=');
      list[parts.shift().trim()] = decodeURIComponent(parts.join('='));
    });
  }
  return list;
}

function signSession(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('hex');
  return `${body}.${sig}`;
}

function verifySession(raw) {
  if (!raw || !raw.includes('.')) return null;
  const [body, sig] = raw.split('.', 2);
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('hex');
  if (!crypto.timingSafeEqual(Buffer.from(sig, 'utf8'), Buffer.from(expectedSig, 'utf8'))) {
    return null;
  }
  try {
    const data = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!data || !data.uid || !data.exp || data.exp < Date.now()) return null;
    const login = (data.login || '').toLowerCase().trim();
    data.admin = ADMIN_GITHUB_LOGIN !== '' && login === ADMIN_GITHUB_LOGIN;
    return data;
  } catch {
    return null;
  }
}

function getCurrentUser(req) {
  const cookies = parseCookies(req);
  return verifySession(cookies[SESSION_COOKIE_NAME]);
}

function sendJson(res, data, status = 200) {
  const payload = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
  });
  res.end(payload);
}

function sendError(res, message, status = 400) {
  sendJson(res, { error: message }, status);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 1000000) {
        req.destroy();
        reject(new Error('Request body too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', reject);
  });
}

// Main API Handler
async function handleApi(req, res, pathname, query) {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
    });
    res.end();
    return true;
  }

  const action = query.action || 'bootstrap';
  const user = getCurrentUser(req);

const BOOTSTRAP_STATS_TTL = 30 * 1000;
let bootstrapStatsCache = global.__staticstack_bootstrap_stats_cache || null;
let bootstrapStatsLastFetch = global.__staticstack_bootstrap_stats_last_fetch || 0;

function invalidateBootstrapStatsCache() {
  bootstrapStatsCache = null;
  bootstrapStatsLastFetch = 0;
  global.__staticstack_bootstrap_stats_cache = null;
  global.__staticstack_bootstrap_stats_last_fetch = 0;
}

  try {
    if (action === 'bootstrap') {
      recordToolView(req, 'htmlstatic-community-hub', true).catch(() => {});
      const now = Date.now();
      let catsRows;
      let st;
      let topTools;

      if (bootstrapStatsCache && (now - bootstrapStatsLastFetch) < BOOTSTRAP_STATS_TTL) {
        ({ catsRows, st } = bootstrapStatsCache);
        topTools = await getTopTools();
      } else {
        const [catsResult, statsRes, fetchedTopTools] = await Promise.all([
          pool.query(`
            SELECT
              c.id, c.slug, c.name, c.description,
              (SELECT COUNT(*)::int FROM forum_topics t WHERE t.category_id = c.id AND t.is_hidden = FALSE) AS topics_count,
              (
                (SELECT COUNT(*)::int FROM forum_topics t WHERE t.category_id = c.id AND t.is_hidden = FALSE) +
                (SELECT COUNT(*)::int FROM forum_replies r JOIN forum_topics t ON t.id = r.topic_id WHERE t.category_id = c.id AND t.is_hidden = FALSE AND r.is_hidden = FALSE)
              ) AS posts_count,
              lt.id AS latest_topic_id,
              lt.title AS latest_topic_title,
              lt.updated_at AS latest_topic_at,
              COALESCE(lu.display_name, lu.login) AS latest_topic_author
            FROM forum_categories c
            LEFT JOIN LATERAL (
              SELECT t.id, t.title, t.updated_at, t.user_id
              FROM forum_topics t
              WHERE t.category_id = c.id AND t.is_hidden = FALSE
              ORDER BY t.updated_at DESC
              LIMIT 1
            ) lt ON TRUE
            LEFT JOIN forum_users lu ON lu.id = lt.user_id
            ORDER BY (c.slug = 'announcements') DESC, c.name ASC
          `),
          pool.query(`
            SELECT
              (SELECT COUNT(*)::int FROM forum_topics WHERE is_hidden = FALSE) AS topics_count,
              (SELECT COUNT(*)::int FROM forum_replies WHERE is_hidden = FALSE) AS replies_count,
              (SELECT COUNT(*)::int FROM forum_users) AS users_count,
              (SELECT COUNT(*)::int FROM forum_votes) AS votes_count,
              (SELECT login FROM forum_users ORDER BY id DESC LIMIT 1) AS newest_login,
              (SELECT display_name FROM forum_users ORDER BY id DESC LIMIT 1) AS newest_display_name,
              (SELECT id FROM forum_topics WHERE is_hidden = FALSE ORDER BY updated_at DESC LIMIT 1) AS latest_topic_id,
              (SELECT title FROM forum_topics WHERE is_hidden = FALSE ORDER BY updated_at DESC LIMIT 1) AS latest_topic_title
          `),
          getTopTools()
        ]);
        catsRows = catsResult.rows;
        st = statsRes.rows[0] || {};
        topTools = fetchedTopTools;
        bootstrapStatsCache = { catsRows, st };
        bootstrapStatsLastFetch = now;
        global.__staticstack_bootstrap_stats_cache = bootstrapStatsCache;
        global.__staticstack_bootstrap_stats_last_fetch = bootstrapStatsLastFetch;
      }

      sendJson(res, {
        user: user ? {
          uid: user.uid,
          login: user.login,
          name: user.name,
          avatar: user.avatar,
          admin: Boolean(user.admin)
        } : null,
        categories: catsRows,
        top_tools: topTools,
        stats: {
          channels: catsRows.length,
          topics: st.topics_count || 0,
          replies: st.replies_count || 0,
          members: st.users_count || 0,
          votes: st.votes_count || 0,
          community_views: Number(allToolViewsCache['htmlstatic-community-hub']) || 0,
          newest_member_name: st.newest_display_name || st.newest_login || '',
          newest_member_login: st.newest_login || '',
          latest_topic_id: st.latest_topic_id || null,
          latest_topic_title: st.latest_topic_title || ''
        }
      });
      return true;
    }

    if (action === 'top_tools' || action === 'top-tools') {
      const topTools = await getTopTools();
      sendJson(res, { top_tools: topTools });
      return true;
    }

    if (action === 'tool-views' || action === 'tool_views') {
      if (!Object.keys(allToolViewsCache).length) {
        refreshTopToolsCache().catch(() => {});
      }
      sendJson(res, { views: allToolViewsCache });
      return true;
    }

    if (action === 'tool-view' || action === 'tool_view' || action === 'hit-view' || action === 'view') {
      const key = query.key || '';
      const hitRequested = query.hit !== '0' && query.hit !== 'false';
      const result = await recordToolView(req, key, hitRequested);
      sendJson(res, result);
      return true;
    }

    if (action === 'tool-likes' || action === 'tool_likes') {
      const total = Object.values(allToolLikesCache).reduce((a, b) => a + (Number(b) || 0), 0);
      sendJson(res, { likes: allToolLikesCache, total });
      return true;
    }

    if (action === 'tool-like' || action === 'tool_like' || action === 'like') {
      const slug = query.slug || query.key || '';
      const hitRequested = query.hit === '1' || query.hit === 'true' || req.method === 'POST';
      const result = await recordToolLike(req, slug, hitRequested);
      sendJson(res, result);
      return true;
    }

    if (action === 'categories') {
      const result = await pool.query("SELECT id, slug, name, description FROM forum_categories ORDER BY (slug = 'announcements') DESC, name ASC");
      sendJson(res, { categories: result.rows });
      return true;
    }

    if (action === 'create_category') {
      if (!user || !user.admin) return sendError(res, 'Admin access required.', 403);
      const data = await readBody(req);
      const name = String(data.name || '').trim();
      const rawSlug = String(data.slug || name).trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
      const slug = rawSlug.slice(0, 60);
      const description = String(data.description || '').trim().slice(0, 240);

      if (name.length < 2 || name.length > 60) return sendError(res, 'Channel name must be between 2 and 60 characters.');
      if (slug.length < 2) return sendError(res, 'Channel slug must be at least 2 characters (letters, numbers, hyphens).');

      const exists = await pool.query('SELECT id FROM forum_categories WHERE slug = $1', [slug]);
      if (exists.rows.length) return sendError(res, 'A channel with that slug already exists.', 409);

      const ins = await pool.query(
        'INSERT INTO forum_categories (slug, name, description) VALUES ($1, $2, $3) RETURNING id, slug, name, description',
        [slug, name, description]
      );
      invalidateBootstrapStatsCache();
      sendJson(res, { ok: true, category: ins.rows[0] }, 201);
      return true;
    }

    if (action === 'edit_category') {
      if (!user || !user.admin) return sendError(res, 'Admin access required.', 403);
      const data = await readBody(req);
      const id = parseInt(data.id, 10);
      const name = String(data.name || '').trim();
      const rawSlug = String(data.slug || name).trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
      let slug = rawSlug.slice(0, 60);
      const description = String(data.description || '').trim().slice(0, 240);

      if (!id) return sendError(res, 'Valid channel ID is required.');
      if (name.length < 2 || name.length > 60) return sendError(res, 'Channel name must be between 2 and 60 characters.');
      if (slug.length < 2) return sendError(res, 'Channel slug must be at least 2 characters.');

      const cur = await pool.query('SELECT id, slug FROM forum_categories WHERE id = $1', [id]);
      if (!cur.rows.length) return sendError(res, 'Channel not found.', 404);
      if (cur.rows[0].slug === 'announcements') slug = 'announcements';

      const dup = await pool.query('SELECT id FROM forum_categories WHERE slug = $1 AND id <> $2', [slug, id]);
      if (dup.rows.length) return sendError(res, 'Another channel already uses that slug.', 409);

      const upd = await pool.query(
        'UPDATE forum_categories SET name = $1, slug = $2, description = $3 WHERE id = $4 RETURNING id, slug, name, description',
        [name, slug, description, id]
      );
      invalidateBootstrapStatsCache();
      sendJson(res, { ok: true, category: upd.rows[0] });
      return true;
    }

    if (action === 'delete_category') {
      if (!user || !user.admin) return sendError(res, 'Admin access required.', 403);
      const data = await readBody(req);
      const id = parseInt(data.id, 10);
      if (!id) return sendError(res, 'Valid channel ID is required.');

      const cur = await pool.query('SELECT id, slug FROM forum_categories WHERE id = $1', [id]);
      if (!cur.rows.length) return sendError(res, 'Channel not found.', 404);
      if (cur.rows[0].slug === 'announcements') return sendError(res, 'The Announcements channel cannot be deleted.', 400);

      const used = await pool.query('SELECT COUNT(*)::int AS cnt FROM forum_topics WHERE category_id = $1', [id]);
      if (Number(used.rows[0]?.cnt || 0) > 0) {
        return sendError(res, 'Cannot delete a channel that still has discussions. Move or delete its topics first.', 400);
      }

      await pool.query('DELETE FROM forum_categories WHERE id = $1', [id]);
      invalidateBootstrapStatsCache();
      sendJson(res, { ok: true, id });
      return true;
    }

    if (action === 'topics') {
      const where = ['t.is_hidden = FALSE'];
      const params = [];
      let idx = 1;

      if (query.category) {
        where.push(`c.slug = $${idx++}`);
        params.push(String(query.category).slice(0, 80));
      }

      if (query.tool) {
        const cleanTool = String(query.tool).trim().toLowerCase().replace(/[^a-z0-9-_]/g, '').slice(0, 160);
        if (cleanTool) {
          where.push(`t.tool_slug = $${idx++}`);
          params.push(cleanTool);
        }
      }

      if (query.q) {
        const needle = `%${String(query.q).slice(0, 100)}%`;
        where.push(`(t.title ILIKE $${idx} OR t.body ILIKE $${idx} OR u.login ILIKE $${idx})`);
        params.push(needle);
        idx++;
      }

      const rawLimit = parseInt(query.limit, 10);
      const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 100) : 20;
      const rawOffset = parseInt(query.offset, 10);
      const offset = Number.isFinite(rawOffset) && rawOffset >= 0 ? rawOffset : 0;

      const countSql = `
        SELECT COUNT(*)::int AS total
        FROM forum_topics t
        JOIN forum_categories c ON c.id = t.category_id
        JOIN forum_users u ON u.id = t.user_id
        WHERE ${where.join(' AND ')}
      `;
      const countRes = await pool.query(countSql, params);
      const total = Number(countRes.rows[0]?.total || 0);

      const listParams = params.slice();
      listParams.push(user ? user.uid : 0);
      const voterIdx = idx++;
      listParams.push(limit);
      const limitIdx = idx++;
      listParams.push(offset);
      const offsetIdx = idx++;

      const sql = `
        SELECT t.id, t.title, t.body, t.created_at, t.updated_at, t.is_pinned, t.is_locked, t.accepted_reply_id, t.tool_slug,
               c.slug AS category_slug, c.name AS category_name,
               u.login, u.display_name, u.avatar_url, u.id AS author_id,
               (SELECT COUNT(*)::int FROM forum_replies r WHERE r.topic_id = t.id AND r.is_hidden = FALSE) AS reply_count,
               (SELECT COALESCE(SUM(v.value), 0)::int FROM forum_votes v WHERE v.topic_id = t.id) AS score,
               (SELECT v.value FROM forum_votes v WHERE v.topic_id = t.id AND v.user_id = $${voterIdx} LIMIT 1) AS my_vote,
               (SELECT COALESCE(ru.display_name, ru.login) FROM forum_replies r JOIN forum_users ru ON ru.id = r.user_id WHERE r.topic_id = t.id AND r.is_hidden = FALSE ORDER BY r.created_at DESC LIMIT 1) AS last_reply_user,
               (SELECT r.created_at FROM forum_replies r WHERE r.topic_id = t.id AND r.is_hidden = FALSE ORDER BY r.created_at DESC LIMIT 1) AS last_reply_at
        FROM forum_topics t
        JOIN forum_categories c ON c.id = t.category_id
        JOIN forum_users u ON u.id = t.user_id
        WHERE ${where.join(' AND ')}
        ORDER BY t.is_pinned DESC, t.updated_at DESC
        LIMIT $${limitIdx} OFFSET $${offsetIdx}
      `;

      const result = await pool.query(sql, listParams);
      const topicsWithViews = result.rows.map(t => ({
        ...t,
        views: Number(allToolViewsCache[`htmlstatic-community-topic-${t.id}`]) || 0
      }));
      sendJson(res, {
        topics: topicsWithViews,
        total,
        limit,
        offset,
        has_more: offset + topicsWithViews.length < total
      });
      return true;
    }

    if (action === 'topic') {
      const id = parseInt(query.id, 10);
      if (!id) return sendError(res, 'A valid topic ID is required.');

      const topicKey = `htmlstatic-community-topic-${id}`;
      const hitParam = query.hit !== '0' && query.hit !== 'false';
      recordToolView(req, topicKey, hitParam).catch(() => {});

      const voterId = user ? user.uid : 0;
      const isAdmin = Boolean(user && user.admin);

      const topicSql = `
        SELECT t.id, t.title, t.body, t.created_at, t.updated_at, t.is_pinned, t.is_locked, t.accepted_reply_id, t.tool_slug, t.is_hidden,
               c.slug AS category_slug, c.name AS category_name,
               u.login, u.display_name, u.avatar_url, u.id AS author_id,
               (SELECT COALESCE(SUM(v.value), 0)::int FROM forum_votes v WHERE v.topic_id = t.id) AS score,
               (SELECT v.value FROM forum_votes v WHERE v.topic_id = t.id AND v.user_id = $2 LIMIT 1) AS my_vote
        FROM forum_topics t
        JOIN forum_categories c ON c.id = t.category_id
        JOIN forum_users u ON u.id = t.user_id
        WHERE t.id = $1
      `;
      const topicRes = await pool.query(topicSql, [id, voterId]);
      const topic = topicRes.rows[0];

      if (!topic || (topic.is_hidden && !isAdmin)) {
        return sendError(res, 'Topic not found.', 404);
      }

      const repliesSql = `
        WITH reply_votes AS (
          SELECT
            v.reply_id,
            COALESCE(SUM(v.value), 0)::int AS score,
            MAX(CASE WHEN v.user_id = $2 THEN v.value ELSE NULL END) AS my_vote
          FROM forum_votes v
          JOIN forum_replies r2 ON r2.id = v.reply_id
          WHERE r2.topic_id = $1
          GROUP BY v.reply_id
        )
        SELECT r.id, r.body, r.created_at, r.updated_at, r.is_hidden,
               u.login, u.display_name, u.avatar_url, u.id AS author_id,
               COALESCE(rv.score, 0)::int AS score,
               rv.my_vote
        FROM forum_replies r
        JOIN forum_users u ON u.id = r.user_id
        LEFT JOIN reply_votes rv ON rv.reply_id = r.id
        WHERE r.topic_id = $1 AND (r.is_hidden = FALSE OR $3 = TRUE)
        ORDER BY r.created_at ASC
      `;
      const repliesRes = await pool.query(repliesSql, [id, voterId, isAdmin]);

      const topicData = {
        ...topic,
        views: Number(allToolViewsCache[topicKey]) || 0
      };

      sendJson(res, { topic: topicData, replies: repliesRes.rows });
      return true;
    }

    if (action === 'create_topic') {
      if (!user) return sendError(res, 'Sign in with GitHub to do that.', 401);
      const data = await readBody(req);
      const title = String(data.title || '').trim();
      const body = String(data.body || '').trim();
      const slug = String(data.category || '').trim();

      if (title.length < 5 || title.length > 180) return sendError(res, 'Title must be between 5 and 180 characters.');
      if (body.length < 10 || body.length > 20000) return sendError(res, 'Post must be between 10 and 20,000 characters.');

      const catRes = await pool.query('SELECT id FROM forum_categories WHERE slug = $1', [slug]);
      if (!catRes.rows.length) return sendError(res, 'Choose a valid category.');
      const catId = catRes.rows[0].id;

      if (slug === 'announcements' && !user.admin) {
        return sendError(res, 'Only administrators can post in Announcements.', 403);
      }

      const isPinned = Boolean(slug === 'announcements' || (user.admin && data.pinned));
      const toolSlug = String(data.tool_slug || '').trim().toLowerCase().replace(/[^a-z0-9-_]/g, '').slice(0, 160) || null;

      const insertRes = await pool.query(
        'INSERT INTO forum_topics (category_id, user_id, title, body, is_pinned, tool_slug) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
        [catId, user.uid, title, body, isPinned, toolSlug]
      );
      invalidateBootstrapStatsCache();
      sendJson(res, { ok: true, id: parseInt(insertRes.rows[0].id, 10) }, 201);
      return true;
    }

    if (action === 'edit_topic') {
      if (!user) return sendError(res, 'Sign in with GitHub to edit this discussion.', 401);
      const data = await readBody(req);
      const topicId = parseInt(data.id, 10);
      const title = String(data.title || '').trim();
      const body = String(data.body || '').trim();
      const slug = String(data.category || '').trim();

      if (!topicId) return sendError(res, 'A valid discussion ID is required.');
      if (title.length < 5 || title.length > 180) return sendError(res, 'Title must be between 5 and 180 characters.');
      if (body.length < 10 || body.length > 20000) return sendError(res, 'Post must be between 10 and 20,000 characters.');

      const existsRes = await pool.query(
        'SELECT id, user_id, category_id, is_locked, tool_slug FROM forum_topics WHERE id = $1 AND is_hidden = FALSE',
        [topicId]
      );
      if (!existsRes.rows.length) return sendError(res, 'Discussion not found.', 404);

      const topicRow = existsRes.rows[0];
      const isOwner = Number(topicRow.user_id) === Number(user.uid);
      const isAdmin = Boolean(user.admin);

      if (!isOwner && !isAdmin) {
        return sendError(res, 'You can only edit your own discussions.', 403);
      }

      if (topicRow.is_locked && !isAdmin) {
        return sendError(res, 'This discussion is locked and cannot be edited.', 403);
      }

      let catId = topicRow.category_id;
      let newCatSlug = '';
      let newCatName = '';
      if (slug) {
        const catRes = await pool.query('SELECT id, slug, name FROM forum_categories WHERE slug = $1', [slug]);
        if (!catRes.rows.length) return sendError(res, 'Choose a valid category.');
        if (slug === 'announcements' && !isAdmin) {
          return sendError(res, 'Only administrators can place discussions in Announcements.', 403);
        }
        catId = catRes.rows[0].id;
        newCatSlug = catRes.rows[0].slug;
        newCatName = catRes.rows[0].name;
      }

      const nextToolSlug = data.tool_slug !== undefined
        ? (String(data.tool_slug || '').trim().toLowerCase().replace(/[^a-z0-9-_]/g, '').slice(0, 160) || null)
        : (topicRow.tool_slug || null);

      const updateRes = await pool.query(
        `UPDATE forum_topics 
         SET title = $1, body = $2, category_id = $3, tool_slug = $4, updated_at = NOW() 
         WHERE id = $5 
         RETURNING id, title, body, updated_at, category_id, tool_slug`,
        [title, body, catId, nextToolSlug, topicId]
      );

      sendJson(res, {
        ok: true,
        id: topicId,
        title,
        body,
        category_slug: newCatSlug,
        category_name: newCatName,
        tool_slug: updateRes.rows[0].tool_slug,
        updated_at: updateRes.rows[0].updated_at
      });
      return true;
    }

    if (action === 'edit_reply') {
      if (!user) return sendError(res, 'Sign in with GitHub to edit this reply.', 401);
      const data = await readBody(req);
      const replyId = parseInt(data.id, 10);
      const body = String(data.body || '').trim();

      if (!replyId) return sendError(res, 'A valid reply ID is required.');
      if (body.length < 2 || body.length > 10000) return sendError(res, 'Reply must be between 2 and 10,000 characters.');

      const existsRes = await pool.query(
        `SELECT r.id, r.user_id, t.is_locked
         FROM forum_replies r
         JOIN forum_topics t ON t.id = r.topic_id
         WHERE r.id = $1 AND r.is_hidden = FALSE AND t.is_hidden = FALSE`,
        [replyId]
      );
      if (!existsRes.rows.length) return sendError(res, 'Reply not found.', 404);

      const replyRow = existsRes.rows[0];
      const isOwner = Number(replyRow.user_id) === Number(user.uid);
      const isAdmin = Boolean(user.admin);

      if (!isOwner && !isAdmin) {
        return sendError(res, 'You can only edit your own replies.', 403);
      }

      if (replyRow.is_locked && !isAdmin) {
        return sendError(res, 'This discussion is locked and replies cannot be edited.', 403);
      }

      const updateRes = await pool.query(
        `UPDATE forum_replies
         SET body = $1, updated_at = NOW()
         WHERE id = $2
         RETURNING id, body, updated_at`,
        [body, replyId]
      );

      sendJson(res, { ok: true, reply: updateRes.rows[0] });
      return true;
    }

    if (action === 'reply') {
      if (!user) return sendError(res, 'Sign in with GitHub to do that.', 401);
      const data = await readBody(req);
      const topicId = parseInt(data.topic_id, 10);
      const body = String(data.body || '').trim();

      if (!topicId || body.length < 2 || body.length > 10000) {
        return sendError(res, 'Reply must be between 2 and 10,000 characters.');
      }

      const topicRes = await pool.query('SELECT id, is_locked FROM forum_topics WHERE id = $1 AND is_hidden = FALSE', [topicId]);
      if (!topicRes.rows.length) return sendError(res, 'Topic not found.', 404);
      if (topicRes.rows[0].is_locked && !user.admin) {
        return sendError(res, 'This discussion has been locked by an administrator. Replies are disabled.', 403);
      }

      const replyRes = await pool.query(
        'INSERT INTO forum_replies (topic_id, user_id, body) VALUES ($1, $2, $3) RETURNING id',
        [topicId, user.uid, body]
      );
      await pool.query('UPDATE forum_topics SET updated_at = NOW() WHERE id = $1', [topicId]);
      invalidateBootstrapStatsCache();
      sendJson(res, { ok: true, id: parseInt(replyRes.rows[0].id, 10) }, 201);
      return true;
    }

    if (action === 'vote') {
      if (!user) return sendError(res, 'Sign in with GitHub to vote.', 401);
      const data = await readBody(req);
      const kind = data.kind === 'reply' ? 'reply' : 'topic';
      const targetId = parseInt(data.id, 10);
      const value = parseInt(data.value, 10);

      if (!targetId || ![1, -1].includes(value)) return sendError(res, 'Invalid vote.');

      const table = kind === 'reply' ? 'forum_replies' : 'forum_topics';
      const field = kind === 'reply' ? 'reply_id' : 'topic_id';

      const existsRes = await pool.query(`SELECT id FROM ${table} WHERE id = $1 AND is_hidden = FALSE`, [targetId]);
      if (!existsRes.rows.length) return sendError(res, 'Content not found.', 404);

      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const voteRes = await client.query(
          `SELECT id, value FROM forum_votes WHERE user_id = $1 AND ${field} = $2 FOR UPDATE`,
          [user.uid, targetId]
        );
        let newVote = value;

        if (voteRes.rows.length) {
          const old = voteRes.rows[0];
          if (old.value === value) {
            await client.query('DELETE FROM forum_votes WHERE id = $1', [old.id]);
            newVote = 0;
          } else {
            await client.query('UPDATE forum_votes SET value = $1, created_at = NOW() WHERE id = $2', [value, old.id]);
          }
        } else {
          await client.query(
            `INSERT INTO forum_votes (user_id, ${field}, value) VALUES ($1, $2, $3)`,
            [user.uid, targetId, value]
          );
        }

        await client.query('COMMIT');
        invalidateBootstrapStatsCache();
        sendJson(res, { ok: true, my_vote: newVote });
        return true;
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    }

    if (action === 'report') {
      if (!user) return sendError(res, 'Sign in with GitHub to report content.', 401);
      const data = await readBody(req);
      const kind = data.kind === 'reply' ? 'reply' : 'topic';
      const targetId = parseInt(data.id, 10);
      const reason = String(data.reason || '').trim();

      if (!targetId || reason.length < 5 || reason.length > 500) {
        return sendError(res, 'Please provide a reason between 5 and 500 characters.');
      }

      const table = kind === 'reply' ? 'forum_replies' : 'forum_topics';
      const field = kind === 'reply' ? 'reply_id' : 'topic_id';

      const existsRes = await pool.query(`SELECT id FROM ${table} WHERE id = $1`, [targetId]);
      if (!existsRes.rows.length) return sendError(res, 'Content not found.', 404);

      const repRes = await pool.query(
        `INSERT INTO forum_reports (reporter_id, ${field}, reason) VALUES ($1, $2, $3) RETURNING id`,
        [user.uid, targetId, reason]
      );
      sendJson(res, { ok: true, id: parseInt(repRes.rows[0].id, 10) }, 201);
      return true;
    }

    if (action === 'admin_reports') {
      if (!user || !user.admin) return sendError(res, 'Administrator access required.', 403);
      const sql = `
        SELECT rp.id, rp.reason, rp.status, rp.created_at, reporter.login AS reporter_login,
               t.id AS topic_id, t.title AS topic_title,
               r.id AS reply_id, r.body AS reply_body
        FROM forum_reports rp
        JOIN forum_users reporter ON reporter.id = rp.reporter_id
        LEFT JOIN forum_topics t ON t.id = rp.topic_id
        LEFT JOIN forum_replies r ON r.id = rp.reply_id
        WHERE rp.status = 'pending'
        ORDER BY rp.created_at ASC
        LIMIT 200
      `;
      const result = await pool.query(sql);
      sendJson(res, { reports: result.rows });
      return true;
    }

    if (action === 'moderate') {
      if (!user || !user.admin) return sendError(res, 'Administrator access required.', 403);
      const data = await readBody(req);
      const kind = data.kind === 'reply' ? 'reply' : 'topic';
      const targetId = parseInt(data.id, 10);
      const hidden = Boolean(data.hidden);

      if (!targetId) return sendError(res, 'Invalid content ID.');
      const table = kind === 'reply' ? 'forum_replies' : 'forum_topics';

      await pool.query(`UPDATE ${table} SET is_hidden = $1, updated_at = NOW() WHERE id = $2`, [hidden, targetId]);
      sendJson(res, { ok: true });
      return true;
    }

    if (action === 'review_report') {
      if (!user || !user.admin) return sendError(res, 'Administrator access required.', 403);
      const data = await readBody(req);
      const targetId = parseInt(data.id, 10);
      const status = data.status === 'dismissed' ? 'dismissed' : 'resolved';

      if (!targetId) return sendError(res, 'Invalid report ID.');
      await pool.query('UPDATE forum_reports SET status = $1, reviewed_by = $2, reviewed_at = NOW() WHERE id = $3', [
        status,
        user.uid,
        targetId
      ]);
      sendJson(res, { ok: true });
      return true;
    }

    if (action === 'delete_topic') {
      if (!user) return sendError(res, 'Sign in with GitHub to delete your discussion.', 401);
      const data = await readBody(req);
      const topicId = parseInt(data.id, 10);

      if (!topicId) return sendError(res, 'Invalid discussion ID.');
      const existsRes = await pool.query('SELECT id, user_id FROM forum_topics WHERE id = $1', [topicId]);
      if (!existsRes.rows.length) return sendError(res, 'Discussion not found.', 404);

      const topicRow = existsRes.rows[0];
      const isOwner = Number(topicRow.user_id) === Number(user.uid);
      const isAdmin = Boolean(user.admin);

      if (!isOwner && !isAdmin) {
        return sendError(res, 'You can only delete your own discussions.', 403);
      }

      await pool.query('DELETE FROM forum_topics WHERE id = $1', [topicId]);
      sendJson(res, { ok: true, id: topicId });
      return true;
    }

    if (action === 'delete_reply') {
      if (!user) return sendError(res, 'Sign in with GitHub to delete your reply.', 401);
      const data = await readBody(req);
      const replyId = parseInt(data.id, 10);

      if (!replyId) return sendError(res, 'Invalid reply ID.');
      const existsRes = await pool.query('SELECT id, user_id FROM forum_replies WHERE id = $1', [replyId]);
      if (!existsRes.rows.length) return sendError(res, 'Reply not found.', 404);

      const replyRow = existsRes.rows[0];
      const isOwner = Number(replyRow.user_id) === Number(user.uid);
      const isAdmin = Boolean(user.admin);

      if (!isOwner && !isAdmin) {
        return sendError(res, 'You can only delete your own replies.', 403);
      }

      await pool.query('DELETE FROM forum_replies WHERE id = $1', [replyId]);
      sendJson(res, { ok: true, id: replyId });
      return true;
    }

    if (action === 'pin_topic') {
      if (!user || !user.admin) return sendError(res, 'Administrator access required.', 403);
      const data = await readBody(req);
      const topicId = parseInt(data.id, 10);

      if (!topicId) return sendError(res, 'Invalid discussion ID.');
      const existsRes = await pool.query('SELECT id, is_pinned FROM forum_topics WHERE id = $1', [topicId]);
      if (!existsRes.rows.length) return sendError(res, 'Discussion not found.', 404);

      const newPinned = data.pinned !== undefined ? Boolean(data.pinned) : !existsRes.rows[0].is_pinned;
      const updateRes = await pool.query(
        'UPDATE forum_topics SET is_pinned = $1, updated_at = NOW() WHERE id = $2 RETURNING id, is_pinned',
        [newPinned, topicId]
      );
      sendJson(res, { ok: true, id: topicId, is_pinned: updateRes.rows[0].is_pinned });
      return true;
    }

    if (action === 'lock_topic') {
      if (!user || !user.admin) return sendError(res, 'Administrator access required.', 403);
      const data = await readBody(req);
      const topicId = parseInt(data.id, 10);

      if (!topicId) return sendError(res, 'Invalid discussion ID.');
      const existsRes = await pool.query('SELECT id, is_locked FROM forum_topics WHERE id = $1', [topicId]);
      if (!existsRes.rows.length) return sendError(res, 'Discussion not found.', 404);

      const newLocked = data.locked !== undefined ? Boolean(data.locked) : !existsRes.rows[0].is_locked;
      const updateRes = await pool.query(
        'UPDATE forum_topics SET is_locked = $1, updated_at = NOW() WHERE id = $2 RETURNING id, is_locked',
        [newLocked, topicId]
      );
      sendJson(res, { ok: true, id: topicId, is_locked: updateRes.rows[0].is_locked });
      return true;
    }

    if (action === 'accept_reply') {
      if (!user) return sendError(res, 'Sign in with GitHub to do that.', 401);
      const data = await readBody(req);
      const topicId = parseInt(data.topic_id, 10);
      const replyId = data.reply_id ? parseInt(data.reply_id, 10) : null;

      if (!topicId) return sendError(res, 'Invalid discussion ID.');

      const topicRes = await pool.query(
        'SELECT id, user_id, accepted_reply_id FROM forum_topics WHERE id = $1 AND is_hidden = FALSE',
        [topicId]
      );
      if (!topicRes.rows.length) return sendError(res, 'Discussion not found.', 404);

      const topicRow = topicRes.rows[0];
      const isAdmin = Boolean(user.admin);
      const isTopicAuthor = Number(topicRow.user_id) === Number(user.uid);
      if (!isTopicAuthor && !isAdmin) {
        return sendError(res, 'Only the topic author or an administrator can mark a solution.', 403);
      }

      const shouldClear = !replyId || Number(topicRow.accepted_reply_id) === replyId;
      let nextAcceptedId = null;

      if (!shouldClear) {
        const replyRes = await pool.query(
          'SELECT id FROM forum_replies WHERE id = $1 AND topic_id = $2 AND is_hidden = FALSE',
          [replyId, topicId]
        );
        if (!replyRes.rows.length) {
          return sendError(res, 'Reply not found in this discussion.', 404);
        }
        nextAcceptedId = replyId;
      }

      const updateRes = await pool.query(
        'UPDATE forum_topics SET accepted_reply_id = $1, updated_at = NOW() WHERE id = $2 RETURNING id, accepted_reply_id',
        [nextAcceptedId, topicId]
      );
      sendJson(res, {
        ok: true,
        id: topicId,
        accepted_reply_id: updateRes.rows[0].accepted_reply_id
      });
      return true;
    }

    if (action === 'stack') {
      purgeStaleStackBookmarks().catch(() => {});
      if (!user) {
        sendJson(res, { user: null, bookmarks: [] });
        return true;
      }
      await pool.query(
        "UPDATE forum_users SET updated_at = NOW() WHERE id = $1 AND updated_at < NOW() - INTERVAL '1 hour'",
        [user.uid]
      ).catch(() => {});
      const resRows = await pool.query(
        'SELECT tool_slug, created_at FROM user_stack_bookmarks WHERE user_id = $1 ORDER BY created_at DESC',
        [user.uid]
      );
      sendJson(res, {
        user: {
          id: user.uid,
          login: user.login,
          name: user.name || user.login,
          admin: Boolean(user.admin)
        },
        bookmarks: resRows.rows
      });
      return true;
    }

    if (action === 'stack_toggle') {
      if (!user) return sendError(res, 'Sign in with GitHub to save tools to your stack.', 401);
      await pool.query(
        "UPDATE forum_users SET updated_at = NOW() WHERE id = $1 AND updated_at < NOW() - INTERVAL '1 hour'",
        [user.uid]
      ).catch(() => {});
      const data = await readBody(req);
      const toolSlug = String(data.tool_slug || '').trim().toLowerCase().replace(/[^a-z0-9-_]/g, '');
      const mode = String(data.mode || 'toggle').toLowerCase();
      if (!toolSlug) return sendError(res, 'Invalid tool slug.');

      const existing = await pool.query(
        'SELECT 1 FROM user_stack_bookmarks WHERE user_id = $1 AND tool_slug = $2',
        [user.uid, toolSlug]
      );
      const alreadySaved = existing.rows.length > 0;
      let saved = alreadySaved;

      if (mode === 'remove' || (mode === 'toggle' && alreadySaved)) {
        await pool.query(
          'DELETE FROM user_stack_bookmarks WHERE user_id = $1 AND tool_slug = $2',
          [user.uid, toolSlug]
        );
        saved = false;
      } else if (mode === 'add' || (mode === 'toggle' && !alreadySaved)) {
        await pool.query(
          'INSERT INTO user_stack_bookmarks (user_id, tool_slug) VALUES ($1, $2) ON CONFLICT (user_id, tool_slug) DO NOTHING',
          [user.uid, toolSlug]
        );
        saved = true;
      }

      const resRows = await pool.query(
        'SELECT tool_slug, created_at FROM user_stack_bookmarks WHERE user_id = $1 ORDER BY created_at DESC',
        [user.uid]
      );
      sendJson(res, {
        ok: true,
        saved,
        tool_slug: toolSlug,
        bookmarks: resRows.rows
      });
      return true;
    }

    if (action === 'tool_comments') {
      const toolSlug = String(query.slug || '').trim().toLowerCase().replace(/[^a-z0-9-_]/g, '');
      if (!toolSlug) return sendError(res, 'Valid tool slug is required.');
      const isAdmin = Boolean(user && user.admin);

      // Find the dedicated "Tools Discussion" topic for this tool
      const topicRes = await pool.query(
        `SELECT t.id, t.title
         FROM forum_topics t
         JOIN forum_categories c ON c.id = t.category_id
         WHERE c.slug = 'tools-discussion' AND t.tool_slug = $1 AND t.is_hidden = FALSE
         ORDER BY t.id ASC
         LIMIT 1`,
        [toolSlug]
      );
      const toolTopic = topicRes.rows[0] || null;

      let comments = [];
      if (toolTopic) {
        const rRes = await pool.query(
          `SELECT r.id, $1::text AS tool_slug, r.user_id, r.body, r.created_at,
                  u.login, u.display_name, u.avatar_url, u.is_admin, 'reply'::text AS source
           FROM forum_replies r
           JOIN forum_users u ON u.id = r.user_id
           WHERE r.topic_id = $2 AND (r.is_hidden = FALSE OR $3 = TRUE)
           ORDER BY r.created_at ASC
           LIMIT 200`,
          [toolSlug, toolTopic.id, isAdmin]
        );
        comments = rRes.rows;
      }

      const dRes = await pool.query(
        `SELECT t.id, t.title, t.accepted_reply_id, t.created_at,
                (SELECT COUNT(*)::int FROM forum_replies r WHERE r.topic_id = t.id AND r.is_hidden = FALSE) AS reply_count,
                (SELECT COALESCE(SUM(v.value), 0)::int FROM forum_votes v WHERE v.topic_id = t.id) AS score
         FROM forum_topics t
         WHERE t.tool_slug = $1 AND t.is_hidden = FALSE
         ORDER BY t.updated_at DESC
         LIMIT 5`,
        [toolSlug]
      );
      sendJson(res, {
        user: user ? { id: user.uid, login: user.login, name: user.name || user.login, admin: isAdmin } : null,
        topic_id: toolTopic ? Number(toolTopic.id) : null,
        comments,
        discussions: dRes.rows
      });
      return true;
    }

    if (action === 'tool_comment_add') {
      if (!user) return sendError(res, 'Sign in with GitHub to post a comment.', 401);
      const data = await readBody(req);
      const toolSlug = String(data.tool_slug || '').trim().toLowerCase().replace(/[^a-z0-9-_]/g, '');
      const body = String(data.body || '').trim();
      const rawName = String(data.tool_name || '').trim().slice(0, 140);
      const toolName = rawName || toolSlug.replace(/[-_]+/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase());
      const rawPath = String(data.tool_url || '').trim();
      const toolPath = /^\/(?:tools|blog)\/[a-z0-9-_/]+$/i.test(rawPath) ? rawPath : `/search?q=${encodeURIComponent(toolSlug)}`;

      if (!toolSlug) return sendError(res, 'Invalid tool slug.');
      if (body.length < 2 || body.length > 3000) {
        return sendError(res, 'Comment must be between 2 and 3,000 characters.');
      }

      // Ensure "Tools Discussion" channel exists
      let catRes = await pool.query("SELECT id FROM forum_categories WHERE slug = 'tools-discussion' LIMIT 1");
      if (!catRes.rows.length) {
        catRes = await pool.query(
          "INSERT INTO forum_categories (slug, name, description) VALUES ('tools-discussion', 'Tools Discussion', 'Discussions and comments about tools in the StaticStack directory.') ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name RETURNING id"
        );
      }
      const catId = catRes.rows[0].id;

      // Find or create the topic in "Tools Discussion" titled with the tool name + link back to the tool
      let topicRes = await pool.query(
        `SELECT id FROM forum_topics
         WHERE category_id = $1 AND tool_slug = $2 AND is_hidden = FALSE
         ORDER BY id ASC
         LIMIT 1`,
        [catId, toolSlug]
      );
      let topicId;
      if (topicRes.rows.length) {
        topicId = Number(topicRes.rows[0].id);
      } else {
        const topicBody = `Discussion thread for [${toolName}](${toolPath}).`;
        const newTopic = await pool.query(
          `INSERT INTO forum_topics (category_id, user_id, title, body, tool_slug)
           VALUES ($1, $2, $3, $4, $5)
           RETURNING id`,
          [catId, user.uid, toolName.slice(0, 180), topicBody, toolSlug]
        );
        topicId = Number(newTopic.rows[0].id);
      }

      const ins = await pool.query(
        `INSERT INTO forum_replies (topic_id, user_id, body)
         VALUES ($1, $2, $3)
         RETURNING id, user_id, body, created_at`,
        [topicId, user.uid, body]
      );
      await pool.query('UPDATE forum_topics SET updated_at = NOW() WHERE id = $1', [topicId]);
      invalidateBootstrapStatsCache();

      const row = ins.rows[0];
      sendJson(res, {
        ok: true,
        topic_id: topicId,
        comment: {
          ...row,
          tool_slug: toolSlug,
          login: user.login,
          display_name: user.name || user.login,
          avatar_url: user.avatar || `https://github.com/${encodeURIComponent(user.login)}.png?size=64`,
          is_admin: Boolean(user.admin)
        }
      });
      return true;
    }

    if (action === 'tool_comment_delete') {
      if (!user) return sendError(res, 'Sign in with GitHub to do that.', 401);
      const data = await readBody(req);
      const commentId = parseInt(data.id, 10);
      if (!commentId) return sendError(res, 'Invalid comment ID.');

      const existing = await pool.query('SELECT id, user_id FROM forum_replies WHERE id = $1', [commentId]);
      if (!existing.rows.length) return sendError(res, 'Comment not found.', 404);

      const isOwner = Number(existing.rows[0].user_id) === Number(user.uid);
      if (!isOwner && !user.admin) {
        return sendError(res, 'You can only delete your own comments.', 403);
      }
      await pool.query('DELETE FROM forum_replies WHERE id = $1', [commentId]);
      invalidateBootstrapStatsCache();
      sendJson(res, { ok: true, id: commentId });
      return true;
    }

    sendError(res, 'Unknown action.', 404);
    return true;
  } catch (err) {
    console.error('Forum API error:', err);
    sendError(res, err.message || 'Internal server error.', 500);
    return true;
  }
}

// Purge stack bookmarks for users who haven't signed in or been active for 14 days
async function purgeStaleStackBookmarks() {
  const now = Date.now();
  const sixHours = 6 * 60 * 60 * 1000;
  if (global.__staticstack_last_stack_purge && now - global.__staticstack_last_stack_purge < sixHours) {
    return;
  }
  global.__staticstack_last_stack_purge = now;
  await pool.query(`
    DELETE FROM user_stack_bookmarks b
    WHERE NOT EXISTS (
      SELECT 1 FROM forum_users u
      WHERE u.id = b.user_id
        AND u.updated_at >= NOW() - INTERVAL '14 days'
    )
  `);
}

// GitHub OAuth Handler
async function handleOAuth(req, res, pathname, query) {
  const action = query.action || 'login';
  const baseUrl = getAppBaseUrl(req);
  const oauthPath = pathname && pathname.endsWith('.php') ? '/community/oauth.php' : '/community/oauth';
  const callbackUrl = `${baseUrl}${oauthPath}?action=callback`;
  if (action === 'dev_login') {
    const hostHeader = (req.headers.host || '').toLowerCase();
    const isLocalhost = hostHeader.startsWith('localhost') || hostHeader.startsWith('127.0.0.1');
    if (!isLocalhost) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return true;
    }
    const login = query.user || 'E6WeB';
    const isDefaultAdmin = ADMIN_GITHUB_LOGIN !== '' && login.toLowerCase() === ADMIN_GITHUB_LOGIN;
    const devUid = query.uid ? parseInt(query.uid, 10) : (isDefaultAdmin ? 1 : 999);
    const devSession = signSession({
      uid: devUid,
      login: login,
      name: login,
      exp: Date.now() + 30 * 24 * 60 * 60 * 1000
    });
    res.writeHead(302, {
      Location: `${baseUrl}/community/topic?id=${query.id || 2}`,
      'Set-Cookie': `${SESSION_COOKIE_NAME}=${devSession}; Path=/; Max-Age=2592000; SameSite=Lax`
    });
    res.end();
    return true;
  }

  if (action === 'login') {
    const state = crypto.randomBytes(24).toString('hex');
    const safeRedirect = query.redirect && /^\/(?!\/)/.test(query.redirect) ? query.redirect : '/community/';
    const redirectUrl = `https://github.com/login/oauth/authorize?client_id=${GITHUB_CLIENT_ID}&redirect_uri=${encodeURIComponent(
      callbackUrl
    )}&scope=read:user&state=${state}&allow_signup=true`;

    res.writeHead(302, {
      Location: redirectUrl,
      'Set-Cookie': [
        `staticstack_oauth_state=${state}; Path=/; Max-Age=600; ${cookieFlags}`,
        `staticstack_oauth_redirect=${encodeURIComponent(safeRedirect)}; Path=/; Max-Age=600; ${cookieFlags}`
      ]
    });
    res.end();
    return true;
  }

  if (action === 'logout') {
    const returnTo = query.redirect && query.redirect.startsWith('/') ? query.redirect : '/community/';
    res.writeHead(302, {
      Location: `${baseUrl}${returnTo}`,
      'Set-Cookie': `${SESSION_COOKIE_NAME}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Max-Age=0; ${cookieFlags}`
    });
    res.end();
    return true;
  }

  if (action === 'callback') {
    const cookies = parseCookies(req);
    const expectedState = cookies.staticstack_oauth_state || '';
    const receivedState = query.state || '';
    const code = query.code || '';

    if (!expectedState || !receivedState || expectedState !== receivedState || !code) {
      res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Sign In Cancelled</title>
  <style>
    body { background: #0d1117; color: #e6edf3; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; margin: 0; text-align: center; padding: 24px; box-sizing: border-box; }
    h2 { font-size: 1.2rem; margin: 0 0 8px; color: #f0f6fc; }
    p { font-size: 0.95rem; color: #8b949e; margin: 0 0 20px; }
    button { background: #21262d; border: 1px solid #30363d; color: #c9d1d9; padding: 8px 18px; border-radius: 6px; cursor: pointer; font-size: 0.9rem; }
    button:hover { background: #30363d; }
  </style>
</head>
<body>
  <div style="width:52px;height:52px;border-radius:14px;background:linear-gradient(135deg,#2563eb 0%,#06b6d4 100%);display:flex;align-items:center;justify-content:center;color:#ffffff;margin-bottom:18px;box-shadow:0 8px 24px -4px rgba(37,99,235,0.45);">
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
      <polyline points="2 17 12 22 22 17"></polyline>
      <polyline points="2 12 12 17 22 12"></polyline>
    </svg>
  </div>
  <h2>StaticStack Community</h2>
  <p style="color:#8b949e;margin:0 0 20px;">GitHub sign-in was cancelled. Please return to the community and try again.</p>
  <button onclick="window.close()">Close Window</button>
  <script>
    if (!window.opener) {
      setTimeout(function() { window.location.href = '${baseUrl}/community/'; }, 2500);
    }
  </script>
</body>
</html>`);
      return true;
    }

    try {
      // Exchange code for GitHub access token
      const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'User-Agent': 'StaticStack-Community/1.0'
        },
        body: JSON.stringify({
          client_id: GITHUB_CLIENT_ID,
          client_secret: GITHUB_CLIENT_SECRET,
          code,
          redirect_uri: callbackUrl,
          state: receivedState
        })
      });

      const tokenData = await tokenRes.json();
      const token = tokenData.access_token;
      if (!token) throw new Error('GitHub did not return an access token.');

      // Fetch user profile from GitHub
      const userRes = await fetch('https://api.github.com/user', {
        headers: {
          Accept: 'application/vnd.github+json',
          Authorization: `Bearer ${token}`,
          'User-Agent': 'StaticStack-Community/1.0',
          'X-GitHub-Api-Version': '2022-11-28'
        }
      });
      const profile = await userRes.json();
      if (!profile || !profile.id || !profile.login) throw new Error('Could not read GitHub profile.');

      const isAdmin = ADMIN_GITHUB_LOGIN !== '' && profile.login.toLowerCase() === ADMIN_GITHUB_LOGIN;
      const displayName = profile.name || profile.login;
      const avatarUrl = profile.avatar_url || '';

      const upsertSql = `
        INSERT INTO forum_users (github_id, login, display_name, avatar_url, is_admin)
        VALUES ($1, $2, $3, $4, $5)
        ON CONFLICT (github_id) DO UPDATE
        SET login = EXCLUDED.login,
            display_name = EXCLUDED.display_name,
            avatar_url = EXCLUDED.avatar_url,
            is_admin = EXCLUDED.is_admin,
            updated_at = NOW()
        RETURNING id
      `;
      const dbUserRes = await pool.query(upsertSql, [profile.id, profile.login, displayName, avatarUrl, isAdmin]);
      const userId = parseInt(dbUserRes.rows[0].id, 10);

      const session = {
        uid: userId,
        gid: String(profile.id),
        login: profile.login,
        name: displayName,
        avatar: avatarUrl,
        admin: isAdmin,
        exp: Date.now() + 14 * 24 * 60 * 60 * 1000
      };

      const signedSession = signSession(session);
      const rawReturnCookie = cookies.staticstack_oauth_redirect ? decodeURIComponent(cookies.staticstack_oauth_redirect) : '';
      const postLoginPath = /^\/(?!\/)/.test(rawReturnCookie) ? rawReturnCookie : '/community/?signed_in=1';
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Set-Cookie': [
          `${SESSION_COOKIE_NAME}=${signedSession}; Path=/; Max-Age=${14 * 24 * 60 * 60}; ${cookieFlags}`,
          `staticstack_oauth_state=; Path=/; Max-Age=0; ${cookieFlags}`,
          `staticstack_oauth_redirect=; Path=/; Max-Age=0; ${cookieFlags}`
        ]
      });
      res.end(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Signed In — StaticStack Community</title>
  <style>
    body {
      background: #0d1117;
      color: #e6edf3;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      margin: 0;
      text-align: center;
      padding: 24px;
      box-sizing: border-box;
    }
    .spinner {
      width: 44px;
      height: 44px;
      border: 3px solid rgba(255, 255, 255, 0.15);
      border-top-color: #38bdf8;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
      margin-bottom: 20px;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    h2 { font-size: 1.25rem; margin: 0 0 8px; font-weight: 600; color: #f0f6fc; }
    p { font-size: 0.95rem; color: #8b949e; margin: 0; }
  </style>
</head>
<body>
  <div style="width:52px;height:52px;border-radius:14px;background:linear-gradient(135deg,#2563eb 0%,#06b6d4 100%);display:flex;align-items:center;justify-content:center;color:#ffffff;margin-bottom:18px;box-shadow:0 8px 24px -4px rgba(37,99,235,0.45);">
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
      <polyline points="2 17 12 22 22 17"></polyline>
      <polyline points="2 12 12 17 22 12"></polyline>
    </svg>
  </div>
  <div class="spinner"></div>
  <h2>StaticStack Community</h2>
  <p>Signed in successfully! Connecting…</p>
  <script>
    (function() {
      try {
        if (window.opener && !window.opener.closed) {
          window.opener.postMessage({
            type: 'staticstack-oauth-success',
            user: ${JSON.stringify({
              id: userId,
              login: profile.login,
              name: displayName,
              avatar: avatarUrl,
              admin: isAdmin
            })}
          }, '*');
          setTimeout(function() {
            window.close();
          }, 350);
          return;
        }
      } catch (e) {}
      window.location.href = '${baseUrl}' + ${JSON.stringify(postLoginPath)};
    })();
  </script>
</body>
</html>`);
      return true;
    } catch (err) {
      console.error('OAuth callback error:', err);
      res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Sign In Failed</title>
  <style>
    body { background: #0d1117; color: #f85149; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; margin: 0; text-align: center; padding: 24px; box-sizing: border-box; }
    h2 { font-size: 1.2rem; margin: 0 0 8px; color: #f85149; }
    p { font-size: 0.95rem; color: #8b949e; margin: 0 0 20px; }
    button { background: #21262d; border: 1px solid #30363d; color: #c9d1d9; padding: 8px 18px; border-radius: 6px; cursor: pointer; font-size: 0.9rem; }
    button:hover { background: #30363d; }
  </style>
</head>
<body>
  <h2>Sign In Failed</h2>
  <p>${escapeHtml(err.message)}</p>
  <button onclick="window.close()">Close Window</button>
</body>
</html>`);
      return true;
    }
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found');
  return true;
}

module.exports = {
  pool,
  handleApi,
  handleOAuth,
  recordToolView,
  recordToolLike,
  getClientIp,
  getAllToolViews: () => allToolViewsCache,
  getAllToolLikes: () => allToolLikesCache,
  getTopTools,
  updateToolView,
  buildTopToolsList,
  getForumTopicsSync: () => cachedForumTopics,
  syncForumTopics
};

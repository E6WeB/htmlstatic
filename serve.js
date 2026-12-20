/**
 * Local Static Preview Server (Zero Dependencies)
 * Serves the static website on http://localhost:3000
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// 301 redirects for tools moved during catalog reorganization
const TOOL_REDIRECTS = Object.freeze({
  '/tools/css-components/lucide-icons': '/tools/icons-svg-libraries/lucide-icons.html',
  '/tools/css-components/lucide-icons.html': '/tools/icons-svg-libraries/lucide-icons.html',
  '/tools/images-optimization/svg-repo': '/tools/icons-svg-libraries/svg-repo.html',
  '/tools/images-optimization/svg-repo.html': '/tools/icons-svg-libraries/svg-repo.html',
  '/tools/site-builder/astro': '/tools/static-site-generators/astro.html',
  '/tools/site-builder/astro.html': '/tools/static-site-generators/astro.html',
  '/tools/site-builder/emdash': '/tools/development-tools/emdash.html',
  '/tools/site-builder/emdash.html': '/tools/development-tools/emdash.html',
  '/tools/site-builder/emdash-cms': '/tools/content-management/emdash-cms.html',
  '/tools/site-builder/emdash-cms.html': '/tools/content-management/emdash-cms.html',
  '/tools/images-optimization/unsplash': '/tools/stock-photos-illustrations/unsplash.html',
  '/tools/images-optimization/unsplash.html': '/tools/stock-photos-illustrations/unsplash.html',
});

// Load local .env if present (without overriding existing process.env vars)
const localEnvPath = path.join(__dirname, '.env');
if (fs.existsSync(localEnvPath)) {
  try {
    const envLines = fs.readFileSync(localEnvPath, 'utf8').split(/\r?\n/);
    for (const line of envLines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx <= 0) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (process.env[key] === undefined) {
        process.env[key] = val;
      }
    }
  } catch {}
}

const serverModulesDir = path.join(__dirname, '.server', 'node_modules');
if (fs.existsSync(serverModulesDir)) {
  process.env.NODE_PATH = process.env.NODE_PATH
    ? `${serverModulesDir}${path.delimiter}${process.env.NODE_PATH}`
    : serverModulesDir;
  require('module').Module._initPaths();
}

const DEFAULT_PORT = parseInt(process.env.PORT, 10) || 8080;
const SERVE_DIR = path.resolve(__dirname, 'dist');
const ASSET_DIR = path.join(SERVE_DIR, 'asset');
const forum = require('./community/forum.js');
const stats = require('./src/stats.js');
const contactApi = require('./src/lib/contact-api.js');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.xml': 'application/xml; charset=utf-8',
  '.toml': 'application/toml; charset=utf-8',
  '.yaml': 'text/yaml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8'
};

const COMPRESSIBLE_EXTS = new Set(['.html', '.css', '.js', '.json', '.svg', '.xml', '.txt', '.webmanifest']);
const IMMUTABLE_CACHE_EXTS = new Set(['.webp', '.png', '.jpg', '.jpeg', '.ico', '.svg']);
const BLOCKED_FILES = new Set([
  '/serve.js',
  '/generate-pages.js',
  '/package.json',
  '/package-lock.json',
  '/app.yaml',
  '/community/forum.js'
]);

function isBlockedPath(pathname) {
  const lower = pathname.toLowerCase();
  if (BLOCKED_FILES.has(lower)) return true;
  // Block hidden files/folders (.git, .github, .env, etc.) and node_modules / sql / src
  const segments = lower.split('/').filter(Boolean);
  if (segments.some(seg => seg.startsWith('.') || seg === 'node_modules' || seg === 'sql' || seg === 'src')) {
    return true;
  }
  const ext = path.extname(lower);
  if (['.sql', '.py', '.md', '.env', '.toml', '.yaml'].includes(ext)) {
    return true;
  }
  return false;
}

// In-memory cache for resolved paths and static buffers (prevents WASIX fd/CPU spikes on parallel bursts)
const resolvedPathCache = new Map();
const staticBufferCache = new Map();
const MAX_CACHEABLE_TEXT_BYTES = 512 * 1024; // 512 KB (covers index.html, archive/index.html, style.css, search-data.json)
const MAX_CACHEABLE_ICON_BYTES = 128 * 1024; // 128 KB (covers all -icon.webp, -cover.webp, and OG images)
const MAX_CACHE_ENTRIES = 350;

function getCachedEntry(filePath, ext) {
  try {
    const stat = fs.statSync(filePath);
    if (!stat.isFile()) return null;

    let entry = staticBufferCache.get(filePath);
    if (entry && entry.mtimeMs === stat.mtimeMs && entry.size === stat.size) {
      return entry;
    }

    const isCompressible = COMPRESSIBLE_EXTS.has(ext);
    const maxBytes = isCompressible ? MAX_CACHEABLE_TEXT_BYTES : MAX_CACHEABLE_ICON_BYTES;
    if (stat.size > maxBytes) return null;

    const raw = fs.readFileSync(filePath);
    entry = { raw, gzip: null, br: null, mtimeMs: stat.mtimeMs, size: stat.size };

    if (!staticBufferCache.has(filePath) && staticBufferCache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = staticBufferCache.keys().next().value;
      if (oldestKey) staticBufferCache.delete(oldestKey);
    }
    staticBufferCache.set(filePath, entry);
    return entry;
  } catch {
    return null;
  }
}

function serveFile(req, res, filePath, statusCode = 200) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const cacheControl = IMMUTABLE_CACHE_EXTS.has(ext)
    ? 'public, max-age=604800'
    : (ext === '.css' || ext === '.js')
      ? 'public, max-age=3600, must-revalidate'
      : ext === '.json'
        ? 'public, max-age=300, stale-while-revalidate=3600'
        : 'no-cache';

  const headers = {
    'Content-Type': contentType,
    'Cache-Control': cacheControl,
    'Access-Control-Allow-Origin': '*'
  };

  if (req.method === 'HEAD') {
    res.writeHead(statusCode, headers);
    res.end();
    return;
  }

  const acceptEncoding = req.headers['accept-encoding'] || '';
  const cached = getCachedEntry(filePath, ext);

  if (cached) {
    if (COMPRESSIBLE_EXTS.has(ext)) {
      headers['Vary'] = 'Accept-Encoding';
      if (/\bbr\b/.test(acceptEncoding)) {
        if (!cached.br) {
          cached.br = zlib.brotliCompressSync(cached.raw, {
            params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 }
          });
        }
        headers['Content-Encoding'] = 'br';
        res.writeHead(statusCode, headers);
        res.end(cached.br);
        return;
      }
      if (/\bgzip\b/.test(acceptEncoding)) {
        if (!cached.gzip) {
          cached.gzip = zlib.gzipSync(cached.raw, { level: 6 });
        }
        headers['Content-Encoding'] = 'gzip';
        res.writeHead(statusCode, headers);
        res.end(cached.gzip);
        return;
      }
    }
    res.writeHead(statusCode, headers);
    res.end(cached.raw);
    return;
  }

  const rawStream = fs.createReadStream(filePath);
  rawStream.on('error', () => {
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    }
    res.end('Internal Server Error');
  });

  if (COMPRESSIBLE_EXTS.has(ext)) {
    headers['Vary'] = 'Accept-Encoding';
    if (/\bbr\b/.test(acceptEncoding)) {
      headers['Content-Encoding'] = 'br';
      res.writeHead(statusCode, headers);
      rawStream.pipe(zlib.createBrotliCompress({
        params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 }
      })).pipe(res);
      return;
    }
    if (/\bgzip\b/.test(acceptEncoding)) {
      headers['Content-Encoding'] = 'gzip';
      res.writeHead(statusCode, headers);
      rawStream.pipe(zlib.createGzip({ level: 6 })).pipe(res);
      return;
    }
  }

  res.writeHead(statusCode, headers);
  rawStream.pipe(res);
}

function serve404(req, res) {
  const custom404 = path.join(SERVE_DIR, '404.html');
  if (fs.existsSync(custom404)) {
    return serveFile(req, res, custom404, 404);
  }
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end('<!DOCTYPE html><html><head><title>404 Not Found</title></head><body><h1>404 Not Found</h1><a href="/">Return Home</a></body></html>');
}

const server = http.createServer((req, res) => {
  let reqUrl;
  try {
    reqUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(reqUrl.pathname);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  const query = Object.fromEntries(reqUrl.searchParams.entries());

  // Handle Admin Stats & Analytics Dashboard (/stats, /stats/login, /stats/logout, /stats/api/*)
  if (pathname === '/stats' || pathname.startsWith('/stats/')) {
    return stats.handleStats(req, res, pathname, query);
  }

  // Handle Contact Form API (/api/contact)
  if (pathname === '/api/contact') {
    return contactApi.handleContact(req, res);
  }

  // Handle Tool View Counter API (/api/view or /api/tool-view)
  if (pathname === '/api/view' || pathname === '/api/tool-view') {
    const key = query.key || '';
    const hitRequested = query.hit !== '0' && query.hit !== 'false';
    return forum.recordToolView(req, key, hitRequested)
      .then(result => {
        res.writeHead(200, {
          'Content-Type': 'application/json; charset=utf-8',
          'Access-Control-Allow-Origin': '*',
          'Cache-Control': 'no-store, no-cache, must-revalidate'
        });
        res.end(JSON.stringify(result));
      })
      .catch(err => {
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: err.message }));
      });
  }

  // Handle Tool Views, Likes, or Top Tools direct APIs (/api/top-tools, /api/tool-views, /api/tool-likes, /api/tool-like)
  if (pathname === '/api/top-tools' || pathname === '/api/tool-views' || pathname === '/api/tool-likes' || pathname === '/api/tool-like') {
    const action = pathname === '/api/top-tools' ? 'top-tools' :
                   pathname === '/api/tool-views' ? 'tool-views' :
                   pathname === '/api/tool-likes' ? 'tool-likes' : 'tool-like';
    return forum.handleApi(req, res, pathname, { ...query, action });
  }

  // Handle Total Views / Stats Count direct API (/api/stats-count, /api/total-views)
  if (pathname === '/api/stats-count' || pathname === '/api/total-views') {
    const views = (forum.getAllToolViews && forum.getAllToolViews()) || {};
    let total = Object.values(views).reduce((a, b) => a + (Number(b) || 0), 0);
    if (!total) {
      try {
        const p = path.join(ASSET_DIR, 'json', 'tool-views-cache.json');
        if (fs.existsSync(p)) {
          const raw = JSON.parse(fs.readFileSync(p, 'utf8'));
          total = Object.values(raw).reduce((a, b) => a + (Number(b) || 0), 0);
        }
      } catch {}
    }
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'no-store, no-cache, must-revalidate'
    });
    res.end(JSON.stringify({ totalViews: total, formatted: total.toLocaleString() }));
    return;
  }

  // Handle Community Forum API (/community/api or /community/api.php)
  if (pathname === '/community/api' || pathname === '/community/api.php') {
    return forum.handleApi(req, res, pathname, query);
  }

  // Handle Community Forum OAuth (/community/oauth or /community/oauth.php)
  if (pathname === '/community/oauth' || pathname === '/community/oauth.php') {
    return forum.handleOAuth(req, res, pathname, query);
  }

  // 301 redirects for tools moved during catalog reorganization
  const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  if (TOOL_REDIRECTS[normalizedPath]) {
    res.writeHead(301, { Location: TOOL_REDIRECTS[normalizedPath] + (reqUrl.search || '') });
    res.end();
    return;
  }

  // Redirect directory without trailing slash
  if (pathname === '/community') {
    res.writeHead(301, { Location: '/community/' + (reqUrl.search || '') });
    res.end();
    return;
  }

  // Handle Community Forum Hub View
  if (pathname === '/community/') {
    forum.recordToolView(req, 'htmlstatic-community-hub', true).catch(() => {});
  }

  // Handle Community Forum Topic Page (/community/topic or /community/topic/:id)
  if (pathname === '/community/topic' || pathname.startsWith('/community/topic/')) {
    const topicId = query.id || (pathname.split('/')[3] ? parseInt(pathname.split('/')[3], 10) : null);
    if (topicId) {
      forum.recordToolView(req, `htmlstatic-community-topic-${topicId}`, true).catch(() => {});
    }
    const topicHtmlPath = path.join(SERVE_DIR, 'community', 'topic.html');
    if (fs.existsSync(topicHtmlPath)) {
      return serveFile(req, res, topicHtmlPath, 200);
    }
  }

  // Block sensitive files & directories
  if (isBlockedPath(pathname)) {
    return serve404(req, res);
  }

  let filePath = resolvedPathCache.get(pathname);
  if (!filePath) {
    // Normalize and prevent path traversal outside SERVE_DIR
    let candidatePath = path.resolve(SERVE_DIR, '.' + pathname);
    if (!candidatePath.startsWith(SERVE_DIR)) {
      return serve404(req, res);
    }

    // Support both /asset/ and /assets/ seamlessly
    if (pathname.startsWith('/assets/')) {
      const altCandidate = path.resolve(SERVE_DIR, '.' + pathname.replace('/assets/', '/asset/'));
      if (fs.existsSync(altCandidate)) {
        candidatePath = altCandidate;
      }
    }

    // If directory, check for index.html first; otherwise fall back to <stripped>.html
    const stripped = pathname.replace(/\/+$/, '');
    const strippedHtml = stripped ? path.resolve(SERVE_DIR, '.' + stripped + '.html') : '';
    if (fs.existsSync(candidatePath) && fs.statSync(candidatePath).isDirectory()) {
      const dirIndex = path.join(candidatePath, 'index.html');
      if (fs.existsSync(dirIndex)) {
        candidatePath = dirIndex;
      } else if (strippedHtml && strippedHtml.startsWith(SERVE_DIR) && fs.existsSync(strippedHtml)) {
        candidatePath = strippedHtml;
      } else {
        candidatePath = dirIndex;
      }
    } else if (!path.extname(candidatePath) && fs.existsSync(candidatePath + '.html')) {
      candidatePath = candidatePath + '.html';
    } else if (strippedHtml && strippedHtml.startsWith(SERVE_DIR) && fs.existsSync(strippedHtml)) {
      candidatePath = strippedHtml;
    }

    // Check if file exists and is not a directory
    if (!fs.existsSync(candidatePath) || fs.statSync(candidatePath).isDirectory()) {
      return serve404(req, res);
    }

    if (resolvedPathCache.size < 500) {
      resolvedPathCache.set(pathname, candidatePath);
    }
    filePath = candidatePath;
  }

  serveFile(req, res, filePath, 200);
});

function prewarmHotFiles() {
  const hotRoutes = [
    ['/', 'index.html'],
    ['/index.html', 'index.html'],
    ['/search', path.join('search', 'index.html')],
    ['/archive', path.join('archive', 'index.html')],
    ['/blog', path.join('blog', 'index.html')],
    ['/blog/25-best-free-tools-for-building-static-html-websites/', path.join('blog', '25-best-free-tools-for-building-static-html-websites', 'index.html')],
    ['/blog/how-to-build-a-website-without-wordpress/', path.join('blog', 'how-to-build-a-website-without-wordpress', 'index.html')],
    ['/blog/best-free-hosting-services-for-static-html-websites/', path.join('blog', 'best-free-hosting-services-for-static-html-websites', 'index.html')],
    ['/blog/how-to-add-contact-forms-to-static-websites/', path.join('blog', 'how-to-add-contact-forms-to-static-websites', 'index.html')],
    ['/blog/best-open-source-javascript-libraries-for-websites/', path.join('blog', 'best-open-source-javascript-libraries-for-websites', 'index.html')],
    ['/blog/how-to-add-comments-to-a-static-html-blog/', path.join('blog', 'how-to-add-comments-to-a-static-html-blog', 'index.html')],
    ['/blog/how-to-add-search-functionality-to-a-static-website/', path.join('blog', 'how-to-add-search-functionality-to-a-static-website', 'index.html')],
    ['/blog/how-to-build-a-website-without-a-database-or-backend/', path.join('blog', 'how-to-build-a-website-without-a-database-or-backend', 'index.html')],
    ['/submit', path.join('submit', 'index.html')],
    ['/contact', path.join('contact', 'index.html')],
    ['/community/', path.join('community', 'index.html')],
    ['/stack/', path.join('stack', 'index.html')],
    ['/asset/js/stack.js', path.join('asset', 'js', 'stack.js')],
    ['/asset/js/tool-comments.js', path.join('asset', 'js', 'tool-comments.js')],
    ['/asset/css/style.css', path.join('asset', 'css', 'style.css')],
    ['/asset/css/stackbot.css', path.join('asset', 'css', 'stackbot.css')],
    ['/asset/js/stackbot.js', path.join('asset', 'js', 'stackbot.js')],
    ['/tools.xml', 'tools.xml'],
    ['/asset/js/search.js', path.join('asset', 'js', 'search.js')],
    ['/asset/js/likes.js', path.join('asset', 'js', 'likes.js')],
    ['/asset/json/search-data.json', path.join('asset', 'json', 'search-data.json')],
    ['/asset/json/tool-likes-cache.json', path.join('asset', 'json', 'tool-likes-cache.json')],
    ['/site.webmanifest', 'site.webmanifest'],
    ['/apple-touch-icon.png', 'apple-touch-icon.png']
  ];
  for (const [route, rel] of hotRoutes) {
    const full = path.join(SERVE_DIR, rel);
    if (fs.existsSync(full)) {
      resolvedPathCache.set(route, full);
      const ext = path.extname(full).toLowerCase();
      const entry = getCachedEntry(full, ext);
      if (entry && COMPRESSIBLE_EXTS.has(ext)) {
        entry.br = zlib.brotliCompressSync(entry.raw, {
          params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 }
        });
        entry.gzip = zlib.gzipSync(entry.raw, { level: 6 });
      }
    }
  }
}

function startServer(port) {
  prewarmHotFiles();
  server.once('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`⚠️ Port ${port} is busy, trying ${port + 1}...`);
      startServer(port + 1);
    } else {
      console.error('Server error:', err);
    }
  });

  server.listen(port, '0.0.0.0', () => {
    console.log(`🚀 Static server running at http://localhost:${port}`);
    console.log(`📁 Serving directory: ${SERVE_DIR}`);
  });
}

startServer(DEFAULT_PORT);

/**
 * StaticStack Community Forum - Frontend Client Engine
 */
(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const api = '/community/api';
  const state = {
    user: null,
    categories: [],
    category: '',
    tool: '',
    search: '',
    topics: [],
    activeTopic: null,
    reportTarget: null,
    toolsList: [],
    toolsMap: {}
  };

  let toolsCatalogPromise = null;
  function loadToolsCatalog() {
    if (toolsCatalogPromise) return toolsCatalogPromise;
    toolsCatalogPromise = fetch('/asset/json/tools-data.json')
      .then((r) => (r.ok ? r.json() : []))
      .then((cats) => {
        const list = [];
        const map = {};
        if (Array.isArray(cats)) {
          cats.forEach((cat) => {
            if (!cat || cat.slug === 'inactive') return;
            (cat.tools || []).forEach((t) => {
              if (!t || !t.slug) return;
              const entry = {
                name: t.name || t.slug,
                slug: t.slug,
                categorySlug: cat.slug,
                categoryTitle: cat.title || cat.slug,
                url: `/tools/${cat.slug}/${t.slug}`
              };
              list.push(entry);
              map[t.slug] = entry;
            });
          });
        }
        list.sort((a, b) => a.name.localeCompare(b.name));
        state.toolsList = list;
        state.toolsMap = map;
        populateToolSelects();
        return list;
      })
      .catch(() => []);
    return toolsCatalogPromise;
  }

  function populateToolSelects() {
    const optionsHtml = ['<option value="">None — general discussion</option>']
      .concat(
        state.toolsList.map(
          (t) => `<option value="${escapeHtml(t.slug)}">${escapeHtml(t.name)} (${escapeHtml(t.categoryTitle)})</option>`
        )
      )
      .join('');

    const topicTool = $('#topic-tool');
    if (topicTool) {
      const prev = topicTool.value || state.tool || '';
      topicTool.innerHTML = optionsHtml;
      if (prev && state.toolsMap[prev]) topicTool.value = prev;
    }

    const editTool = $('#op-edit-tool');
    if (editTool) {
      const prev = editTool.value || state.activeTopic?.tool_slug || '';
      editTool.innerHTML = optionsHtml;
      if (prev && state.toolsMap[prev]) editTool.value = prev;
    }
  }

  function renderToolChip(toolSlug) {
    if (!toolSlug) return '';
    const info = state.toolsMap[toolSlug];
    const label = info ? info.name : toolSlug;
    const href = info ? info.url : `/search?q=${encodeURIComponent(toolSlug)}`;
    return `<a class="topic-tool-chip" href="${escapeHtml(href)}" title="View ${escapeHtml(label)} in directory">📦 ${escapeHtml(label)}</a>`;
  }

  const escapeHtml = (value) =>
    String(value ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c]));

  // Default Community Date & Time Format: MM.DD.YY - H:MM am (e.g. 11.28.26 - 9:26 am)
  const formatDateTime = (value) => {
    try {
      const d = new Date(value);
      if (isNaN(d.getTime())) return '';
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const yy = String(d.getFullYear()).slice(-2);
      let hours = d.getHours();
      const minutes = String(d.getMinutes()).padStart(2, '0');
      const ampm = hours >= 12 ? 'pm' : 'am';
      hours = hours % 12;
      hours = hours ? hours : 12;
      return `${mm}.${dd}.${yy} - ${hours}:${minutes} ${ampm}`;
    } catch {
      return '';
    }
  };

  const relativeTime = (value) => {
    try {
      const d = new Date(value);
      if (isNaN(d.getTime())) return '';
      const diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
      if (diffSec < 45) return 'Just now';
      if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
      if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
      if (diffSec < 2592000) return `${Math.floor(diffSec / 86400)}d ago`;
      return formatDateTime(value);
    } catch {
      return formatDateTime(value);
    }
  };

  const dateText = (value) => {
    const full = formatDateTime(value);
    const rel = relativeTime(value);
    return `<time datetime="${escapeHtml(value)}" title="${escapeHtml(full)}">${escapeHtml(rel)}</time>`;
  };
  const dateTimeText = (value) => formatDateTime(value);

  const isTrue = (v) => v === true || v === 1 || v === '1' || v === 't' || v === 'true';

  const shortText = (s, n = 190) => {
    const v = String(s ?? '');
    return v.length > n ? v.slice(0, n).trim() + '…' : v;
  };

  const stripMarkdown = (md) => {
    if (!md) return '';
    return String(md)
      .replace(/```[\s\S]*?```/g, '')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\[\/?(?:left|center|right)\]/gi, '')
      .replace(/^#{1,6}\s+/gm, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/\+\+([^+]+)\+\+/g, '$1')
      .replace(/[*_~]+/g, '')
      .replace(/^[-*+][ \t]+/gm, '')
      .replace(/^\d+\.[ \t]+/gm, '')
      .replace(/^(?:&gt;|>)[ \t]?/gm, '')
      .replace(/\s+/g, ' ')
      .trim();
  };

  function renderMarkdown(md) {
    if (!md) return '';
    let src = String(md).replace(/\r\n/g, '\n').replace(/\r/g, '\n');

    const codeBlocks = [];
    const inlineCodes = [];

    // Fenced Code Blocks (```lang ... ```)
    src = src.replace(/(?:^|\n)```([a-zA-Z0-9_-]*)\n([\s\S]*?)\n```(?:\n|$)/g, (_, lang, code) => {
      const idx = codeBlocks.length;
      const cleanLang = lang ? escapeHtml(lang) : '';
      const langAttr = cleanLang ? ` class="language-${cleanLang}"` : '';
      const langBadge = cleanLang ? `<span class="code-lang-badge">${cleanLang}</span>` : '<span></span>';
      codeBlocks.push(
        `<div class="code-block-wrap"><div class="code-block-bar">${langBadge}<button type="button" class="copy-code-btn" data-copy-code aria-label="Copy code">Copy</button></div><pre><code${langAttr}>${escapeHtml(code)}</code></pre></div>`
      );
      return `\n\n\x00CB${idx}\x00\n\n`;
    });

    // Inline code (`...`)
    src = src.replace(/`([^`\n]+)`/g, (_, code) => {
      const idx = inlineCodes.length;
      inlineCodes.push(`<code>${escapeHtml(code)}</code>`);
      return `\x00IC${idx}\x00`;
    });

    // Escape raw HTML characters to prevent XSS
    src = src
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

    // Headings (# h1 .. ###### h6)
    src = src.replace(/^(#{1,6})\s+(.+)$/gm, (_, hashes, text) => {
      const level = hashes.length;
      return `<h${level}>${text.trim()}</h${level}>`;
    });

    // Horizontal Rules (---, ***, ___)
    src = src.replace(/^(?:[-*_]\s*){3,}$/gm, '<hr>');

    // Blockquotes (> text)
    src = src.replace(/^(?:&gt;|>)[ \t]?(.*)$/gm, '<blockquote>$1</blockquote>');
    src = src.replace(/<\/blockquote>\n<blockquote>/g, '<br>');

    // Process lists (unordered and ordered)
    src = src.replace(/^([ \t]*)[-*+][ \t]+(.+)$/gm, (_, indent, item) => {
      return `\x00UL${item.trim()}\x00EUL`;
    });

    src = src.replace(/^([ \t]*)\d+\.[ \t]+(.+)$/gm, (_, indent, item) => {
      return `\x00OL${item.trim()}\x00EOL`;
    });

    src = src.replace(/(?:\x00UL[\s\S]*?\x00EUL\n?)+/g, (match) => {
      const items = match
        .trim()
        .split('\x00EUL')
        .filter((s) => s.includes('\x00UL'))
        .map((s) => `<li>${s.replace(/.*\x00UL/, '').trim()}</li>`)
        .join('');
      return `<ul>\n${items}\n</ul>\n`;
    });

    src = src.replace(/(?:\x00OL[\s\S]*?\x00EOL\n?)+/g, (match) => {
      const items = match
        .trim()
        .split('\x00EOL')
        .filter((s) => s.includes('\x00OL'))
        .map((s) => `<li>${s.replace(/.*\x00OL/, '').trim()}</li>`)
        .join('');
      return `<ol>\n${items}\n</ol>\n`;
    });

    // Images: ![alt](url)
    src = src.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (match, alt, url) => {
      const cleanUrl = url.replace(/&amp;/g, '&');
      if (/^(https?:\/\/|\/)/i.test(cleanUrl)) {
        return `<img src="${cleanUrl}" alt="${alt}" loading="lazy" style="max-width:100%;border-radius:8px;margin:0.35rem 0;">`;
      }
      return match;
    });

    // Links: [text](url)
    src = src.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (match, text, url) => {
      const cleanUrl = url.replace(/&amp;/g, '&');
      if (/^(https?:\/\/|\/|mailto:|#)/i.test(cleanUrl)) {
        const isExternal = /^https?:\/\//i.test(cleanUrl);
        const extAttrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
        return `<a href="${cleanUrl}"${extAttrs}>${text}</a>`;
      }
      return match;
    });

    // Bold, Italic, Underline & Strikethrough
    src = src.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
    src = src.replace(/___([^_]+)___/g, '<strong><em>$1</em></strong>');
    src = src.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    src = src.replace(/__([^_]+)__/g, '<strong>$1</strong>');
    src = src.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    src = src.replace(/_([^_]+)_/g, '<em>$1</em>');
    src = src.replace(/\+\+([^+\n]+)\+\+/g, '<u>$1</u>');
    src = src.replace(/~~([^~]+)~~/g, '<del>$1</del>');

    // Block-level Text Alignment: [left]...[/left], [center]...[/center], [right]...[/right]
    src = src.replace(/\[(left|center|right)\]\n?([\s\S]*?)\n?\[\/\1\]/gi, (_, align, inner) => {
      const dir = align.toLowerCase();
      return `<div class="md-align-${dir}" style="text-align:${dir}">${inner.trim().replace(/\n/g, '<br>')}</div>`;
    });

    // Paragraphs
    const blocks = src.split(/\n{2,}/);
    const htmlBlocks = blocks.map((block) => {
      const trimmed = block.trim();
      if (!trimmed) return '';
      if (/^<(h[1-6]|ul|ol|blockquote|pre|hr|div)/i.test(trimmed) || trimmed.startsWith('\x00CB')) {
        return trimmed;
      }
      const withBr = trimmed.replace(/\n/g, '<br>');
      return `<p>${withBr}</p>`;
    });

    let result = htmlBlocks.join('\n');
    result = result.replace(/\x00IC(\d+)\x00/g, (_, idx) => inlineCodes[Number(idx)] || '');
    result = result.replace(/(?:<p>)?\x00CB(\d+)\x00(?:<\/p>)?/g, (_, idx) => codeBlocks[Number(idx)] || '');
    return result;
  }

  let toastTimer;
  function toast(message) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3000);
  }

  async function request(action, options = {}) {
    const url = new URL(api, location.href);
    url.searchParams.set('action', action);
    if (options.params) {
      Object.entries(options.params).forEach(([k, v]) => {
        if (v !== '' && v != null) url.searchParams.set(k, v);
      });
    }
    const response = await fetch(url, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...(options.method ? { method: options.method } : {}),
      ...(options.body ? { body: JSON.stringify(options.body) } : {})
    });
    let data = {};
    try {
      data = await response.json();
    } catch {}
    if (!response.ok) {
      throw new Error(data.error || `Request failed (${response.status}).`);
    }
    return data;
  }

  function updateRailAuth(currentLoc) {
    const railBtn = $('#rail-auth-btn');
    if (!railBtn) return;
    if (state.user && state.user.login) {
      const avatarSrc = state.user.avatar || `https://github.com/${encodeURIComponent(state.user.login)}.png?size=64`;
      railBtn.setAttribute('href', `/community/oauth?action=logout&redirect=${encodeURIComponent(currentLoc)}`);
      railBtn.setAttribute('aria-label', `Logout (@${state.user.login})`);
      railBtn.innerHTML = `
        <img src="${escapeHtml(avatarSrc)}" alt="@${escapeHtml(state.user.login)}" class="rail-auth-avatar">
        <span class="rail-tooltip" id="rail-auth-tooltip">Logout</span>
      `;
    } else {
      railBtn.setAttribute('href', `/community/oauth?action=login&redirect=${encodeURIComponent(currentLoc)}`);
      railBtn.setAttribute('aria-label', 'Login');
      railBtn.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
          <polyline points="10 17 15 12 10 7"></polyline>
          <line x1="15" y1="12" x2="3" y2="12"></line>
        </svg>
        <span class="rail-tooltip" id="rail-auth-tooltip">Login</span>
      `;
    }
  }

  function accountView() {
    const el = $('#account');
    const currentLoc = window.location.pathname + (window.location.search || '');
    updateRailAuth(currentLoc);
    if (!el) return;
    if (!state.user) {
      el.innerHTML = `
        <a class="btn btn-secondary btn-sm auth-signin-btn" href="/community/oauth?action=login&redirect=${encodeURIComponent(currentLoc)}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
          </svg>
          <span>Sign in with GitHub</span>
        </a>
      `;
      return;
    }
    const displayName = escapeHtml(state.user.name || state.user.login || 'User');
    const handle = escapeHtml(state.user.login || '');
    const avatar = state.user.avatar
      ? `<img class="account-badge-avatar" src="${escapeHtml(state.user.avatar)}" alt="${displayName}">`
      : `<span class="account-badge-fallback">${displayName.charAt(0).toUpperCase()}</span>`;
    el.innerHTML = `
      <div class="user-session-badge">
        <div class="user-badge-main" title="Signed in as ${displayName} (@${handle})">
          ${avatar}
          <div class="user-badge-meta">
            <span class="user-badge-name">${displayName}</span>
            ${state.user.admin ? '<span class="badge-admin">Admin</span>' : ''}
          </div>
        </div>
        <a class="signout-action-btn" href="/community/oauth?action=logout&redirect=${encodeURIComponent(currentLoc)}" title="Sign out" onclick="return confirm('Sign out of StaticStack Community?');" aria-label="Sign out">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
          </svg>
          <span>Sign out</span>
        </a>
      </div>
    `;
    const manageBtn = $('#manage-channels-btn');
    if (manageBtn) {
      manageBtn.style.display = state.user?.admin ? 'inline-flex' : 'none';
    }
    if (state.user.admin) {
      loadReports().catch((e) => toast(e.message));
    } else {
      const adminPanel = $('#admin-panel');
      if (adminPanel) adminPanel.hidden = true;
    }
  }

  function renderCategories() {
    const manageBtn = $('#manage-channels-btn');
    if (manageBtn) {
      manageBtn.style.display = state.user?.admin ? 'inline-flex' : 'none';
    }
    const nav = $('#categories');
    if (nav) {
      nav.innerHTML =
        `<a href="/community/" class="category-link ${state.category === '' ? 'active' : ''}" data-category="">All discussions</a>` +
        state.categories
          .map(
            (c) =>
              `<a href="/community/?channel=${encodeURIComponent(c.slug)}" class="category-link category-link-${escapeHtml(c.slug)} ${state.category === c.slug ? 'active' : ''} ${c.slug === 'announcements' ? 'category-link-announcements' : ''}" data-category="${escapeHtml(c.slug)}">${escapeHtml(c.name)}<small>${escapeHtml(c.description)}</small></a>`
          )
          .join('');
    }
    const select = $('#topic-category');
    if (select) {
      select.innerHTML = state.categories
        .map((c) => {
          const isAdminOnly = c.slug === 'announcements' && !state.user?.admin;
          return `<option value="${escapeHtml(c.slug)}" ${isAdminOnly ? 'disabled' : ''}>${escapeHtml(c.name)}${isAdminOnly ? ' (Admin only)' : ''}</option>`;
        })
        .join('');
    }
    renderChannelsDirectory();
  }

  function renderChannelsDirectory() {
    const dirEl = $('#channels-directory');
    if (!dirEl) return;
    if (!state.categories || !state.categories.length) {
      dirEl.innerHTML = '<div class="empty-state">No channels available yet.</div>';
      return;
    }

    const announcements = state.categories.filter((c) => c.slug === 'announcements');
    const regular = state.categories.filter((c) => c.slug !== 'announcements');

    const renderChannelGroup = (label, cats) => {
      if (!cats.length) return '';
      const rowsHtml = cats.map((c) => {
        const topicsCount = Number(c.topics_count) || 0;
        const postsCount = Number(c.posts_count) || 0;
        const hasLatest = Boolean(c.latest_topic_id && c.latest_topic_title);
        const latestHtml = hasLatest
          ? `<a href="/community/topic?id=${c.latest_topic_id}" class="channel-dir-latest-title">${escapeHtml(c.latest_topic_title)}</a>
             <span class="channel-dir-latest-meta">${escapeHtml(relativeTime(c.latest_topic_at))} by <strong>${escapeHtml(c.latest_topic_author || 'member')}</strong></span>`
          : `<span class="channel-dir-latest-meta">No topics yet</span>`;

        return `
          <div class="channel-dir-row" data-channel-slug="${escapeHtml(c.slug)}" role="button" tabindex="0">
            <div class="channel-dir-main">
              <span class="channel-dir-dot ${c.slug === 'announcements' ? 'is-accent' : ''}" aria-hidden="true"></span>
              <div class="channel-dir-info">
                <a href="/community/?channel=${encodeURIComponent(c.slug)}" class="channel-dir-name" data-channel-slug="${escapeHtml(c.slug)}">${escapeHtml(c.name)}</a>
                ${c.description ? `<p class="channel-dir-desc">${escapeHtml(c.description)}</p>` : ''}
              </div>
            </div>
            <div class="channel-dir-stats">
              <span><strong>${topicsCount.toLocaleString()}</strong> ${topicsCount === 1 ? 'topic' : 'topics'}</span>
              <span><strong>${postsCount.toLocaleString()}</strong> ${postsCount === 1 ? 'post' : 'posts'}</span>
            </div>
            <div class="channel-dir-latest">
              ${latestHtml}
            </div>
          </div>`;
      }).join('');

      return `
        <div class="forum-group-block">
          <div class="forum-group-header">${escapeHtml(label)}</div>
          <div class="forum-group-rows">${rowsHtml}</div>
        </div>`;
    };

    dirEl.innerHTML =
      renderChannelGroup('Official', announcements) +
      renderChannelGroup('Channels', regular);
  }

  function updateForumViewChrome() {
    const dirEl = $('#channels-directory');
    const listEl = $('#topic-list');
    const pagEl = $('#topics-pagination');
    const backBtn = $('#back-to-channels-btn');
    const heading = $('#list-heading');
    const countBadge = $('#topic-count');
    const tabBtns = document.querySelectorAll('.forum-tab-btn[data-forum-tab]');

    const isChannelsView = state.forumView === 'channels' && !state.category && !state.tool && !state.search;

    if (dirEl) dirEl.style.display = isChannelsView ? 'block' : 'none';
    if (listEl) listEl.style.display = isChannelsView ? 'none' : 'block';
    if (pagEl) pagEl.style.display = isChannelsView ? 'none' : '';
    if (backBtn) backBtn.style.display = (!isChannelsView && state.category) ? 'inline-flex' : 'none';

    tabBtns.forEach((btn) => {
      const tab = btn.getAttribute('data-forum-tab');
      const active = (isChannelsView && tab === 'channels') || (!isChannelsView && !state.category && tab === 'latest');
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    if (isChannelsView) {
      if (heading) heading.textContent = 'Forums';
      if (countBadge) {
        const n = state.categories.length;
        countBadge.textContent = `${n} ${n === 1 ? 'channel' : 'channels'}`;
      }
    }
  }

  function openChannelView(slug, updateHistory = true) {
    state.category = slug || '';
    state.forumView = slug ? 'topics' : 'channels';
    if (updateHistory && window.history && typeof window.history.replaceState === 'function') {
      const nextUrl = slug ? `/community/?channel=${encodeURIComponent(slug)}` : '/community/';
      window.history.replaceState(null, '', nextUrl);
    }
    renderCategories();
    updateForumViewChrome();
    if (state.forumView === 'topics') {
      loadTopics();
    }
  }

  const TOPICS_PAGE_SIZE = 20;

  async function loadTopics(append = false) {
    const list = $('#topic-list');
    if (!list) return;
    if (append && state.topicsLoadingMore) return;

    if (append) {
      state.topicsLoadingMore = true;
      renderTopicsPagination();
    } else {
      state.topicsTotal = 0;
      state.topicsHasMore = false;
      list.innerHTML = '<div class="empty-state">Loading discussions…</div>';
      const pagEl = $('#topics-pagination');
      if (pagEl) pagEl.replaceChildren();
    }

    try {
      const offset = append ? state.topics.length : 0;
      const data = await request('topics', {
        params: { category: state.category, tool: state.tool, q: state.search, limit: TOPICS_PAGE_SIZE, offset }
      });
      const incoming = data.topics || [];
      state.topics = append ? state.topics.concat(incoming) : incoming;
      state.topicsTotal = typeof data.total === 'number' ? data.total : state.topics.length;
      state.topicsHasMore = Boolean(data.has_more);
      state.topicsLoadingMore = false;
      renderTopics();
    } catch (e) {
      state.topicsLoadingMore = false;
      if (append) {
        toast(e.message || 'Could not load more discussions.');
        renderTopicsPagination();
      } else {
        list.innerHTML = `<div class="empty-state">${escapeHtml(e.message)}</div>`;
      }
    }
  }

  function renderTopicsPagination() {
    const list = $('#topic-list');
    if (!list) return;
    let pagEl = $('#topics-pagination');
    if (!pagEl) {
      pagEl = document.createElement('div');
      pagEl.id = 'topics-pagination';
      pagEl.className = 'topics-pagination';
      list.parentNode.insertBefore(pagEl, list.nextSibling);
    }

    if (!state.topicsHasMore) {
      pagEl.replaceChildren();
      return;
    }

    const remaining = Math.max(0, (state.topicsTotal || 0) - state.topics.length);
    const label = state.topicsLoadingMore
      ? 'Loading…'
      : (remaining > 0 ? `Load More Discussions (${remaining} remaining)` : 'Load More Discussions');

    pagEl.innerHTML = `
      <button type="button" id="load-more-topics-btn" class="btn btn-secondary topics-load-more-btn" ${state.topicsLoadingMore ? 'disabled' : ''}>
        ${escapeHtml(label)}
      </button>
    `;

    const btn = $('#load-more-topics-btn');
    if (btn) {
      btn.addEventListener('click', () => loadTopics(true));
    }
  }

  function isAuthor(item) {
    if (!item || !state.user) return false;
    const authorId = item.author_id !== undefined ? item.author_id : (item.user_id !== undefined ? item.user_id : null);
    const authorLogin = (item.login || '').toLowerCase().trim();
    const userLogin = (state.user.login || '').toLowerCase().trim();

    if (authorLogin && userLogin) {
      return authorLogin === userLogin;
    }
    if (state.user.uid && authorId) {
      return Number(state.user.uid) === Number(authorId);
    }
    return false;
  }

  function canEditTopic(t) {
    if (!t || !state.user) return false;
    if (Boolean(state.user.admin)) return true;
    return Boolean(isAuthor(t) && !isTrue(t.is_locked));
  }

  function renderTopics() {
    updateForumViewChrome();
    const heading = $('#list-heading');
    if (heading) {
      if (state.tool) {
        const toolName = state.toolsMap[state.tool]?.name || state.tool;
        heading.innerHTML = `Discussions about ${escapeHtml(toolName)} <a href="/community/" class="topic-tool-clear" id="clear-tool-filter">Clear filter</a>`;
      } else {
        heading.textContent = state.category
          ? (state.categories.find((c) => c.slug === state.category)?.name || 'Discussions')
          : 'Latest discussions';
      }
    }
    const countBadge = $('#topic-count');
    if (countBadge) {
      const total = state.topicsTotal || state.topics.length;
      countBadge.textContent = `${total.toLocaleString()} ${total === 1 ? 'topic' : 'topics'}`;
    }
    const list = $('#topic-list');
    if (!list) return;
    if (!state.topics.length) {
      list.innerHTML = '<div class="empty-state">No discussions found. Start one and be the first to share.</div>';
      renderTopicsPagination();
      return;
    }

    const renderTopicRow = (t) => {
      const hasReplies = Number(t.reply_count) > 0;
      const repliesCount = Number(t.reply_count) || 0;
      const lastUser = hasReplies && t.last_reply_user ? t.last_reply_user : (t.display_name || t.login);
      const lastTime = hasReplies && t.last_reply_at ? t.last_reply_at : t.created_at;
      const isPinned = isTrue(t.is_pinned);
      const isLocked = isTrue(t.is_locked);
      const isSolved = Boolean(t.accepted_reply_id);
      const showChannel = !state.category && t.category_name;

      return `
        <article class="topic-thin-row ${isPinned ? 'is-pinned' : ''}">
          <div class="topic-thin-main">
            <span class="topic-thin-dot ${isPinned || hasReplies ? 'is-accent' : ''}" aria-hidden="true"></span>
            <div class="topic-thin-info">
              <div class="topic-thin-title-line">
                ${isSolved ? `<span class="badge badge-solved" title="Has Accepted Solution">✓ Solved</span>` : ''}
                ${isPinned ? `<span class="badge badge-pinned" title="Pinned">Pinned</span>` : ''}
                ${isLocked ? `<span class="badge badge-locked" title="Locked">Locked</span>` : ''}
                <a class="topic-thin-title" href="/community/topic?id=${t.id}">${escapeHtml(t.title)}</a>
              </div>
              <div class="topic-thin-meta">
                <span>by <strong>${escapeHtml(t.display_name || t.login)}</strong>, ${dateText(t.created_at)}</span>
                ${showChannel ? `<span class="meta-sep" aria-hidden="true">•</span><a href="/community/?channel=${encodeURIComponent(t.category_slug)}" data-channel-slug="${escapeHtml(t.category_slug)}" class="topic-thin-channel">${escapeHtml(t.category_name)}</a>` : ''}
                ${t.tool_slug && state.toolsMap[t.tool_slug] ? `<span class="meta-sep" aria-hidden="true">•</span>${renderToolChip(t.tool_slug)}` : ''}
              </div>
            </div>
          </div>
          <div class="topic-thin-replies">
            <strong>${repliesCount.toLocaleString()}</strong> ${repliesCount === 1 ? 'reply' : 'replies'}
          </div>
          <div class="topic-thin-latest">
            <span class="topic-thin-time">${escapeHtml(relativeTime(lastTime))}</span>
            <span class="topic-thin-by">by <strong>${escapeHtml(lastUser)}</strong></span>
          </div>
        </article>`;
    };

    const pinnedTopics = state.topics.filter((t) => isTrue(t.is_pinned));
    const regularTopics = state.topics.filter((t) => !isTrue(t.is_pinned));

    let html = '';
    if (pinnedTopics.length) {
      html += `
        <div class="forum-group-block">
          <div class="forum-group-header">Pinned</div>
          <div class="forum-group-rows">${pinnedTopics.map(renderTopicRow).join('')}</div>
        </div>`;
    }
    if (regularTopics.length) {
      html += `
        <div class="forum-group-block">
          <div class="forum-group-header">${pinnedTopics.length ? 'Topics' : 'Discussions'}</div>
          <div class="forum-group-rows">${regularTopics.map(renderTopicRow).join('')}</div>
        </div>`;
    }

    list.innerHTML = html;
    renderTopicsPagination();
  }

  async function loadTopicThread(id) {
    const loadingEl = $('#thread-loading');
    const errorEl = $('#thread-error');
    const contentEl = $('#thread-content');
    if (!contentEl) return;

    if (loadingEl) loadingEl.style.display = 'block';
    if (errorEl) errorEl.style.display = 'none';
    contentEl.style.display = 'none';

    try {
      const data = await request('topic', { params: { id } });
      const t = data.topic;
      const replies = data.replies || [];
      state.activeTopic = t;
      state.activeReplies = replies;

      // Update document titles & metadata
      document.title = `${t.title} - StaticStack Community`;
      const metaDesc = $('meta[name="description"]');
      if (metaDesc) metaDesc.content = shortText(t.body, 160);
      const ogTitle = $('#og-title');
      if (ogTitle) ogTitle.content = `${t.title} - StaticStack Community`;
      const twTitle = $('#tw-title');
      if (twTitle) twTitle.content = `${t.title} - StaticStack Community`;

      // Highlight the channel in Discussion Channels widget
      state.category = t.category_slug || '';
      renderCategories();

      // Update breadcrumbs
      const crumbCat = $('#crumb-category');
      if (crumbCat) {
        crumbCat.innerHTML = `<a href="/community/?channel=${escapeHtml(t.category_slug)}" style="color:inherit;text-decoration:none;">${escapeHtml(t.category_name)}</a>`;
      }
      const crumbTitle = $('#crumb-title');
      if (crumbTitle) crumbTitle.textContent = shortText(t.title, 40);

      // Hero
      const heroTitle = $('#thread-title');
      if (heroTitle) heroTitle.textContent = t.title;

      const heroBadges = $('#hero-badge-wrap');
      if (heroBadges) {
        const isPinned = isTrue(t.is_pinned);
        const isLocked = isTrue(t.is_locked);
        const acceptedReplyId = t.accepted_reply_id ? Number(t.accepted_reply_id) : null;
        heroBadges.innerHTML = `
          <a href="/community/?channel=${escapeHtml(t.category_slug)}" class="topic-category-link">${escapeHtml(t.category_name)}</a>
          ${acceptedReplyId ? `<a href="#reply-${acceptedReplyId}" class="badge badge-solved" style="text-decoration:none;" title="Jump to Accepted Solution">✓ Solved · View Answer</a>` : ''}
          ${isPinned ? '<span class="badge badge-pinned"><svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M16 3l1 1-3 3 5 5-2 2-5-5-3 3-1-1 4-4-5-5 2-2 5 5 2-2z"/><line x1="12" y1="12" x2="4" y2="20" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg> Pinned Announcement</span>' : ''}
          ${isLocked ? '<span class="badge badge-locked"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg> Locked</span>' : ''}
        `;
      }

      const heroMeta = $('#thread-hero-meta');
      if (heroMeta) {
        const authorName = escapeHtml(t.display_name || t.login);
        const replyCount = replies.length;
        const voteScore = Number(t.score) || 0;
        heroMeta.className = 'mini-hero-subtext thread-meta-bar';
        heroMeta.innerHTML = `
          <span class="thread-meta-item thread-meta-author" title="Author">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
            <span>Posted by <strong>${authorName}</strong></span>
          </span>
          <span class="thread-meta-item thread-meta-date" title="${escapeHtml(formatDateTime(t.created_at))}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
            <span>${escapeHtml(relativeTime(t.created_at))}</span>
          </span>
          <span class="thread-meta-item thread-meta-replies" title="Replies">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
            <span><strong>${replyCount}</strong> ${replyCount === 1 ? 'reply' : 'replies'}</span>
          </span>
          <span class="thread-meta-item thread-meta-votes" title="Votes">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2l2.4 4.86 5.36.78-3.88 3.78.92 5.34L12 14.24l-4.8 2.52.92-5.34-3.88-3.78 5.36-.78L12 2z"/>
            </svg>
            <span><strong>${voteScore}</strong> ${Math.abs(voteScore) === 1 ? 'vote' : 'votes'}</span>
          </span>
          <span class="thread-meta-item thread-meta-views" title="Views">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
            <span><strong>${Number(t.views || 0).toLocaleString()}</strong> ${Number(t.views) === 1 ? 'view' : 'views'}</span>
          </span>
          ${renderToolChip(t.tool_slug)}
        `;
      }

      // Sidebar Overview Widget
      const sbChannel = $('#sb-channel');
      if (sbChannel) {
        sbChannel.innerHTML = `<a href="/community/?channel=${escapeHtml(t.category_slug)}" class="topic-category-link">${escapeHtml(t.category_name)}</a>`;
      }
      const sbAuthor = $('#sb-author');
      if (sbAuthor) sbAuthor.textContent = t.display_name || t.login;
      const sbDate = $('#sb-date');
      if (sbDate) sbDate.textContent = formatDateTime(t.created_at);
      const sbReplies = $('#sb-replies');
      if (sbReplies) sbReplies.textContent = replies.length;
      const sbScore = $('#sb-score');
      if (sbScore) sbScore.textContent = Number(t.score) || 0;
      const sbStatus = $('#sb-status');
      if (sbStatus) {
        const isLocked = isTrue(t.is_locked);
        sbStatus.innerHTML = isLocked
          ? '<span style="color:#d97706;display:inline-flex;align-items:center;gap:0.3rem;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg> Locked</span>'
          : '<span style="color:#10b981;display:inline-flex;align-items:center;gap:0.3rem;"><span style="width:7px;height:7px;border-radius:50%;background:#10b981;display:inline-block;"></span> Open</span>';
      }

      // Render Original Post (OP)
      const opAvatar = $('#op-avatar');
      if (opAvatar) {
        opAvatar.src = t.avatar_url || `https://github.com/${escapeHtml(t.login)}.png?size=80`;
      }
      const opAuthorName = $('#op-author-name');
      if (opAuthorName) opAuthorName.textContent = t.display_name || t.login;
      const opAuthorHandle = $('#op-author-handle');
      if (opAuthorHandle) opAuthorHandle.textContent = `@${t.login}`;
      const opRole = $('#op-role-badge');
      if (opRole) {
        const isAdmin = Boolean(t.login && t.login.toLowerCase() === 'e6web');
        opRole.innerHTML = isAdmin
          ? '<span class="badge-admin">Admin</span>'
          : '<span class="badge-op">Author</span>';
      }
      const opTime = $('#op-time');
      if (opTime) {
        opTime.textContent = relativeTime(t.created_at);
        opTime.title = formatDateTime(t.created_at);
      }
      const editedLabel = $('#op-edited-label');
      if (editedLabel) {
        const wasEdited = t.updated_at && (new Date(t.updated_at).getTime() - new Date(t.created_at).getTime() > 2000);
        editedLabel.style.display = wasEdited ? 'inline' : 'none';
        if (wasEdited) {
          editedLabel.title = `Last edited ${formatDateTime(t.updated_at)}`;
        }
      }
      const opCategoryPill = $('#op-category-pill');
      if (opCategoryPill) {
        opCategoryPill.innerHTML = `<a href="/community/?channel=${escapeHtml(t.category_slug)}" class="topic-category-link">${escapeHtml(t.category_name)}</a>`;
      }
      const opBody = $('#op-body');
      if (opBody) {
        opBody.innerHTML = renderMarkdown(t.body);
      }
      const opActions = $('#op-actions');
      if (opActions) {
        opActions.innerHTML = voteControls('topic', t.id, t.score, t.my_vote, t);
      }

      // Render Replies
      const repliesCountNum = $('#replies-count-num');
      if (repliesCountNum) repliesCountNum.textContent = replies.length;

      const repliesList = $('#thread-replies-list');
      if (repliesList) {
        if (!replies.length) {
          repliesList.innerHTML = `<div class="empty-state" style="padding:2.5rem 1.5rem;">No replies yet. Be the first to share an answer or thoughts!</div>`;
        } else {
          repliesList.innerHTML = replies.map((r, index) => {
            const isOP = r.author_id === t.author_id;
            const isAdmin = Boolean(r.login && r.login.toLowerCase() === 'e6web');
            const isAccepted = Boolean(t.accepted_reply_id && Number(t.accepted_reply_id) === Number(r.id));
            const isEdited = Boolean(r.updated_at && r.created_at && (new Date(r.updated_at).getTime() - new Date(r.created_at).getTime() > 5000));
            const avatar = r.avatar_url || `https://github.com/${escapeHtml(r.login)}.png?size=80`;
            return `
              <article class="thread-reply-card ${isTrue(r.is_hidden) ? 'reply-hidden' : ''} ${isAccepted ? 'reply-solved' : ''}" id="reply-${r.id}">
                <div class="thread-author-row" style="margin-bottom:0.75rem;padding-bottom:0.65rem;">
                  <div class="thread-author-info">
                    <img class="thread-avatar" style="width:36px;height:36px;" src="${avatar}" alt="${escapeHtml(r.display_name || r.login)}">
                    <div>
                      <div style="display:flex;align-items:center;gap:0.4rem;flex-wrap:wrap;">
                        <strong style="color:var(--text-main);font-size:0.9rem;">${escapeHtml(r.display_name || r.login)}</strong>
                        <span style="color:var(--text-subtle);font-size:0.75rem;">@${escapeHtml(r.login)}</span>
                        ${isAdmin ? '<span class="badge-admin">Admin</span>' : (isOP ? '<span class="badge-op">Author</span>' : '')}
                        ${isAccepted ? '<span class="badge badge-solved">✓ Accepted Solution</span>' : ''}
                        ${isTrue(r.is_hidden) ? '<span class="badge badge-paid">Hidden</span>' : ''}
                      </div>
                      <time class="muted" title="${escapeHtml(formatDateTime(r.created_at))}" style="font-size:0.72rem;display:block;margin-top:2px;">${escapeHtml(relativeTime(r.created_at))}${isEdited ? ` <span class="reply-edited-tag" title="Edited ${escapeHtml(formatDateTime(r.updated_at))}">(edited)</span>` : ''}</time>
                    </div>
                  </div>
                  <span style="font-size:0.75rem;font-weight:700;color:var(--text-subtle);">#${index + 1}</span>
                </div>
                <div class="reply-body">${renderMarkdown(r.body)}</div>
                ${voteControls('reply', r.id, r.score, r.my_vote, r)}
              </article>
            `;
          }).join('');
        }
      }

      updateReplyComposerState();

      if (loadingEl) loadingEl.style.display = 'none';
      contentEl.style.display = 'block';

      if (window.location.hash === '#edit' && canEditTopic(t)) {
        setTimeout(() => openTopicEditor(), 60);
      }
    } catch (err) {
      if (loadingEl) loadingEl.style.display = 'none';
      if (errorEl) errorEl.style.display = 'block';
    }
  }

  function updateReplyComposerState() {
    const authPrompt = $('#reply-auth-prompt');
    const form = $('#thread-reply-form');
    const lockedPrompt = $('#reply-locked-prompt');
    const userLabel = $('#replying-user-label');
    if (!authPrompt || !form) return;

    const isLocked = isTrue(state.activeTopic?.is_locked);
    const isAdmin = Boolean(state.user?.admin);

    if (isLocked && !isAdmin) {
      if (lockedPrompt) lockedPrompt.style.display = 'block';
      authPrompt.style.display = 'none';
      form.style.display = 'none';
      return;
    }

    if (lockedPrompt) lockedPrompt.style.display = 'none';

    if (state.user) {
      authPrompt.style.display = 'none';
      form.style.display = 'grid';
      const avatarEl = $('#reply-user-avatar');
      if (avatarEl) {
        const avatarSrc = state.user.avatar_url || ('https://github.com/' + encodeURIComponent(state.user.login || '') + '.png?size=64');
        avatarEl.src = avatarSrc;
        avatarEl.alt = state.user.name || state.user.login || 'User';
        avatarEl.style.display = 'block';
      }
      if (userLabel) {
        userLabel.innerHTML = `${escapeHtml(state.user.name || state.user.login)}${
          isLocked ? ' <span class="badge badge-locked" style="margin-left:0.5rem;">Locked (Admin override)</span>' : ''
        }`;
      }
    } else {
      authPrompt.style.display = 'block';
      form.style.display = 'none';
    }
  }

  async function openTopic(id) {
    if (Boolean($('#thread-main'))) {
      await loadTopicThread(id);
      return;
    }
    window.location.href = `/community/topic?id=${id}`;
  }

  function canEditReply(r) {
    if (!r || !state.user) return false;
    if (Boolean(state.user.admin)) return true;
    return Boolean(isAuthor(r) && !isTrue(state.activeTopic?.is_locked));
  }

  function voteControls(kind, id, score, myVote, item) {
    const isTopic = kind === 'topic';
    const postItem = item || (isTopic ? state.activeTopic : null);
    const isLoggedIn = Boolean(state.user);
    const isAdmin = Boolean(state.user && state.user.admin);
    const isOwnPost = Boolean(isLoggedIn && isAuthor(postItem));
    const canEdit = isLoggedIn && isTopic && canEditTopic(postItem);
    const canEditThisReply = isLoggedIn && !isTopic && canEditReply(postItem);
    const canDelete = isAdmin || isOwnPost;
    const isTopicPinned = isTopic && isTrue(postItem?.is_pinned);
    const isTopicLocked = isTopic && isTrue(postItem?.is_locked);
    const isTopicHidden = isTopic && isTrue(postItem?.is_hidden);
    const isReplyHidden = !isTopic && isTrue(postItem?.is_hidden);
    const isItemHidden = isTopic ? isTopicHidden : isReplyHidden;
    const scoreVal = Number(score) || 0;
    const scoreClass = scoreVal > 0 ? 'score-positive' : (scoreVal < 0 ? 'score-negative' : '');

    return `
      <div class="detail-actions">
        <!-- Vote Cluster: Upvote Icon, Net Score Icon + Count, Downvote Icon -->
        <div class="vote-cluster" role="group" aria-label="Vote">
          <button class="vote-btn vote-btn-up ${isLoggedIn && Number(myVote) === 1 ? 'selected' : ''}" data-vote-kind="${kind}" data-vote-id="${id}" data-vote-value="1" aria-label="Upvote" title="${isLoggedIn ? 'Upvote' : 'Sign in with GitHub to vote'}">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="18 15 12 9 6 15"></polyline>
            </svg>
          </button>
          <span class="vote-score-display ${scoreClass}" title="${scoreVal} votes" aria-label="${scoreVal} votes">
            <span class="score-val">${scoreVal}</span>
          </span>
          <button class="vote-btn vote-btn-down ${isLoggedIn && Number(myVote) === -1 ? 'selected' : ''}" data-vote-kind="${kind}" data-vote-id="${id}" data-vote-value="-1" aria-label="Downvote" title="${isLoggedIn ? 'Downvote' : 'Sign in with GitHub to vote'}">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </button>
        </div>

        <!-- Report Icon Button: Logged-in only -->
        ${
          isLoggedIn
            ? `<button class="action-btn report-icon-btn" data-report-kind="${kind}" data-report-id="${id}" aria-label="Report content" title="Report">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
                  <line x1="4" y1="22" x2="4" y2="15"></line>
                </svg>
              </button>`
            : ''
        }

        <!-- Mark as Solution Button: Topic author or admin on replies -->
        ${
          !isTopic && isLoggedIn && state.activeTopic && (Number(state.user.id) === Number(state.activeTopic.author_id) || isAdmin)
            ? (() => {
                const isSolvedReply = Number(state.activeTopic.accepted_reply_id) === Number(id);
                return `<button class="action-btn solve-reply-btn ${isSolvedReply ? 'is-solved' : ''}" data-solve-reply="${id}" data-topic-id="${state.activeTopic.id}" title="${isSolvedReply ? 'Unmark as Solution' : 'Mark as Accepted Solution'}">
                  <span>${isSolvedReply ? '✓ Solved' : 'Mark as Solution'}</span>
                </button>`;
              })()
            : ''
        }

        <!-- Edit Button: Topic author (if unlocked) or admin; Reply author (if unlocked) or admin -->
        ${
          canEdit
            ? `<button class="action-btn op-edit-btn" data-edit-topic="${id}" title="Edit Discussion" aria-label="Edit Discussion">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M12 20h9"></path>
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                </svg>
                <span>Edit</span>
              </button>`
            : (canEditThisReply
                ? `<button class="action-btn reply-edit-btn" data-edit-reply="${id}" title="Edit Reply" aria-label="Edit Reply">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M12 20h9"></path>
                      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                    </svg>
                    <span>Edit</span>
                  </button>`
                : '')
        }

        <!-- Admin Controls: Pin, Lock, and Hide (strictly admin only) -->
        ${
          isAdmin
            ? `
              ${
                isTopic
                  ? `<button class="action-btn admin-pin-btn ${isTopicPinned ? 'is-active' : ''}" data-pin-topic="${id}" data-pinned="${isTopicPinned ? 'true' : 'false'}" title="${isTopicPinned ? 'Unpin Discussion' : 'Pin to Top'}" aria-label="${isTopicPinned ? 'Unpin' : 'Pin'}">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M16 3l1 1-3 3 5 5-2 2-5-5-3 3-1-1 4-4-5-5 2-2 5 5 2-2z"/>
                        <line x1="12" y1="12" x2="4" y2="20"/>
                      </svg>
                      <span>${isTopicPinned ? 'Unpin' : 'Pin'}</span>
                    </button>
                    <button class="action-btn admin-lock-btn ${isTopicLocked ? 'is-locked' : ''}" data-lock-topic="${id}" data-locked="${isTopicLocked ? 'true' : 'false'}" title="${isTopicLocked ? 'Unlock Discussion (allow replies)' : 'Lock Discussion (disable replies)'}" aria-label="${isTopicLocked ? 'Unlock' : 'Lock'}">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        ${
                          isTopicLocked
                            ? '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path>'
                            : '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 9.9-1"></path>'
                        }
                      </svg>
                      <span>${isTopicLocked ? 'Unlock' : 'Lock'}</span>
                    </button>`
                  : ''
              }
              <button class="action-btn admin-hide-btn" data-hide-kind="${kind}" data-hide-id="${id}" data-hide-value="${isItemHidden ? 'false' : 'true'}" title="${isItemHidden ? 'Unhide content' : 'Hide from public'}">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  ${
                    isItemHidden
                      ? '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>'
                      : '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line>'
                  }
                </svg>
                <span>${isItemHidden ? 'Unhide' : 'Hide'}</span>
              </button>
            `
            : ''
        }

        <!-- Delete Button: Author can delete own post; Admin can delete any post -->
        ${
          canDelete
            ? `<button class="action-btn ${isAdmin ? 'admin-delete-btn' : 'author-delete-btn'}" data-delete-${kind}="${id}" style="color:#ef4444;" title="${isAdmin ? 'Permanently delete as admin' : `Delete your ${isTopic ? 'discussion' : 'reply'}`}" aria-label="Delete">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
                <span>Delete</span>
              </button>`
            : ''
        }
      </div>
    `;
  }

  async function loadReports() {
    const adminPanel = $('#admin-panel');
    if (!state.user?.admin) {
      if (adminPanel) adminPanel.hidden = true;
      return;
    }
    const box = $('#reports-list');
    if (!box) return;
    try {
      const data = await request('admin_reports');
      if (!data.reports || !data.reports.length) {
        if (adminPanel) adminPanel.hidden = true;
        box.replaceChildren();
        return;
      }
      if (adminPanel) adminPanel.hidden = false;
      box.innerHTML = data.reports
        .map(
          (r) => `
        <article class="report-card">
          <div class="topic-meta">
            <strong>Report #${r.id}</strong>
            <span>by ${escapeHtml(r.reporter_login)}</span>
            <span>${dateText(r.created_at)}</span>
          </div>
          <p><strong>${r.topic_id ? 'Topic: ' + escapeHtml(r.topic_title || 'Untitled') : 'Reply on topic #' + escapeHtml(r.reply_id)}</strong></p>
          ${r.reply_body ? `<p>${escapeHtml(shortText(r.reply_body, 300))}</p>` : ''}
          <p>${escapeHtml(r.reason)}</p>
          <div class="report-actions">
            ${r.topic_id ? `<button class="button button-quiet" data-hide-kind="topic" data-hide-id="${r.topic_id}" data-hide-value="true">Hide topic</button>` : ''}
            ${r.topic_id ? `<button class="button" data-delete-topic="${r.topic_id}" style="background:#ef4444;color:#fff;border-color:#ef4444;">Delete topic</button>` : ''}
            ${r.reply_id ? `<button class="button button-quiet" data-hide-kind="reply" data-hide-id="${r.reply_id}" data-hide-value="true">Hide reply</button>` : ''}
            ${r.reply_id ? `<button class="button" data-delete-reply="${r.reply_id}" style="background:#ef4444;color:#fff;border-color:#ef4444;">Delete reply</button>` : ''}
            <button class="button" data-review-report="${r.id}" data-review-status="resolved">Mark reviewed</button>
            <button class="button button-quiet" data-review-report="${r.id}" data-review-status="dismissed">Dismiss</button>
          </div>
        </article>
      `
        )
        .join('');
    } catch (e) {
      if (adminPanel) adminPanel.hidden = true;
      box.innerHTML = `<p class="muted">${escapeHtml(e.message)}</p>`;
    }
  }

  async function refreshTopic() {
    if (state.activeTopic) await openTopic(state.activeTopic.id);
  }

  // Global delegated click handler
  document.addEventListener('click', async (e) => {
    const copyCodeBtn = e.target.closest('[data-copy-code]');
    if (copyCodeBtn) {
      const wrap = copyCodeBtn.closest('.code-block-wrap');
      const codeEl = wrap ? wrap.querySelector('pre code') : null;
      if (codeEl && navigator.clipboard) {
        try {
          await navigator.clipboard.writeText(codeEl.textContent || '');
          copyCodeBtn.textContent = 'Copied!';
          copyCodeBtn.classList.add('copied');
          setTimeout(() => {
            copyCodeBtn.textContent = 'Copy';
            copyCodeBtn.classList.remove('copied');
          }, 2000);
        } catch {
          toast('Could not copy code.');
        }
      }
      return;
    }

    const cat = e.target.closest('[data-category]');
    if (cat) {
      const selectedCategory = cat.dataset.category || '';
      const isThreadPage = Boolean($('#thread-main'));

      if (isThreadPage) {
        // We are on a topic page (/community/topic?id=...)
        // Navigate to the community listing filtered by this channel
        const targetUrl = selectedCategory
          ? `/community/?channel=${encodeURIComponent(selectedCategory)}`
          : '/community/';
        window.location.href = targetUrl;
        return;
      }

      // We are on the community index (/community/)
      e.preventDefault();
      state.category = selectedCategory;
      const newUrl = selectedCategory
        ? `/community/?channel=${encodeURIComponent(selectedCategory)}`
        : '/community/';
      if (window.history && window.history.pushState) {
        window.history.pushState({ category: selectedCategory }, '', newUrl);
      }
      renderCategories();
      loadTopics();
      return;
    }

    const open = e.target.closest('[data-open-topic]');
    if (open) {
      // Let standard link navigation to /community/topic?id=... take over
      return;
    }

    const close = e.target.closest('[data-close]');
    if (close) {
      const dialog = $('#' + close.dataset.close);
      if (dialog) dialog.close();
      return;
    }

    // Close native dialog on backdrop click
    if (e.target && e.target.nodeName === 'DIALOG') {
      const rect = e.target.getBoundingClientRect();
      const clickedInside = (
        rect.top <= e.clientY && e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX && e.clientX <= rect.left + rect.width
      );
      if (!clickedInside) {
        e.target.close();
        return;
      }
    }

    const vote = e.target.closest('[data-vote-kind]');
    if (vote) {
      if (!state.user) {
        toast('Sign in with GitHub to vote.');
        return;
      }
      try {
        await request('vote', {
          method: 'POST',
          body: {
            kind: vote.dataset.voteKind,
            id: Number(vote.dataset.voteId),
            value: Number(vote.dataset.voteValue)
          }
        });
        await loadTopics();
        if (state.activeTopic) await refreshTopic();
      } catch (err) {
        toast(err.message);
      }
      return;
    }

    const editBtn = e.target.closest('[data-edit-topic]');
    if (editBtn) {
      const topicId = editBtn.dataset.editTopic;
      const isThreadPage = Boolean($('#thread-main'));
      if (isThreadPage) {
        openTopicEditor();
      } else {
        window.location.href = `/community/topic?id=${topicId}#edit`;
      }
      return;
    }

    const report = e.target.closest('[data-report-kind]');
    if (report) {
      if (!state.user) {
        toast('Sign in with GitHub to report content.');
        return;
      }
      state.reportTarget = {
        kind: report.dataset.reportKind,
        id: Number(report.dataset.reportId)
      };
      const rReason = $('#report-reason');
      if (rReason) rReason.value = '';
      const rMsg = $('#report-message');
      if (rMsg) rMsg.textContent = '';
      const rDialog = $('#report-dialog');
      if (rDialog) rDialog.showModal();
      return;
    }

    const hide = e.target.closest('[data-hide-kind]');
    if (hide) {
      if (!state.user?.admin) return;
      try {
        await request('moderate', {
          method: 'POST',
          body: {
            kind: hide.dataset.hideKind,
            id: Number(hide.dataset.hideId),
            hidden: hide.dataset.hideValue === 'true'
          }
        });
        toast(hide.dataset.hideValue === 'true' ? 'Content hidden.' : 'Content restored.');
        await loadTopics();
        if (state.activeTopic) await refreshTopic();
        loadReports();
      } catch (err) {
        toast(err.message);
      }
      return;
    }

    const review = e.target.closest('[data-review-report]');
    if (review) {
      try {
        await request('review_report', {
          method: 'POST',
          body: {
            id: Number(review.dataset.reviewReport),
            status: review.dataset.reviewStatus
          }
        });
        toast('Report updated.');
        loadReports();
      } catch (err) {
        toast(err.message);
      }
      return;
    }

    const delTopic = e.target.closest('[data-delete-topic]');
    if (delTopic) {
      if (!state.user) {
        toast('Sign in with GitHub to delete your discussion.');
        return;
      }
      const topicId = Number(delTopic.dataset.deleteTopic);
      if (!confirm('Are you sure you want to permanently delete this discussion? All replies and votes will also be deleted.')) {
        return;
      }
      try {
        await request('delete_topic', {
          method: 'POST',
          body: { id: topicId }
        });
        toast('Discussion permanently deleted.');
        const isThreadPage = Boolean($('#thread-main'));
        if (isThreadPage) {
          window.location.href = '/community/';
          return;
        }
        await loadTopics();
        if (state.user?.admin) loadReports();
      } catch (err) {
        toast(err.message);
      }
      return;
    }

    const editReplyBtn = e.target.closest('[data-edit-reply]');
    if (editReplyBtn) {
      if (!state.user) {
        toast('Sign in with GitHub to edit your reply.');
        return;
      }
      const replyId = Number(editReplyBtn.dataset.editReply);
      const replyObj = (state.activeReplies || []).find((r) => Number(r.id) === replyId);
      const card = $(`#reply-${replyId}`);
      const bodyEl = card ? card.querySelector('.reply-body') : null;
      if (!replyObj || !bodyEl) return;
      if (bodyEl.querySelector('.reply-inline-edit-form')) return;

      const textareaId = `reply-edit-textarea-${replyId}`;
      bodyEl.innerHTML = `
        <form class="reply-inline-edit-form">
          <textarea id="${textareaId}" rows="4" required minlength="2" maxlength="10000"></textarea>
          <p class="form-message reply-edit-error" role="status"></p>
          <div class="reply-inline-edit-actions">
            <button type="button" class="btn btn-secondary btn-sm reply-edit-cancel">Cancel</button>
            <button type="submit" class="btn btn-primary btn-sm reply-edit-save">Save Changes</button>
          </div>
        </form>
      `;
      const form = bodyEl.querySelector('.reply-inline-edit-form');
      const textarea = bodyEl.querySelector(`#${textareaId}`);
      const errorEl = bodyEl.querySelector('.reply-edit-error');
      const saveBtn = bodyEl.querySelector('.reply-edit-save');
      const cancelBtn = bodyEl.querySelector('.reply-edit-cancel');

      textarea.value = replyObj.body || '';
      setupMarkdownPreviewTabs(textareaId);
      textarea.focus();

      cancelBtn.addEventListener('click', () => {
        bodyEl.innerHTML = renderMarkdown(replyObj.body);
      });

      form.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const newBody = textarea.value.trim();
        if (newBody.length < 2 || newBody.length > 10000) {
          errorEl.textContent = 'Reply must be between 2 and 10,000 characters.';
          return;
        }
        errorEl.textContent = '';
        saveBtn.disabled = true;
        saveBtn.textContent = 'Saving…';
        try {
          await request('edit_reply', {
            method: 'POST',
            body: { id: replyId, body: newBody }
          });
          toast('Reply updated.');
          await refreshTopic();
        } catch (err) {
          errorEl.textContent = err.message || 'Could not update reply.';
          saveBtn.disabled = false;
          saveBtn.textContent = 'Save Changes';
        }
      });
      return;
    }

    const delReply = e.target.closest('[data-delete-reply]');
    if (delReply) {
      if (!state.user) {
        toast('Sign in with GitHub to delete your reply.');
        return;
      }
      const replyId = Number(delReply.dataset.deleteReply);
      if (!confirm('Are you sure you want to permanently delete this reply?')) {
        return;
      }
      try {
        await request('delete_reply', {
          method: 'POST',
          body: { id: replyId }
        });
        toast('Reply permanently deleted.');
        await refreshTopic();
        if (state.user?.admin) loadReports();
      } catch (err) {
        toast(err.message);
      }
      return;
    }

    const pinBtn = e.target.closest('[data-pin-topic]');
    if (pinBtn) {
      if (!state.user?.admin) return;
      const topicId = Number(pinBtn.dataset.pinTopic);
      const currentlyPinned = pinBtn.dataset.pinned === 'true';
      try {
        const res = await request('pin_topic', {
          method: 'POST',
          body: { id: topicId, pinned: !currentlyPinned }
        });
        toast(res.is_pinned ? 'Discussion pinned to top.' : 'Discussion unpinned.');
        await loadTopics();
        if (state.activeTopic && state.activeTopic.id == topicId) {
          state.activeTopic.is_pinned = res.is_pinned;
          await refreshTopic();
        }
      } catch (err) {
        toast(err.message);
      }
      return;
    }

    const lockBtn = e.target.closest('[data-lock-topic]');
    if (lockBtn) {
      if (!state.user?.admin) return;
      const topicId = Number(lockBtn.dataset.lockTopic);
      const currentlyLocked = lockBtn.dataset.locked === 'true';
      try {
        const res = await request('lock_topic', {
          method: 'POST',
          body: { id: topicId, locked: !currentlyLocked }
        });
        toast(res.is_locked ? 'Discussion locked (replies disabled).' : 'Discussion unlocked.');
        await loadTopics();
        if (state.activeTopic && state.activeTopic.id == topicId) {
          state.activeTopic.is_locked = res.is_locked;
          await refreshTopic();
        }
      } catch (err) {
        toast(err.message);
      }
      return;
    }

    const solveBtn = e.target.closest('[data-solve-reply]');
    if (solveBtn) {
      const replyId = Number(solveBtn.dataset.solveReply);
      const topicId = Number(solveBtn.dataset.topicId);
      try {
        const res = await request('accept_reply', {
          method: 'POST',
          body: { topic_id: topicId, reply_id: replyId }
        });
        toast(res.accepted_reply_id ? 'Marked as accepted solution.' : 'Solution marker removed.');
        if (state.activeTopic && state.activeTopic.id == topicId) {
          state.activeTopic.accepted_reply_id = res.accepted_reply_id;
          await refreshTopic();
        }
        await loadTopics();
      } catch (err) {
        toast(err.message);
      }
      return;
    }
  });

  // Start discussion button & modal
  const newTopicBtn = $('#new-topic');
  if (newTopicBtn) {
    newTopicBtn.addEventListener('click', () => {
      if (!state.user) {
        const aModal = $('#auth-modal');
        if (aModal && typeof aModal.showModal === 'function') {
          aModal.showModal();
        } else {
          openAuthPopup();
        }
        return;
      }
      const cMsg = $('#compose-message');
      if (cMsg) cMsg.textContent = '';
      const cForm = $('#compose-form');
      if (cForm) cForm.reset();
      const pinWrap = $('#compose-pinned-wrap');
      const pinCheck = $('#topic-pinned');
      if (pinWrap) pinWrap.style.display = state.user?.admin ? 'flex' : 'none';
      if (pinCheck) {
        const catEl = $('#topic-category');
        pinCheck.checked = Boolean(catEl && catEl.value === 'announcements');
      }
      const cDialog = $('#compose-dialog');
      if (cDialog) cDialog.showModal();
    });
  }

  const topicCatSelect = $('#topic-category');
  if (topicCatSelect) {
    topicCatSelect.addEventListener('change', () => {
      const pinCheck = $('#topic-pinned');
      if (pinCheck && state.user?.admin) {
        if (topicCatSelect.value === 'announcements') {
          pinCheck.checked = true;
        }
      }
    });
  }

  const composeForm = $('#compose-form');
  if (composeForm) {
    composeForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const button = e.submitter;
      if (button) button.disabled = true;
      const msgEl = $('#compose-message');
      if (msgEl) msgEl.textContent = 'Publishing…';
      try {
        const titleEl = $('#topic-title');
        const catEl = $('#topic-category');
        const toolEl = $('#topic-tool');
        const bodyEl = $('#topic-body');
        const pinCheck = $('#topic-pinned');
        const data = await request('create_topic', {
          method: 'POST',
          body: {
            title: titleEl ? titleEl.value : '',
            category: catEl ? catEl.value : '',
            tool_slug: toolEl ? toolEl.value : '',
            body: bodyEl ? bodyEl.value : '',
            pinned: Boolean(pinCheck && pinCheck.checked)
          }
        });
        const cDialog = $('#compose-dialog');
        if (cDialog) cDialog.close();
        toast('Discussion published.');
        state.category = '';
        state.search = '';
        const s = $('#search');
        if (s) {
          s.value = '';
          updateClearBtn();
        }
        renderCategories();
        await loadTopics();
        window.location.href = `/community/topic?id=${data.id}`;
      } catch (err) {
        if (msgEl) msgEl.textContent = err.message;
      } finally {
        if (button) button.disabled = false;
      }
    });
  }

  // Admin Channel Management (Create, Edit, Delete)
  function resetChannelForm() {
    const editId = $('#channel-edit-id');
    const nameEl = $('#channel-name');
    const slugEl = $('#channel-slug');
    const descEl = $('#channel-desc');
    const heading = $('#channel-form-heading');
    const submitBtn = $('#channel-submit-btn');
    const cancelBtn = $('#channel-cancel-edit');
    const msgEl = $('#channel-message');
    if (editId) editId.value = '';
    if (nameEl) nameEl.value = '';
    if (slugEl) {
      slugEl.value = '';
      slugEl.disabled = false;
      delete slugEl.dataset.touched;
    }
    if (descEl) descEl.value = '';
    if (heading) heading.textContent = 'Create New Channel';
    if (submitBtn) submitBtn.textContent = 'Create Channel';
    if (cancelBtn) cancelBtn.style.display = 'none';
    if (msgEl) msgEl.textContent = '';
  }

  function renderAdminChannelsList() {
    const listEl = $('#admin-channels-list');
    if (!listEl) return;
    listEl.innerHTML = state.categories
      .map((c) => {
        const isProtected = c.slug === 'announcements';
        return `
          <div class="admin-channel-row">
            <div class="admin-channel-info">
              <strong>${escapeHtml(c.name)} <span class="muted" style="font-weight:400;">(${escapeHtml(c.slug)})</span></strong>
              <small>${escapeHtml(c.description || 'No description')}</small>
            </div>
            <div class="admin-channel-actions">
              <button type="button" class="btn btn-secondary btn-sm" data-admin-edit-channel="${c.id}">Edit</button>
              ${
                isProtected
                  ? ''
                  : `<button type="button" class="btn btn-secondary btn-sm" data-admin-delete-channel="${c.id}" style="color:#ef4444;">Delete</button>`
              }
            </div>
          </div>
        `;
      })
      .join('');
  }

  async function reloadCategoriesState() {
    const res = await request('categories');
    state.categories = res.categories || [];
    renderCategories();
    renderAdminChannelsList();
    renderForumStats();
  }

  document.addEventListener('click', async (e) => {
    if (e.target.closest('#manage-channels-btn')) {
      if (!state.user?.admin) return;
      const dlg = $('#channels-dialog');
      if (!dlg) return;
      resetChannelForm();
      renderAdminChannelsList();
      dlg.showModal();
      return;
    }

    const editChBtn = e.target.closest('[data-admin-edit-channel]');
    if (editChBtn) {
      const id = Number(editChBtn.dataset.adminEditChannel);
      const ch = state.categories.find((c) => Number(c.id) === id);
      if (!ch) return;
      $('#channel-edit-id').value = String(ch.id);
      $('#channel-name').value = ch.name || '';
      const slugEl = $('#channel-slug');
      slugEl.value = ch.slug || '';
      slugEl.disabled = ch.slug === 'announcements';
      slugEl.dataset.touched = '1';
      $('#channel-desc').value = ch.description || '';
      $('#channel-form-heading').textContent = `Edit Channel: ${ch.name}`;
      $('#channel-submit-btn').textContent = 'Save Changes';
      $('#channel-cancel-edit').style.display = 'inline-flex';
      $('#channel-message').textContent = '';
      $('#channel-name').focus();
      return;
    }

    const delChBtn = e.target.closest('[data-admin-delete-channel]');
    if (delChBtn) {
      const id = Number(delChBtn.dataset.adminDeleteChannel);
      const ch = state.categories.find((c) => Number(c.id) === id);
      if (!ch || !confirm(`Delete channel "${ch.name}"? (Only empty channels can be deleted.)`)) return;
      try {
        await request('delete_category', { method: 'POST', body: { id } });
        if (state.category === ch.slug) {
          state.category = '';
          loadTopics();
        }
        await reloadCategoriesState();
        toast('Channel deleted.');
      } catch (err) {
        const msgEl = $('#channel-message');
        if (msgEl) msgEl.textContent = err.message;
        else toast(err.message);
      }
      return;
    }
  });

  const channelNameInput = $('#channel-name');
  const channelSlugInput = $('#channel-slug');
  if (channelSlugInput) {
    channelSlugInput.addEventListener('input', () => {
      channelSlugInput.dataset.touched = '1';
    });
  }
  if (channelNameInput && channelSlugInput) {
    channelNameInput.addEventListener('input', () => {
      if ($('#channel-edit-id')?.value || channelSlugInput.dataset.touched === '1') return;
      channelSlugInput.value = channelNameInput.value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60);
    });
  }

  const cancelChannelEditBtn = $('#channel-cancel-edit');
  if (cancelChannelEditBtn) {
    cancelChannelEditBtn.addEventListener('click', resetChannelForm);
  }

  const channelForm = $('#channel-form');
  if (channelForm) {
    channelForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = $('#channel-edit-id')?.value ? Number($('#channel-edit-id').value) : 0;
      const name = $('#channel-name')?.value.trim() || '';
      const slug = $('#channel-slug')?.value.trim() || '';
      const description = $('#channel-desc')?.value.trim() || '';
      const msgEl = $('#channel-message');
      const submitBtn = $('#channel-submit-btn');
      if (msgEl) msgEl.textContent = '';
      if (submitBtn) submitBtn.disabled = true;

      try {
        if (id) {
          await request('edit_category', { method: 'POST', body: { id, name, slug, description } });
          toast('Channel updated.');
        } else {
          await request('create_category', { method: 'POST', body: { name, slug, description } });
          toast('Channel created.');
        }
        resetChannelForm();
        await reloadCategoriesState();
      } catch (err) {
        if (msgEl) msgEl.textContent = err.message;
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  // Thread page dedicated reply form submission
  const threadReplyForm = $('#thread-reply-form');
  if (threadReplyForm) {
    threadReplyForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = $('#reply-body-input');
      const msg = $('#reply-error-msg');
      const btn = $('#submit-reply-btn');
      if (!input || !state.activeTopic) return;
      const body = input.value.trim();
      if (body.length < 2) {
        if (msg) msg.textContent = 'Reply must be at least 2 characters.';
        return;
      }
      if (btn) btn.disabled = true;
      if (msg) msg.textContent = 'Publishing reply…';
      try {
        await request('reply', {
          method: 'POST',
          body: {
            topic_id: Number(state.activeTopic.id),
            body
          }
        });
        toast('Reply published!');
        input.value = '';
        if (msg) msg.textContent = '';
        await loadTopicThread(state.activeTopic.id);
      } catch (err) {
        if (msg) msg.textContent = err.message;
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  }

  // Topic In-Place Editor Functions & Listeners
  function openTopicEditor() {
    const viewMode = $('#op-view-mode');
    const editForm = $('#op-edit-form');
    if (!viewMode || !editForm || !state.activeTopic) return;

    const titleInput = $('#op-edit-title');
    const catSelect = $('#op-edit-category');
    const toolSelect = $('#op-edit-tool');
    const bodyInput = $('#op-edit-body');
    const errEl = $('#op-edit-error');

    if (titleInput) titleInput.value = state.activeTopic.title || '';
    if (bodyInput) bodyInput.value = state.activeTopic.body || '';
    if (errEl) errEl.textContent = '';

    if (catSelect && state.categories) {
      const currentSlug = state.activeTopic.category_slug;
      catSelect.innerHTML = state.categories
        .filter((c) => c.slug !== 'announcements' || Boolean(state.user?.admin))
        .map((c) => `<option value="${escapeHtml(c.slug)}" ${c.slug === currentSlug ? 'selected' : ''}>${escapeHtml(c.name)}</option>`)
        .join('');
    }
    if (toolSelect) {
      populateToolSelects();
      toolSelect.value = state.activeTopic.tool_slug || '';
    }

    viewMode.style.display = 'none';
    editForm.style.display = 'block';
    if (window.location.hash !== '#edit') {
      try {
        window.history.replaceState(null, '', window.location.pathname + window.location.search + '#edit');
      } catch (e) {}
    }
    if (titleInput) {
      titleInput.focus();
    }
  }

  function closeTopicEditor() {
    const viewMode = $('#op-view-mode');
    const editForm = $('#op-edit-form');
    if (viewMode) viewMode.style.display = 'block';
    if (editForm) editForm.style.display = 'none';
    const errEl = $('#op-edit-error');
    if (errEl) errEl.textContent = '';
    if (window.location.hash === '#edit') {
      try {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch (e) {}
    }
  }

  const opEditForm = $('#op-edit-form');
  if (opEditForm) {
    opEditForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!state.activeTopic) return;

      const titleInput = $('#op-edit-title');
      const catSelect = $('#op-edit-category');
      const toolSelect = $('#op-edit-tool');
      const bodyInput = $('#op-edit-body');
      const errEl = $('#op-edit-error');
      const saveBtn = $('#op-edit-save-btn');

      const title = titleInput ? titleInput.value.trim() : '';
      const category = catSelect ? catSelect.value : '';
      const tool_slug = toolSelect ? toolSelect.value : '';
      const body = bodyInput ? bodyInput.value.trim() : '';

      if (errEl) errEl.textContent = '';

      if (title.length < 5 || title.length > 180) {
        if (errEl) errEl.textContent = 'Title must be between 5 and 180 characters.';
        return;
      }
      if (body.length < 10 || body.length > 20000) {
        if (errEl) errEl.textContent = 'Discussion body must be between 10 and 20,000 characters.';
        return;
      }

      if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.innerHTML = `
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="spin">
            <line x1="12" y1="2" x2="12" y2="6"></line><line x1="12" y1="18" x2="12" y2="22"></line><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line><line x1="2" y1="12" x2="6" y2="12"></line><line x1="18" y1="12" x2="22" y2="12"></line><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line>
          </svg>
          <span>Saving…</span>
        `;
      }

      try {
        const res = await request('edit_topic', {
          method: 'POST',
          body: {
            id: Number(state.activeTopic.id),
            title,
            category,
            tool_slug,
            body
          }
        });

        // Update local state
        state.activeTopic.title = res.title || title;
        state.activeTopic.body = res.body || body;
        if (res.category_slug) state.activeTopic.category_slug = res.category_slug;
        if (res.category_name) state.activeTopic.category_name = res.category_name;
        state.activeTopic.tool_slug = res.tool_slug !== undefined ? res.tool_slug : (tool_slug || null);
        state.activeTopic.updated_at = res.updated_at || new Date().toISOString();

        // Update DOM elements on page
        const threadTitle = $('#thread-title');
        if (threadTitle) threadTitle.textContent = state.activeTopic.title;
        const crumbTitle = $('#crumb-title');
        if (crumbTitle) crumbTitle.textContent = shortText(state.activeTopic.title, 40);
        document.title = `${state.activeTopic.title} - StaticStack Community`;

        const opBody = $('#op-body');
        if (opBody) opBody.innerHTML = renderMarkdown(state.activeTopic.body);

        const catLinkHtml = `<a href="/community/?channel=${escapeHtml(state.activeTopic.category_slug)}" class="topic-category-link">${escapeHtml(state.activeTopic.category_name)}</a>`;
        const opCategoryPill = $('#op-category-pill');
        if (opCategoryPill) opCategoryPill.innerHTML = catLinkHtml;
        const sbChannel = $('#sb-channel');
        if (sbChannel) sbChannel.innerHTML = catLinkHtml;
        const crumbCat = $('#crumb-category');
        if (crumbCat) {
          crumbCat.innerHTML = `<a href="/community/?channel=${escapeHtml(state.activeTopic.category_slug)}" style="color:inherit;text-decoration:none;">${escapeHtml(state.activeTopic.category_name)}</a>`;
        }

        const editedLabel = $('#op-edited-label');
        if (editedLabel) {
          editedLabel.style.display = 'inline';
          editedLabel.title = `Last edited ${formatDateTime(state.activeTopic.updated_at)}`;
        }

        closeTopicEditor();
        toast('Discussion updated successfully!');
      } catch (err) {
        if (errEl) errEl.textContent = err.message || 'Failed to update discussion.';
      } finally {
        if (saveBtn) {
          saveBtn.disabled = false;
          saveBtn.innerHTML = `
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            <span>Save Changes</span>
          `;
        }
      }
    });
  }

  const opEditCancelBtn = $('#op-edit-cancel-btn');
  if (opEditCancelBtn) {
    opEditCancelBtn.addEventListener('click', () => {
      closeTopicEditor();
    });
  }

  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#edit' && state.activeTopic && canEditTopic(state.activeTopic)) {
      openTopicEditor();
    }
  });

  // Thread page share button
  const shareThreadBtn = $('#share-thread-btn');
  if (shareThreadBtn) {
    shareThreadBtn.addEventListener('click', async () => {
      const url = window.location.href;
      if (navigator.share) {
        try {
          await navigator.share({
            title: state.activeTopic ? state.activeTopic.title : document.title,
            url: url
          });
          return;
        } catch {}
      }
      try {
        await navigator.clipboard.writeText(url);
        const textSpan = $('#share-btn-text');
        if (textSpan) {
          const original = textSpan.textContent;
          textSpan.textContent = 'Copied Link!';
          setTimeout(() => { textSpan.textContent = original; }, 2500);
        }
        toast('Link copied to clipboard!');
      } catch {
        toast('Could not copy link.');
      }
    });
  }

  // Report submission
  const reportForm = $('#report-form');
  if (reportForm) {
    reportForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const button = e.submitter;
      if (button) button.disabled = true;
      const msgEl = $('#report-message');
      if (msgEl) msgEl.textContent = 'Sending…';
      try {
        const rReasonEl = $('#report-reason');
        await request('report', {
          method: 'POST',
          body: {
            ...state.reportTarget,
            reason: rReasonEl ? rReasonEl.value : ''
          }
        });
        const rDialog = $('#report-dialog');
        if (rDialog) rDialog.close();
        toast('Report sent to the moderators.');
        if (state.user?.admin) loadReports();
      } catch (err) {
        if (msgEl) msgEl.textContent = err.message;
      } finally {
        if (button) button.disabled = false;
      }
    });
  }

  // Search input and debounce
  let searchTimer;
  const searchEl = $('#search');
  const searchFormEl = $('#forum-search-form');
  const searchClearBtn = $('#search-clear');

  function updateClearBtn() {
    if (searchClearBtn) {
      searchClearBtn.style.display = searchEl && searchEl.value ? 'inline-flex' : 'none';
    }
  }

  if (searchFormEl) {
    searchFormEl.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!searchEl) return;
      clearTimeout(searchTimer);
      state.search = searchEl.value.trim();
      if (state.search) {
        state.forumView = 'topics';
        updateForumViewChrome();
        loadTopics();
      } else if (!state.category && !state.tool) {
        state.forumView = 'channels';
        updateForumViewChrome();
      } else {
        loadTopics();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && searchEl && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const tag = (document.activeElement?.tagName || '').toLowerCase();
      if (tag !== 'input' && tag !== 'textarea' && tag !== 'select' && !document.activeElement?.isContentEditable) {
        e.preventDefault();
        searchEl.focus();
      }
    }
  });

  if (searchEl) {
    searchEl.addEventListener('input', () => {
      updateClearBtn();
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        state.search = searchEl.value.trim();
        if (state.search) {
          state.forumView = 'topics';
          updateForumViewChrome();
          loadTopics();
        } else if (!state.category && !state.tool) {
          state.forumView = 'channels';
          updateForumViewChrome();
        } else {
          loadTopics();
        }
      }, 250);
    });

    searchEl.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        searchEl.value = '';
        updateClearBtn();
        state.search = '';
        if (!state.category && !state.tool) {
          state.forumView = 'channels';
          updateForumViewChrome();
        } else {
          loadTopics();
        }
      }
    });
  }

  if (searchClearBtn) {
    searchClearBtn.addEventListener('click', () => {
      if (searchEl) {
        searchEl.value = '';
        searchEl.focus();
      }
      updateClearBtn();
      state.search = '';
      if (!state.category && !state.tool) {
        state.forumView = 'channels';
        updateForumViewChrome();
      } else {
        loadTopics();
      }
    });
  }

  // Forums / Latest tabs, Back to Channels, and Channel row clicks
  document.addEventListener('click', (e) => {
    const tabBtn = e.target.closest('.forum-tab-btn[data-forum-tab]');
    if (tabBtn) {
      const tab = tabBtn.getAttribute('data-forum-tab');
      if (tab === 'channels') {
        state.tool = '';
        state.search = '';
        if (searchEl) searchEl.value = '';
        updateClearBtn();
        openChannelView('', true);
      } else if (tab === 'latest') {
        state.category = '';
        state.tool = '';
        state.forumView = 'topics';
        if (window.history && typeof window.history.replaceState === 'function') {
          window.history.replaceState(null, '', '/community/');
        }
        renderCategories();
        updateForumViewChrome();
        loadTopics();
      }
      return;
    }

    if (e.target.closest('#back-to-channels-btn')) {
      openChannelView('', true);
      return;
    }

    const chTarget = e.target.closest('[data-channel-slug]');
    if (chTarget && !e.target.closest('.channel-dir-latest-title')) {
      e.preventDefault();
      openChannelView(chTarget.getAttribute('data-channel-slug') || '', true);
    }
  });

  // Admin refresh
  const refreshBtn = $('#refresh-reports');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => loadReports());
  }

  // Centered OAuth Popup modal window
  function openAuthPopup(url = '/community/oauth?action=login') {
    const width = 600;
    const height = 720;

    // Dual-screen / multi-monitor aware centering
    const dualScreenLeft = window.screenLeft !== undefined ? window.screenLeft : window.screenX;
    const dualScreenTop = window.screenTop !== undefined ? window.screenTop : window.screenY;

    const w = window.innerWidth || document.documentElement.clientWidth || screen.width;
    const h = window.innerHeight || document.documentElement.clientHeight || screen.height;

    const left = Math.max(0, Math.round(dualScreenLeft + (w - width) / 2));
    const top = Math.max(0, Math.round(dualScreenTop + (h - height) / 2));

    const popup = window.open(
      url,
      'staticstack_oauth_popup',
      `scrollbars=yes,width=${width},height=${height},top=${top},left=${left},menubar=no,toolbar=no,location=no,status=no,resizable=yes`
    );

    if (!popup || popup.closed || typeof popup.closed === 'undefined') {
      // Browser popup blocker engaged, fallback to standard navigation
      window.location.href = url;
      return null;
    }

    if (popup.focus) {
      popup.focus();
    }

    // Polling fallback to check if popup closed or completed
    let pollCount = 0;
    const pollTimer = setInterval(async () => {
      pollCount++;
      if (pollCount > 300) {
        clearInterval(pollTimer);
        return;
      }
      if (popup.closed) {
        clearInterval(pollTimer);
        // Check if user session updated
        try {
          const data = await request('bootstrap');
          if (data.user && (!state.user || state.user.login !== data.user.login)) {
            handleAuthSuccess(data);
          }
        } catch {}
      }
    }, 1000);

    return popup;
  }

  async function handleAuthSuccess(bootstrapData) {
    try {
      const data = bootstrapData || await request('bootstrap');
      state.user = data.user;
      state.categories = data.categories || state.categories;
      accountView();
      const aModal = $('#auth-modal');
      if (aModal && aModal.open) aModal.close();

      renderCategories();
      const isThreadPage = Boolean($('#thread-main'));
      if (isThreadPage) {
        updateReplyComposerState();
        if (state.activeTopic) {
          await loadTopicThread(state.activeTopic.id);
        }
      } else {
        await loadTopics();
      }
      if (data.user) {
        toast(`Signed in as ${data.user.name || data.user.login}`);
      }
    } catch (e) {
      console.error('Failed to sync authentication state:', e);
    }
  }

  // Cross-window postMessage listener from popup
  window.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'staticstack-oauth-success') {
      handleAuthSuccess();
    }
  });

  // Global click interception for GitHub sign-in links
  document.addEventListener('click', (e) => {
    // If clicking inside the auth modal login button, trigger the popup and close the modal
    const modalLoginBtn = e.target.closest('#auth-modal-login-btn');
    if (modalLoginBtn) {
      e.preventDefault();
      const aModal = $('#auth-modal');
      if (aModal) aModal.close();
      openAuthPopup(modalLoginBtn.href);
      return;
    }

    const authLink = e.target.closest('a[href*="/community/oauth?action=login"]');
    if (authLink) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      const aModal = $('#auth-modal');
      if (aModal && typeof aModal.showModal === 'function') {
        aModal.showModal();
      } else {
        openAuthPopup(authLink.href);
      }
    }
  });

  function renderForumStats() {
    if (!state.stats) return;
    const s = state.stats;
    const channelsEl = $('#stat-channels-count');
    if (channelsEl && s.channels !== undefined) channelsEl.textContent = s.channels;
    const topicsEl = $('#stat-topics-count');
    if (topicsEl && s.topics !== undefined) topicsEl.textContent = s.topics;
    const repliesEl = $('#stat-replies-count');
    if (repliesEl && s.replies !== undefined) repliesEl.textContent = s.replies;
    const votesEl = $('#stat-votes-count');
    if (votesEl && s.votes !== undefined) votesEl.textContent = s.votes;
    const membersEl = $('#stat-members-count');
    if (membersEl && s.members !== undefined) membersEl.textContent = s.members;

    const newestEl = $('#stat-newest-member');
    if (newestEl && s.newest_member_name) {
      newestEl.innerHTML = `<span style="color:var(--text-main);font-weight:600;">${escapeHtml(s.newest_member_name)}</span>${
        s.newest_member_login ? ` <span class="muted" style="font-size:12px;">(@${escapeHtml(s.newest_member_login)})</span>` : ''
      }`;
    }

    const latestEl = $('#stat-latest-post');
    if (latestEl && s.latest_topic_title) {
      latestEl.textContent = s.latest_topic_title;
      latestEl.href = `/community/topic?id=${s.latest_topic_id}`;
      latestEl.title = s.latest_topic_title;
    }
  }

  // Render Top Viewed Tools in community sidebar
  function renderTopTools(topTools) {
    const container = document.getElementById('top-tools-list');
    if (!container || !Array.isArray(topTools) || topTools.length === 0) return;

    const html = topTools.slice(0, 4).map(tool => {
      const iconSvg = tool.iconSvg || `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`;
      const viewCount = Number(tool.views || 0);
      const viewLabel = viewCount === 1 ? '1 view' : `${viewCount.toLocaleString()} views`;

      return `
        <a href="${escapeHtml(tool.url)}" class="sidebar-tool-card" title="${escapeHtml(tool.name)}">
          <span class="sidebar-tool-icon">${iconSvg}</span>
          <div class="sidebar-tool-info">
            <div class="sidebar-tool-name">
              <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:140px;">${escapeHtml(tool.name)}</span>
              <span class="badge" style="font-size:0.65rem; padding:0.12rem 0.45rem; background:var(--accent-light); color:var(--accent); border:1px solid rgba(37,99,235,0.18); display:inline-flex; align-items:center; gap:0.25rem; font-variant-numeric:tabular-nums; font-weight:600; white-space:nowrap;">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                <span>${viewLabel}</span>
              </span>
            </div>
            <div class="sidebar-tool-desc">${escapeHtml(tool.desc || tool.description || '')}</div>
          </div>
        </a>
      `;
    }).join('');

    container.innerHTML = html;
  }

  // Application bootstrap
  async function init() {
    try {
      const data = await request('bootstrap');
      state.user = data.user;
      state.categories = data.categories || [];
      state.stats = data.stats || null;
      renderCategories();
      accountView();
      renderForumStats();
      if (data.top_tools) {
        renderTopTools(data.top_tools);
      }

      await loadToolsCatalog();

      const isThreadPage = Boolean($('#thread-main'));
      if (isThreadPage) {
        const urlParams = new URLSearchParams(window.location.search);
        let threadId = urlParams.get('id');
        if (!threadId && window.location.pathname.startsWith('/community/topic/')) {
          const parts = window.location.pathname.split('/community/topic/')[1].split('/');
          threadId = parts[0];
        }
        if (threadId) {
          await loadTopicThread(threadId);
        } else {
          const loadingEl = $('#thread-loading');
          const errorEl = $('#thread-error');
          if (loadingEl) loadingEl.style.display = 'none';
          if (errorEl) errorEl.style.display = 'block';
        }
      } else {
        const urlParams = new URLSearchParams(window.location.search);
        const channelParam = urlParams.get('channel') || urlParams.get('category');
        const toolParam = urlParams.get('tool');
        const composeParam = urlParams.get('compose');
        const hashParam = window.location.hash ? window.location.hash.replace(/^#/, '') : '';
        const initialCategory = channelParam || hashParam;
        if (initialCategory && state.categories.some((c) => c.slug === initialCategory)) {
          state.category = initialCategory;
          state.forumView = 'topics';
          renderCategories();
        } else {
          state.forumView = toolParam ? 'topics' : 'channels';
        }
        if (toolParam) {
          state.tool = String(toolParam).trim().toLowerCase().replace(/[^a-z0-9-_]/g, '');
          populateToolSelects();
        }
        updateForumViewChrome();
        if (state.forumView === 'topics') {
          await loadTopics();
        }
        if (composeParam === '1' && state.user) {
          const cDialog = $('#compose-dialog');
          if (cDialog && typeof cDialog.showModal === 'function') {
            const catSelect = $('#topic-category');
            if (catSelect && state.category && Array.from(catSelect.options).some((o) => o.value === state.category && !o.disabled)) {
              catSelect.value = state.category;
            }
            const titleEl = $('#topic-title');
            if (titleEl && !titleEl.value && state.tool && state.toolsMap[state.tool]) {
              titleEl.value = state.toolsMap[state.tool].name;
            }
            populateToolSelects();
            cDialog.showModal();
          }
        }
        if (state.user?.admin) loadReports();
      }
    } catch (e) {
      const errHtml = `<div class="empty-state">Could not connect to the forum API. Check the Wasmer deployment and database setup.<br><small>${escapeHtml(e.message)}</small></div>`;
      const dirEl = $('#channels-directory');
      if (dirEl) dirEl.innerHTML = errHtml;
      const list = $('#topic-list');
      if (list) list.innerHTML = errHtml;
      const catsEl = $('#categories');
      if (catsEl && catsEl.textContent.includes('Loading')) {
        catsEl.innerHTML = '<li class="muted" style="padding:0.5rem;">Could not load channels.</li>';
      }
      const loadingEl = $('#thread-loading');
      const errorEl = $('#thread-error');
      if (loadingEl) loadingEl.style.display = 'none';
      if (errorEl) errorEl.style.display = 'block';
    }
  }

  // Enhance Markdown Composers with Formatting Toolbar, Write / Preview Tabs & Shortcuts
  function wrapTextareaSelection(textarea, prefix, suffix, placeholder) {
    const start = textarea.selectionStart ?? textarea.value.length;
    const end = textarea.selectionEnd ?? textarea.value.length;
    const selected = textarea.value.slice(start, end);
    const content = selected || placeholder || '';
    const replacement = prefix + content + suffix;
    textarea.focus();
    textarea.setRangeText(replacement, start, end, selected ? 'select' : 'end');
    if (!selected && placeholder) {
      textarea.setSelectionRange(start + prefix.length, start + prefix.length + placeholder.length);
    }
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function applyLinePrefix(textarea, prefix, placeholder) {
    const start = textarea.selectionStart ?? textarea.value.length;
    const end = textarea.selectionEnd ?? textarea.value.length;
    const selected = textarea.value.slice(start, end);
    const text = selected || placeholder || 'List item';
    const prefixed = text
      .split('\n')
      .map((line) => (line.startsWith(prefix) ? line : prefix + line))
      .join('\n');
    const needsLeadingNewline = start > 0 && textarea.value[start - 1] !== '\n' ? '\n' : '';
    textarea.focus();
    textarea.setRangeText(needsLeadingNewline + prefixed, start, end, 'select');
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function setupMarkdownPreviewTabs(textareaId) {
    const textarea = $('#' + textareaId);
    if (!textarea || textarea.dataset.mdTabsReady === '1') return;
    textarea.dataset.mdTabsReady = '1';

    const bar = document.createElement('div');
    bar.className = 'md-editor-tabs';
    const eyeIconSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
    const pencilIconSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`;
    bar.innerHTML = `
      <div class="md-toolbar" role="toolbar" aria-label="Formatting tools">
        <button type="button" class="md-tool-btn" data-md-action="bold" title="Bold (Ctrl+B)" aria-label="Bold"><strong>B</strong></button>
        <button type="button" class="md-tool-btn" data-md-action="italic" title="Italic (Ctrl+I)" aria-label="Italic"><em>I</em></button>
        <button type="button" class="md-tool-btn" data-md-action="underline" title="Underline (Ctrl+U)" aria-label="Underline"><u>U</u></button>
        <span class="md-tool-sep" aria-hidden="true"></span>
        <button type="button" class="md-tool-btn" data-md-action="align-left" title="Align Left" aria-label="Align Left">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="15" y2="12"/><line x1="3" y1="18" x2="18" y2="18"/></svg>
        </button>
        <button type="button" class="md-tool-btn" data-md-action="align-center" title="Align Center" aria-label="Align Center">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="6" y1="12" x2="18" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>
        </button>
        <button type="button" class="md-tool-btn" data-md-action="align-right" title="Align Right" aria-label="Align Right">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="9" y1="12" x2="21" y2="12"/><line x1="6" y1="18" x2="21" y2="18"/></svg>
        </button>
        <span class="md-tool-sep" aria-hidden="true"></span>
        <button type="button" class="md-tool-btn" data-md-action="link" title="Link (Ctrl+K)" aria-label="Insert Link">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
        </button>
        <button type="button" class="md-tool-btn" data-md-action="code" title="Inline Code" aria-label="Inline Code">&lt;/&gt;</button>
        <button type="button" class="md-tool-btn" data-md-action="codeblock" title="Code Block" aria-label="Code Block">{ }</button>
        <button type="button" class="md-tool-btn" data-md-action="list" title="Bullet List" aria-label="Bullet List">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>
        </button>
      </div>
      <button type="button" class="md-mode-flip-btn" data-md-mode-toggle="1" title="Preview message" aria-label="Preview message" aria-pressed="false">${eyeIconSvg}</button>
    `;

    const previewBox = document.createElement('div');
    previewBox.className = 'md-preview-box thread-body';
    previewBox.style.display = 'none';

    const hintFooter = document.createElement('div');
    hintFooter.className = 'md-editor-footer-hint';
    hintFooter.textContent = 'Ctrl+Enter to submit';

    textarea.parentNode.insertBefore(bar, textarea);
    textarea.parentNode.insertBefore(previewBox, textarea.nextSibling);
    textarea.parentNode.insertBefore(hintFooter, previewBox.nextSibling);

    const modeToggleBtn = bar.querySelector('[data-md-mode-toggle]');
    const toolBtns = bar.querySelectorAll('.md-tool-btn');
    let currentMode = 'write';

    const runAction = (action) => {
      switch (action) {
        case 'bold': wrapTextareaSelection(textarea, '**', '**', 'bold text'); break;
        case 'italic': wrapTextareaSelection(textarea, '*', '*', 'italic text'); break;
        case 'underline': wrapTextareaSelection(textarea, '++', '++', 'underlined text'); break;
        case 'align-left': wrapTextareaSelection(textarea, '[left]\n', '\n[/left]', 'Left aligned text'); break;
        case 'align-center': wrapTextareaSelection(textarea, '[center]\n', '\n[/center]', 'Centered text'); break;
        case 'align-right': wrapTextareaSelection(textarea, '[right]\n', '\n[/right]', 'Right aligned text'); break;
        case 'link': wrapTextareaSelection(textarea, '[', '](https://)', 'link text'); break;
        case 'code': wrapTextareaSelection(textarea, '`', '`', 'code'); break;
        case 'codeblock': wrapTextareaSelection(textarea, '```\n', '\n```', 'code here'); break;
        case 'list': applyLinePrefix(textarea, '- ', 'List item'); break;
      }
    };

    toolBtns.forEach((btn) => {
      btn.addEventListener('click', () => runAction(btn.dataset.mdAction));
    });

    const setMode = (mode) => {
      currentMode = mode === 'preview' ? 'preview' : 'write';
      const isPreview = currentMode === 'preview';
      if (modeToggleBtn) {
        modeToggleBtn.classList.toggle('is-active', isPreview);
        modeToggleBtn.setAttribute('aria-pressed', isPreview ? 'true' : 'false');
        modeToggleBtn.setAttribute('title', isPreview ? 'Back to edit' : 'Preview message');
        modeToggleBtn.setAttribute('aria-label', isPreview ? 'Back to edit' : 'Preview message');
        modeToggleBtn.innerHTML = isPreview ? pencilIconSvg : eyeIconSvg;
      }
      toolBtns.forEach((b) => { b.disabled = isPreview; });
      if (isPreview) {
        const val = textarea.value.trim();
        previewBox.innerHTML = val
          ? renderMarkdown(val)
          : '<p class="muted" style="margin:0;">Nothing to preview yet…</p>';
        textarea.style.display = 'none';
        previewBox.style.display = 'block';
      } else {
        previewBox.style.display = 'none';
        textarea.style.display = '';
        textarea.focus();
      }
    };

    if (modeToggleBtn) {
      modeToggleBtn.addEventListener('click', () => {
        setMode(currentMode === 'write' ? 'preview' : 'write');
      });
    }

    textarea.addEventListener('keydown', (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const key = e.key.toLowerCase();
      if (key === 'enter') {
        const form = textarea.closest('form');
        if (form) {
          e.preventDefault();
          form.requestSubmit();
        }
      } else if (key === 'b') {
        e.preventDefault();
        runAction('bold');
      } else if (key === 'i') {
        e.preventDefault();
        runAction('italic');
      } else if (key === 'u') {
        e.preventDefault();
        runAction('underline');
      } else if (key === 'k') {
        e.preventDefault();
        runAction('link');
      }
    });

    const form = textarea.closest('form');
    if (form) {
      form.addEventListener('reset', () => setMode('write'));
      form.addEventListener('submit', () => {
        if (previewBox.style.display !== 'none') setMode('write');
      });
    }
  }

  function setupReplyCommentComposer() {
    const form = $('#thread-reply-form');
    const textarea = $('#reply-body-input');
    const previewBox = $('#reply-preview-box');
    if (!form || !textarea || !previewBox || textarea.dataset.replyComposerReady === '1') return;
    textarea.dataset.replyComposerReady = '1';

    const writeBtn = form.querySelector('[data-reply-mode="write"]');
    const previewBtn = form.querySelector('[data-reply-mode="preview"]');
    const toolBtns = form.querySelectorAll('[data-reply-action]');
    const emojiToggle = $('#reply-emoji-toggle');
    const emojiPopover = $('#reply-emoji-popover');

    const setMode = (mode) => {
      const isPreview = mode === 'preview';
      if (writeBtn) {
        writeBtn.classList.toggle('is-active', !isPreview);
        writeBtn.setAttribute('aria-selected', isPreview ? 'false' : 'true');
      }
      if (previewBtn) {
        previewBtn.classList.toggle('is-active', isPreview);
        previewBtn.setAttribute('aria-selected', isPreview ? 'true' : 'false');
      }
      toolBtns.forEach((b) => { b.disabled = isPreview; });
      if (emojiToggle) emojiToggle.disabled = isPreview;
      if (emojiPopover) emojiPopover.style.display = 'none';

      if (isPreview) {
        const val = textarea.value.trim();
        previewBox.innerHTML = val
          ? renderMarkdown(val)
          : '<p class="muted" style="margin:0;">Nothing to preview yet…</p>';
        previewBox.style.display = 'block';
        textarea.style.display = 'none';
      } else {
        previewBox.style.display = 'none';
        textarea.style.display = '';
        textarea.focus();
      }
    };

    if (writeBtn) writeBtn.addEventListener('click', () => setMode('write'));
    if (previewBtn) previewBtn.addEventListener('click', () => setMode('preview'));

    toolBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        switch (btn.dataset.replyAction) {
          case 'bold': wrapTextareaSelection(textarea, '**', '**', 'bold text'); break;
          case 'italic': wrapTextareaSelection(textarea, '*', '*', 'italic text'); break;
          case 'underline': wrapTextareaSelection(textarea, '++', '++', 'underlined text'); break;
          case 'strike': wrapTextareaSelection(textarea, '~~', '~~', 'strikethrough'); break;
          case 'quote': applyLinePrefix(textarea, '> ', 'Quoted text'); break;
          case 'link': wrapTextareaSelection(textarea, '[', '](https://)', 'link text'); break;
          case 'image': wrapTextareaSelection(textarea, '![', '](https://)', 'image alt'); break;
        }
      });
    });

    if (emojiToggle && emojiPopover) {
      emojiToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = emojiPopover.style.display !== 'none';
        emojiPopover.style.display = open ? 'none' : 'grid';
        emojiToggle.setAttribute('aria-expanded', open ? 'false' : 'true');
      });
      emojiPopover.querySelectorAll('[data-emoji]').forEach((eb) => {
        eb.addEventListener('click', () => {
          const emoji = eb.dataset.emoji || '';
          const start = textarea.selectionStart || 0;
          const end = textarea.selectionEnd || 0;
          textarea.value = textarea.value.slice(0, start) + emoji + textarea.value.slice(end);
          textarea.focus();
          textarea.setSelectionRange(start + emoji.length, start + emoji.length);
          emojiPopover.style.display = 'none';
          emojiToggle.setAttribute('aria-expanded', 'false');
        });
      });
      document.addEventListener('click', (e) => {
        if (!emojiPopover.contains(e.target) && e.target !== emojiToggle) {
          emojiPopover.style.display = 'none';
          emojiToggle.setAttribute('aria-expanded', 'false');
        }
      });
    }

    textarea.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        form.requestSubmit();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        wrapTextareaSelection(textarea, '**', '**', 'bold text');
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'i') {
        e.preventDefault();
        wrapTextareaSelection(textarea, '*', '*', 'italic text');
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'u') {
        e.preventDefault();
        wrapTextareaSelection(textarea, '++', '++', 'underlined text');
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        wrapTextareaSelection(textarea, '[', '](https://)', 'link text');
      }
    });

    form.addEventListener('submit', () => {
      setMode('write');
    });
  }

  setupReplyCommentComposer();
  ['topic-body', 'op-edit-body'].forEach(setupMarkdownPreviewTabs);

  // Shared Page Chrome Helpers (Year, Footer Site Views, Back to Top, Mobile Navigation)
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const footerStatEl = $('#footer-stat-count');
  if (footerStatEl) {
    const updateFooterViews = (val) => {
      if (typeof val === 'number' && !isNaN(val) && val > 0) {
        footerStatEl.textContent = val.toLocaleString();
      }
    };
    try {
      const cached = sessionStorage.getItem('staticstack_total_views');
      if (cached) updateFooterViews(Number(cached));
    } catch {}
    fetch('/community/api?action=tool-views')
      .then((r) => r.json())
      .then((d) => {
        if (d && d.views) {
          const sum = Object.values(d.views).reduce((a, b) => a + (Number(b) || 0), 0);
          if (sum > 0) {
            updateFooterViews(sum);
            try { sessionStorage.setItem('staticstack_total_views', String(sum)); } catch {}
          }
        }
      })
      .catch(() => {
        fetch('/asset/json/tool-views-cache.json')
          .then((r) => r.json())
          .then((d) => {
            if (d) {
              const sum = Object.values(d).reduce((a, b) => a + (Number(b) || 0), 0);
              if (sum > 0) updateFooterViews(sum);
            }
          })
          .catch(() => {});
      });
  }

  const backToTopBtn = $('#back-to-top');
  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  window.scrollToTop = scrollToTop;
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', scrollToTop);
    window.addEventListener('scroll', () => {
      if (window.scrollY > 350) {
        backToTopBtn.classList.add('visible');
      } else {
        backToTopBtn.classList.remove('visible');
      }
    }, { passive: true });
  }

  const mobileMenuBtn = $('#mobile-menu-btn');
  const mobileNavModal = $('#mobile-nav-modal');
  function openMobileNav() {
    if (!mobileNavModal) return;
    mobileNavModal.classList.add('is-open');
    document.body.classList.add('mobile-nav-open');
    if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'true');
  }
  function closeMobileNav() {
    if (!mobileNavModal) return;
    mobileNavModal.classList.remove('is-open');
    document.body.classList.remove('mobile-nav-open');
    if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'false');
  }
  window.openMobileNav = openMobileNav;
  window.closeMobileNav = closeMobileNav;
  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', openMobileNav);
  }

  window.addEventListener('popstate', () => {
    if (Boolean($('#thread-main'))) return;
    const urlParams = new URLSearchParams(window.location.search);
    const channelParam = urlParams.get('channel') || urlParams.get('category');
    const hashParam = window.location.hash ? window.location.hash.replace(/^#/, '') : '';
    state.category = channelParam || hashParam || '';
    renderCategories();
    loadTopics();
  });

  init();
})();

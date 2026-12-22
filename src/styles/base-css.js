// ==========================================================================
// Base CSS using Native System Font Stack (NO Google Fonts)
// ==========================================================================
const BASE_CSS = `
  :root {
    /* Native System Font Stacks */
    --font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    --font-mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;

    /* Light Theme Palette (DEFAULT) */
    --bg-body: #f8fafc;
    --bg-surface: #ffffff;
    --bg-surface-elevated: #ffffff;
    --bg-muted: #f1f5f9;
    --bg-glass: rgba(255, 255, 255, 0.88);
    --border-color: #e2e8f0;
    --border-hover: #cbd5e1;
    --border-focus: #2563eb;
    --text-main: #0f172a;
    --text-muted: #475569;
    --text-subtle: #64748b;

    --accent: #2563eb;
    --accent-hover: #1d4ed8;
    --accent-light: #eff6ff;
    --accent-border: #bfdbfe;
    --accent-gradient: linear-gradient(135deg, #2563eb 0%, #06b6d4 100%);

    /* Badges */
    --badge-open-source-bg: #dcfce7;
    --badge-open-source-text: #166534;
    --badge-free-bg: #dcfce7;
    --badge-free-text: #15803d;
    --badge-freemium-bg: #dbeafe;
    --badge-freemium-text: #1e40af;
    --badge-paid-bg: #fef3c7;
    --badge-paid-text: #92400e;
    --badge-beta-bg: #fef3c7;
    --badge-beta-text: #b45309;

    /* Shadows */
    --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
    --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.07), 0 2px 4px -2px rgba(0, 0, 0, 0.05);
    --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -4px rgba(0, 0, 0, 0.04);
    --shadow-card: 0 1px 3px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04);
    --shadow-card-hover: 0 12px 24px -6px rgba(15, 23, 42, 0.12), 0 4px 8px -2px rgba(15, 23, 42, 0.06);

    --radius-sm: 6px;
    --radius-md: 10px;
    --radius-lg: 16px;
    --radius-full: 9999px;
    --container-max: 1440px;
  }

  [data-theme="dark"] {
    --bg-body: #090d16;
    --bg-surface: #111827;
    --bg-surface-elevated: #1a2234;
    --bg-muted: #1e293b;
    --bg-glass: rgba(17, 24, 39, 0.88);
    --border-color: #1f293d;
    --border-hover: #334155;
    --border-focus: #60a5fa;
    --text-main: #f9fafb;
    --text-muted: #94a3b8;
    --text-subtle: #64748b;

    --accent: #3b82f6;
    --accent-hover: #60a5fa;
    --accent-light: rgba(59, 130, 246, 0.12);
    --accent-border: rgba(59, 130, 246, 0.3);

    --badge-open-source-bg: rgba(34, 197, 94, 0.15);
    --badge-open-source-text: #4ade80;
    --badge-free-bg: rgba(34, 197, 94, 0.15);
    --badge-free-text: #4ade80;
    --badge-freemium-bg: rgba(59, 130, 246, 0.15);
    --badge-freemium-text: #93c5fd;
    --badge-paid-bg: rgba(245, 158, 11, 0.15);
    --badge-paid-text: #fcd34d;
    --badge-beta-bg: rgba(245, 158, 11, 0.15);
    --badge-beta-text: #fbbf24;

    --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.4);
    --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.5);
    --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.6);
    --shadow-card: 0 1px 3px rgba(0, 0, 0, 0.4);
    --shadow-card-hover: 0 12px 24px -6px rgba(0, 0, 0, 0.6);
  }

  *, *::before, *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  html {
    font-family: var(--font-sans);
    color: var(--text-main);
    background-color: var(--bg-body);
    line-height: 1.6;
    scroll-behavior: smooth;
    -webkit-font-smoothing: antialiased;
    -webkit-text-size-adjust: 100%;
    text-size-adjust: 100%;
    overflow-x: hidden;
    scrollbar-gutter: stable;
    max-width: 100%;
  }

  body {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    background-color: var(--bg-body);
    color: var(--text-main);
    transition: background-color 0.25s ease, color 0.25s ease;
    overflow-x: hidden;
    scrollbar-gutter: stable;
    max-width: 100%;
    width: 100%;
    position: relative;
    padding-bottom: env(safe-area-inset-bottom, 0px);
  }

  .site-main {
    flex: 1;
    width: 100%;
    max-width: var(--container-max);
    min-width: 0;
    box-sizing: border-box;
  }

  a {
    color: var(--accent);
    text-decoration: none;
    transition: color 0.15s ease;
  }

  a:hover {
    color: var(--accent-hover);
  }

  .container {
    width: 100%;
    max-width: var(--container-max);
    margin-left: auto;
    margin-right: auto;
    padding-left: 1.5rem;
    padding-right: 1.5rem;
    box-sizing: border-box;
  }

  /* Buttons */
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.45rem;
    font-size: 0.925rem;
    font-weight: 600;
    padding: 0.6rem 1.15rem;
    border-radius: var(--radius-md);
    border: 1px solid transparent;
    cursor: pointer;
    text-decoration: none;
    font-family: inherit;
    transition: all 0.2s ease;
  }

  .btn svg {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
  }

  .btn-primary {
    background: var(--accent-gradient);
    color: #ffffff !important;
    box-shadow: 0 2px 4px rgba(37, 99, 235, 0.25);
  }

  .btn-primary:hover {
    opacity: 0.95;
    box-shadow: 0 6px 14px rgba(37, 99, 235, 0.35);
  }

  .btn-secondary {
    background-color: var(--bg-surface);
    color: var(--text-main) !important;
    border-color: var(--border-color);
  }

  .btn-secondary:hover {
    background-color: var(--bg-muted);
    border-color: var(--border-hover);
  }

  #hero-popular-tags a {
    color: var(--text-muted);
    font-weight: 500;
    text-decoration: none;
    transform: none !important;
    transition: color 0.15s ease;
  }

  #hero-popular-tags a:hover {
    color: var(--accent);
    transform: none !important;
  }

  .btn-sm {
    padding: 0.35rem 0.75rem;
    font-size: 0.825rem;
  }

  /* Header */
  .site-header {
    position: sticky;
    top: 0;
    z-index: 100;
    background-color: var(--bg-glass);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border-bottom: 1px solid var(--border-color);
    transition: all 0.25s ease;
    padding-top: env(safe-area-inset-top, 0px);
  }

  .header-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 4.25rem;
    gap: 1.5rem;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-size: 1.15rem;
    font-weight: 800;
    color: var(--text-main);
    text-decoration: none;
    letter-spacing: -0.02em;
  }

  .brand-icon {
    width: 2.25rem;
    height: 2.25rem;
    background: var(--accent-gradient);
    color: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: var(--radius-md);
    box-shadow: 0 2px 8px rgba(37, 99, 235, 0.3);
  }

  .brand-badge {
    font-size: 0.75rem;
    background: #FAF9ED;
    color: #2367EA;
    padding: 0.15rem 0.5rem;
    border-radius: var(--radius-full);
    font-weight: 700;
    margin-left: 0.25rem;
    border: 1px solid #EAE6B8;
    display: inline-flex;
    align-items: center;
    line-height: 1.2;
    letter-spacing: -0.01em;
  }

  .nav-links {
    display: flex;
    align-items: center;
    list-style: none;
    gap: 0.5rem;
  }

  .nav-link {
    color: var(--text-muted);
    font-size: 0.925rem;
    font-weight: 500;
    padding: 0.45rem 0.8rem;
    border-radius: var(--radius-sm);
    transition: all 0.15s ease;
  }

  .nav-link:hover {
    color: var(--accent);
    background-color: var(--accent-light);
  }

  .nav-link.active {
    color: var(--accent);
    background-color: var(--accent-light);
    font-weight: 700;
  }

  /* Hamburger Menu Button (Mobile) */
  .hamburger-btn {
    display: none;
    align-items: center;
    justify-content: center;
    width: 2.75rem;
    height: 2.75rem;
    border-radius: var(--radius-md);
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    color: var(--text-main);
    cursor: pointer;
    transition: all 0.2s ease;
    padding: 0;
    flex-shrink: 0;
  }

  .hamburger-btn:hover,
  .hamburger-btn:focus-visible {
    background: var(--accent-light);
    border-color: var(--accent);
    color: var(--accent);
    outline: none;
  }

  /* ==========================================================================
     Left Navigation Rail & Mobile Bottom Bar
     ========================================================================== */
  .left-nav-rail {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    width: 68px;
    background: var(--bg-surface);
    border-right: 1px solid var(--border-color);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    padding: 1.25rem 0.5rem 1.25rem;
    z-index: 200;
    box-sizing: border-box;
    overflow: visible !important;
    transition: background-color 0.2s ease, border-color 0.2s ease;
  }

  .rail-top,
  .rail-nav,
  .rail-list,
  .rail-list li,
  .rail-bottom {
    overflow: visible !important;
  }

  .rail-top {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.25rem;
    width: 100%;
  }

  .rail-brand {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    border-radius: var(--radius-md);
    background: var(--accent-gradient);
    color: #ffffff;
    text-decoration: none;
    box-shadow: 0 4px 12px rgba(37, 99, 235, 0.28);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
    flex-shrink: 0;
    position: relative;
  }

  .rail-brand:hover {
    transform: translateY(-1px) scale(1.04);
    box-shadow: 0 6px 16px rgba(37, 99, 235, 0.38);
    color: #ffffff;
  }

  .rail-brand svg {
    width: 24px;
    height: 24px;
  }

  .rail-nav {
    width: 100%;
  }

  .rail-list {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.45rem;
    list-style: none;
    padding: 0;
    margin: 0;
    width: 100%;
  }

  .rail-list li {
    width: 100%;
    display: flex;
    justify-content: center;
  }

  .rail-item {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 46px;
    height: 46px;
    border-radius: var(--radius-md);
    color: var(--text-muted);
    text-decoration: none;
    transition: all 0.18s ease;
    cursor: pointer;
  }

  .rail-item svg {
    width: 22px;
    height: 22px;
    stroke: currentColor;
    transition: stroke 0.18s ease, transform 0.18s ease;
  }

  .rail-item:hover {
    color: var(--accent);
    background: var(--accent-light);
  }

  .rail-item:hover svg {
    transform: scale(1.08);
  }

  .rail-item.active {
    color: var(--accent);
    background: var(--accent-light);
    font-weight: 700;
  }

  .rail-item.active::before {
    content: "";
    position: absolute;
    left: -8px;
    top: 50%;
    transform: translateY(-50%);
    width: 4px;
    height: 22px;
    background: var(--accent);
    border-radius: 0 4px 4px 0;
  }

  /* Slide-Out Tooltip positioned safely to the right of the icon and rail */
  .rail-tooltip {
    position: absolute;
    left: 54px;
    top: 50%;
    transform: translateY(-50%) translateX(-8px);
    background: #0f172a;
    color: #ffffff;
    font-size: 0.8rem;
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: 0.01em;
    padding: 0.45rem 0.85rem;
    border-radius: var(--radius-sm);
    white-space: nowrap;
    pointer-events: none !important;
    opacity: 0;
    visibility: hidden;
    transition: opacity 0.2s cubic-bezier(0.16, 1, 0.3, 1), transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), visibility 0.2s;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.22);
    z-index: 9999;
  }

  .rail-tooltip::before {
    content: "";
    position: absolute;
    right: 100%;
    top: 50%;
    transform: translateY(-50%);
    border-width: 5px;
    border-style: solid;
    border-color: transparent #0f172a transparent transparent;
  }

  /* Smooth slide out to the right when hovered */
  .rail-item:hover .rail-tooltip,
  .rail-action-btn:hover .rail-tooltip,
  .rail-brand:hover .rail-tooltip {
    opacity: 1;
    visibility: visible;
    transform: translateY(-50%) translateX(6px);
  }

  .rail-bottom {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.65rem;
    width: 100%;
  }

  /* Primary Floating Action Button on Left Rail */
  .rail-action-btn {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 46px;
    height: 46px;
    border-radius: var(--radius-full);
    background: var(--accent);
    color: #ffffff;
    text-decoration: none;
    box-shadow: 0 4px 14px rgba(37, 99, 235, 0.35);
    transition: all 0.2s ease;
    cursor: pointer;
  }

  .rail-action-btn svg {
    width: 22px;
    height: 22px;
    stroke: currentColor;
    stroke-width: 2.5;
  }

  .rail-action-btn:hover {
    background: var(--accent-hover);
    transform: translateY(-2px) scale(1.06);
    box-shadow: 0 6px 18px rgba(37, 99, 235, 0.45);
    color: #ffffff;
  }

  /* Mobile Bottom Navigation Bar (iOS Safe Area & Viewport Shift Fixed) */
  .mobile-bottom-nav {
    display: none;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    min-height: calc(62px + env(safe-area-inset-bottom, 0px));
    height: calc(62px + env(safe-area-inset-bottom, 0px));
    background: var(--bg-glass);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border-top: 1px solid var(--border-color);
    z-index: 200;
    box-sizing: border-box;
    padding-bottom: env(safe-area-inset-bottom, 0px);
    overflow: visible;
  }

  .bottom-nav-inner {
    display: flex;
    align-items: center;
    justify-content: space-around;
    width: 100%;
    height: 62px;
    padding: 0 0.5rem;
    box-sizing: border-box;
    position: relative;
  }

  .bottom-nav-item {
    -webkit-appearance: none;
    appearance: none;
    background: transparent;
    border: none;
    outline: none;
    margin: 0;
    padding: 0.25rem 0.25rem;
    cursor: pointer;
    font-family: inherit;
    line-height: 1.2;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    color: var(--text-muted);
    text-decoration: none;
    font-size: 0.675rem;
    font-weight: 600;
    border-radius: var(--radius-sm);
    transition: color 0.15s ease;
    flex: 1 1 0;
    min-width: 0;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
  }

  .bottom-nav-icon {
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .bottom-nav-item svg,
  .bottom-nav-icon svg {
    width: 20px !important;
    height: 20px !important;
    max-width: 20px !important;
    max-height: 20px !important;
    stroke: currentColor;
    stroke-width: 2;
    fill: none;
    display: block;
    margin: 0 auto;
  }

  .bottom-nav-item span {
    display: block;
    text-align: center;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
    line-height: 1.1;
  }

  .bottom-nav-item:hover,
  .bottom-nav-item.active {
    color: var(--accent);
  }

  .bottom-nav-fab {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    border-radius: var(--radius-full);
    background: var(--accent);
    color: #ffffff;
    box-shadow: 0 4px 12px rgba(37, 99, 235, 0.35);
    text-decoration: none;
    transform: translateY(-8px);
    flex-shrink: 0;
    transition: transform 0.2s ease, background-color 0.2s ease;
    -webkit-tap-highlight-color: transparent;
  }

  .bottom-nav-fab svg {
    width: 22px !important;
    height: 22px !important;
    stroke: #ffffff;
    stroke-width: 2.5;
    fill: none;
  }

  .bottom-nav-fab:hover,
  .bottom-nav-fab:active {
    background: var(--accent-hover);
    transform: translateY(-10px) scale(1.05);
    color: #ffffff;
  }

  /* Full-Screen Mobile Navigation Overlay */
  .mobile-nav-modal {
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100vh;
    height: 100dvh;
    background: var(--bg-surface);
    z-index: 99999;
    display: flex;
    flex-direction: column;
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transform: translateY(-8px) scale(0.99);
    transition: opacity 0.25s ease, transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), visibility 0.25s;
    overflow: hidden;
    box-sizing: border-box;
  }

  .mobile-nav-modal.is-open {
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
    transform: translateY(0) scale(1);
  }

  body.mobile-nav-open {
    overflow: hidden !important;
    touch-action: none !important;
  }

  .mobile-nav-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: calc(env(safe-area-inset-top, 0px) + 0.85rem) 1.25rem 0.85rem;
    border-bottom: 1px solid var(--border-color);
    background: var(--bg-surface);
    flex-shrink: 0;
  }

  .mobile-nav-close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2.75rem;
    height: 2.75rem;
    border-radius: var(--radius-full);
    background: var(--bg-muted);
    border: 1px solid var(--border-color);
    color: var(--text-main);
    cursor: pointer;
    transition: all 0.2s ease;
    padding: 0;
    flex-shrink: 0;
  }

  .mobile-nav-close:hover,
  .mobile-nav-close:focus-visible {
    background: var(--accent-light);
    border-color: var(--accent);
    color: var(--accent);
    outline: none;
    transform: rotate(90deg);
  }

  .mobile-nav-body {
    flex: 1;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    padding: 1.25rem 1.25rem calc(env(safe-area-inset-bottom, 0px) + 1.5rem);
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .mobile-nav-list {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
    margin: 0;
    padding: 0;
  }

  .mobile-nav-item a {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.95rem 1.15rem;
    border-radius: var(--radius-md);
    font-size: 1.1rem;
    font-weight: 600;
    color: var(--text-main);
    background: var(--bg-muted);
    border: 1px solid var(--border-color);
    transition: all 0.18s ease;
    text-decoration: none;
  }

  .mobile-nav-item a:hover,
  .mobile-nav-item a:focus-visible {
    background: var(--accent-light);
    border-color: var(--accent);
    color: var(--accent);
    transform: translateX(4px);
    outline: none;
  }

  .mobile-nav-item a.active {
    background: var(--accent-light);
    border-color: var(--accent);
    color: var(--accent);
    box-shadow: 0 2px 10px rgba(37, 99, 235, 0.12);
  }

  .mobile-nav-link-left {
    display: flex;
    align-items: center;
    gap: 0.85rem;
  }

  .mobile-nav-link-icon {
    width: 2.25rem;
    height: 2.25rem;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--bg-surface);
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-color);
    color: var(--accent);
    flex-shrink: 0;
  }

  .mobile-nav-badge {
    font-size: 0.75rem;
    font-weight: 600;
    padding: 0.2rem 0.55rem;
    border-radius: var(--radius-full);
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    color: var(--text-subtle);
  }

  .mobile-nav-item a.active .mobile-nav-badge {
    background: var(--accent);
    color: #ffffff;
    border-color: var(--accent);
  }

  /* Floating Back to Top Button */
  .back-to-top-btn {
    position: fixed;
    bottom: 2rem;
    right: 2rem;
    z-index: 99;
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.65rem 1.05rem;
    background: var(--bg-surface);
    color: var(--text-main);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-full);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
    cursor: pointer;
    font-family: inherit;
    font-size: 0.85rem;
    font-weight: 600;
    opacity: 0;
    pointer-events: none;
    transform: translateY(16px);
    transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
  }

  .back-to-top-btn.visible {
    opacity: 1;
    pointer-events: auto;
    transform: translateY(0);
  }

  .back-to-top-btn:hover {
    border-color: var(--accent);
    color: var(--accent);
    box-shadow: 0 12px 28px rgba(37, 99, 235, 0.25);
    transform: translateY(-3px);
  }

  .back-to-top-btn .btt-icon {
    display: flex;
    align-items: center;
    transition: transform 0.2s ease;
  }

  .back-to-top-btn:hover .btt-icon {
    transform: translateY(-2px);
  }

  /* Mini Hero Section - Uniform Page Header for all non-home pages */
  .mini-hero {
    background: var(--bg-surface);
    border-bottom: 1px solid var(--border-color);
    padding: 2rem 0 1.75rem;
    margin-bottom: 2rem;
    box-shadow: none;
  }

  .mini-hero-breadcrumbs-only {
    padding: 1.5rem 0 1rem;
    margin-bottom: 1.25rem;
  }

  .mini-hero-inner {
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
  }

  /* Breadcrumbs inside Mini Hero */
  .mini-hero-breadcrumbs {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    font-size: 0.85rem;
    color: var(--text-subtle);
    flex-wrap: wrap;
    margin-bottom: 0.25rem;
  }

  .mini-hero-breadcrumbs a {
    color: var(--text-muted);
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    text-decoration: none;
    font-weight: 500;
    transition: color 0.15s ease;
  }

  .mini-hero-breadcrumbs a:hover {
    color: var(--accent);
  }

  .mini-hero-breadcrumbs .crumb-sep {
    display: inline-flex;
    align-items: center;
    color: var(--text-subtle);
    opacity: 0.6;
  }

  .mini-hero-breadcrumbs .crumb-current {
    color: var(--text-main);
    font-weight: 600;
  }

  .mini-hero-badge-row {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex-wrap: wrap;
    margin-bottom: 0.15rem;
  }

  .mini-hero-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1.5rem;
    flex-wrap: wrap;
  }

  .mini-hero-header-main {
    flex: 1 1 360px;
    min-width: 0;
  }

  .mini-hero-title-row {
    display: flex;
    align-items: center;
    gap: 0.85rem;
    padding: 0.75rem 0;
    margin-bottom: 0.45rem;
  }

  .mini-hero-icon-box {
    width: 2.75rem;
    height: 2.75rem;
    background: var(--accent-gradient);
    color: #ffffff;
    border: 1px solid transparent;
    border-radius: var(--radius-md);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    box-shadow: 0 2px 8px rgba(37, 99, 235, 0.25);
  }

  .mini-hero-icon-box:has(.tool-siteicon) {
    width: auto;
    height: auto;
    background: transparent;
    border: none;
    border-radius: 0;
    box-shadow: none;
    padding: 0;
  }

  .tool-siteicon {
    display: inline-block;
    border-radius: 4px;
    vertical-align: middle;
    flex-shrink: 0;
    object-fit: contain;
  }

  .mini-hero-title {
    font-size: clamp(1.85rem, 3.5vw, 2.35rem);
    font-weight: 800;
    color: var(--text-main);
    letter-spacing: -0.025em;
    line-height: 1.2;
    margin: 0;
  }

  .mini-hero-subtext {
    font-size: clamp(1rem, 1.5vw, 1.125rem);
    color: var(--text-muted);
    line-height: 1.6;
    max-width: 820px;
    margin: 0;
  }

  .mini-hero-actions {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    flex-wrap: wrap;
    align-self: flex-start;
  }

  .mini-hero-extra {
    margin-top: 0.25rem;
  }

  /* iine Appreciation / Like Button */
  .iine-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    font-family: inherit;
    font-size: 0.95rem;
    font-weight: 600;
    line-height: 1.4;
    padding: 0.6rem 1.15rem;
    border-radius: var(--radius-md);
    background-color: var(--bg-surface);
    color: var(--text-muted);
    border: 1px solid var(--border-color);
    box-shadow: var(--shadow-sm);
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    user-select: none;
    -webkit-user-select: none;
    text-decoration: none;
  }

  .iine-button .icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--text-subtle);
    transition: transform 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275), color 0.2s ease;
  }

  .iine-button .icon svg {
    width: 17px;
    height: 17px;
    stroke: currentColor;
    stroke-width: 2;
    fill: none;
    transition: fill 0.2s ease, stroke 0.2s ease;
  }

  .iine-button .counter {
    font-variant-numeric: tabular-nums;
    font-weight: 700;
    color: var(--text-main);
    min-width: 0.6rem;
    text-align: left;
    transition: color 0.2s ease;
  }

  .iine-button .counter:empty {
    display: none;
  }

  .iine-button:hover:not([aria-disabled="true"]):not(.clicked) {
    background-color: var(--bg-muted);
    border-color: var(--accent);
    color: var(--accent);
    transform: translateY(-1px);
    box-shadow: var(--shadow-md);
  }

  .iine-button:hover:not([aria-disabled="true"]):not(.clicked) .icon {
    color: var(--accent);
    transform: scale(1.15) rotate(-6deg);
  }

  .iine-button:hover:not([aria-disabled="true"]):not(.clicked) .counter {
    color: var(--accent);
  }

  .iine-button.clicked,
  .iine-button[aria-pressed="true"],
  .iine-button[aria-disabled="true"] {
    background-color: var(--accent-light);
    border-color: rgba(37, 99, 235, 0.35);
    color: var(--accent);
    cursor: default;
  }

  .iine-button.clicked .icon,
  .iine-button[aria-pressed="true"] .icon,
  .iine-button[aria-disabled="true"] .icon {
    color: var(--accent);
    transform: scale(1.08);
  }

  .iine-button.clicked .icon svg path,
  .iine-button[aria-pressed="true"] .icon svg path,
  .iine-button[aria-disabled="true"] .icon svg path {
    fill: var(--accent);
    stroke: var(--accent);
  }

  .iine-button.clicked .counter,
  .iine-button[aria-pressed="true"] .counter,
  .iine-button[aria-disabled="true"] .counter {
    color: var(--accent);
  }

  .iine-button:active:not(.clicked) {
    transform: scale(0.96);
  }

  .iine-button:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .breadcrumbs {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.85rem;
    color: var(--text-subtle);
    padding: 1.5rem 0 0.5rem;
    flex-wrap: wrap;
  }

  .breadcrumbs a {
    color: var(--text-muted);
  }

  .breadcrumbs a:hover {
    color: var(--accent);
  }

  /* Badges */
  .badge {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    font-size: 0.75rem;
    font-weight: 600;
    padding: 0.2rem 0.55rem;
    border-radius: var(--radius-sm);
    white-space: nowrap;
  }

  .badge-open-source {
    background: var(--badge-open-source-bg);
    color: var(--badge-open-source-text);
  }

  .badge-free {
    background: var(--badge-free-bg);
    color: var(--badge-free-text);
  }

  .badge-freemium {
    background: var(--badge-freemium-bg);
    color: var(--badge-freemium-text);
  }

  .badge-paid {
    background: var(--badge-paid-bg);
    color: var(--badge-paid-text);
  }

  .badge-beta {
    background: var(--badge-beta-bg);
    color: var(--badge-beta-text);
    border: 1px solid rgba(217, 119, 6, 0.25);
  }

  .badge-new {
    background: #ecfdf5;
    color: #047857;
    border: 1px solid rgba(4, 120, 87, 0.22);
  }

  .badge-trending {
    background: #fff7ed;
    color: #c2410c;
    border: 1px solid rgba(194, 65, 12, 0.22);
  }

  .verified-live-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #16a34a;
    display: inline-block;
    flex-shrink: 0;
    box-shadow: 0 0 0 2px rgba(22, 163, 74, 0.18);
  }

  .verified-offline-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #dc2626;
    display: inline-block;
    flex-shrink: 0;
    box-shadow: 0 0 0 2px rgba(220, 38, 38, 0.18);
  }

  /* Flat SVG Bookmark Button + Hover Tooltip */
  .stack-save-btn {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    padding: 0;
    border: 1px solid var(--border-color);
    border-radius: var(--radius-sm);
    background: var(--bg-surface);
    color: var(--text-muted);
    cursor: pointer;
    flex-shrink: 0;
    transition: color 0.15s ease, border-color 0.15s ease, background 0.15s ease;
  }

  .stack-save-btn:hover {
    color: var(--accent);
    border-color: var(--accent);
    background: var(--accent-light);
  }

  .stack-save-btn.is-saved {
    color: var(--accent);
    border-color: var(--accent);
    background: var(--accent-light);
  }

  .stack-save-btn.is-saved svg {
    fill: currentColor;
  }

  .stack-save-btn::after {
    content: attr(data-tooltip);
    position: absolute;
    bottom: calc(100% + 7px);
    left: 50%;
    transform: translateX(-50%) translateY(3px);
    background: #0f172a;
    color: #ffffff;
    font-size: 0.72rem;
    font-weight: 600;
    line-height: 1;
    white-space: nowrap;
    padding: 0.38rem 0.55rem;
    border-radius: 6px;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.15s ease, transform 0.15s ease;
    z-index: 40;
  }

  .stack-save-btn:hover::after,
  .stack-save-btn:focus-visible::after {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }

  /* Dedicated /stack/ Bookmark Page */
  .stack-page-card {
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-lg);
    padding: 1.5rem;
    box-shadow: var(--shadow-sm);
  }

  .stack-table-wrap {
    overflow-x: auto;
  }

  .stack-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.92rem;
  }

  .stack-table th {
    text-align: left;
    font-size: 0.78rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--text-muted);
    padding: 0.7rem 0.85rem;
    border-bottom: 1px solid var(--border-color);
  }

  .stack-table td {
    padding: 0.85rem;
    border-bottom: 1px solid var(--border-color);
    vertical-align: middle;
  }

  .stack-table tr:last-child td {
    border-bottom: none;
  }

  .stack-tool-link {
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
    font-weight: 600;
    color: var(--text-main);
    text-decoration: none;
  }

  .stack-tool-link:hover {
    color: var(--accent);
    text-decoration: underline;
  }

  .stack-header-actions {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex-wrap: wrap;
  }

  .stack-print-url {
    display: none;
  }

  .stack-share-cell {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    flex-wrap: wrap;
  }

  .rail-auth-avatar {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    object-fit: cover;
    border: 1.5px solid var(--border-color);
    display: block;
  }

  /* First-Party Tool Comments */
  .tool-comments-list {
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
    margin-bottom: 1.25rem;
  }

  .tool-comment-card {
    padding: 0.9rem 1rem;
    border: 1px solid var(--border-color);
    border-radius: var(--radius-md);
    background: var(--bg-body);
  }

  .tool-comment-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    margin-bottom: 0.5rem;
  }

  .tool-comment-author {
    display: flex;
    align-items: center;
    gap: 0.55rem;
  }

  .tool-comment-avatar {
    border-radius: 50%;
    object-fit: cover;
    border: 1px solid var(--border-color);
  }

  .tool-comment-body {
    font-size: 0.92rem;
    line-height: 1.55;
    color: var(--text-main);
    word-break: break-word;
  }

  .tool-comment-form textarea {
    width: 100%;
    box-sizing: border-box;
    padding: 0.7rem 0.85rem;
    border: 1px solid var(--border-color);
    border-radius: var(--radius-md);
    background: var(--bg-surface);
    color: var(--text-main);
    font-family: inherit;
    font-size: 0.92rem;
    resize: vertical;
  }

  .tool-comment-auth {
    padding: 1.1rem;
    border: 1px dashed var(--border-color);
    border-radius: var(--radius-md);
    text-align: center;
    background: var(--bg-body);
  }

  /* Home Page Top 4 Viewed Tools Grid */
  .home-top-tool-card {
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-lg);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    text-decoration: none;
    color: var(--text-main);
    box-shadow: var(--shadow-card);
    transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
  }

  .home-top-tool-card:hover {
    border-color: var(--accent);
    transform: translateY(-3px);
    box-shadow: 0 14px 28px -10px rgba(0, 0, 0, 0.12);
  }

  .home-top-tool-cover-wrap {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    overflow: hidden;
    background: var(--bg-muted);
    border-bottom: 1px solid var(--border-color);
  }

  .home-top-tool-cover-wrap img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.35s ease;
  }

  .home-top-tool-card:hover .home-top-tool-cover-wrap img {
    transform: scale(1.03);
  }

  .home-top-tool-cat-pill {
    position: absolute;
    top: 0.65rem;
    left: 0.65rem;
    background: var(--bg-glass);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    color: var(--text-main);
    font-size: 0.7rem;
    font-weight: 600;
    padding: 0.2rem 0.55rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-color);
    box-shadow: 0 2px 6px rgba(0,0,0,0.08);
  }

  .home-top-tool-body {
    padding: 1.15rem;
    display: flex;
    flex-direction: column;
    flex-grow: 1;
    gap: 0.65rem;
  }

  .home-top-tool-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .home-top-tool-title-wrap {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    min-width: 0;
  }

  .home-top-tool-title {
    font-size: 1.05rem;
    font-weight: 700;
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--text-main);
  }

  .home-top-tool-desc {
    font-size: 0.825rem;
    color: var(--text-muted);
    line-height: 1.45;
    margin: 0;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    flex-grow: 1;
  }

  .home-top-tool-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 0.75rem;
    border-top: 1px solid var(--border-color);
    margin-top: auto;
  }

  .home-top-tool-stats {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    flex-wrap: wrap;
  }

  .home-stat-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.725rem;
    font-weight: 600;
    color: var(--text-muted);
    background: var(--bg-muted);
    padding: 0.2rem 0.55rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-color);
    font-variant-numeric: tabular-nums;
  }

  .home-stat-pill svg {
    color: var(--accent);
    flex-shrink: 0;
  }

  .home-stat-pill-likes svg {
    color: #e11d48;
  }

  .home-top-tool-arrow {
    color: var(--accent);
    display: flex;
    align-items: center;
    transition: transform 0.2s ease;
  }

  .home-top-tool-card:hover .home-top-tool-arrow {
    transform: translateX(3px);
  }

  /* Explore by Category Cards */
  .category-card {
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-lg);
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    color: var(--text-main);
    box-shadow: var(--shadow-card);
    transition: all 0.2s ease;
    text-decoration: none;
  }

  .category-card-head {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-bottom: 0.75rem;
  }

  .category-card-icon {
    width: 2.5rem;
    height: 2.5rem;
    border-radius: var(--radius-md);
    background: var(--accent-light);
    color: var(--accent);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .category-card-title {
    font-size: 1.15rem;
    font-weight: 700;
    margin: 0;
    line-height: 1.3;
  }

  .category-card-desc {
    font-size: 0.875rem;
    color: var(--text-muted);
    line-height: 1.5;
    flex-grow: 1;
    margin-bottom: 1rem;
  }

  .category-card-foot {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--accent);
    padding-top: 0.75rem;
    border-top: 1px solid var(--border-color);
  }

  .category-card-count {
    color: var(--text-subtle);
  }

  .category-card-count strong {
    color: var(--accent);
    font-weight: 700;
  }

  /* Tool Icons & Master Archive Tables */
  .tool-siteicon {
    border-radius: 4px;
    vertical-align: middle;
    flex-shrink: 0;
    object-fit: contain;
  }

  .archive-cat-section {
    margin-bottom: 2rem;
    scroll-margin-top: 6rem;
    border-bottom: 1px solid var(--border-color);
    padding-bottom: 1.25rem;
  }

  .archive-cat-section:last-of-type {
    border-bottom: none;
  }

  .archive-cat-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.75rem 1rem;
    margin-bottom: 0.85rem;
    width: 100%;
    max-width: 100%;
    cursor: pointer;
    user-select: none;
    padding: 0.65rem 0.75rem;
    border-radius: var(--radius-md);
    transition: background-color 0.15s ease;
  }

  .archive-cat-header:hover {
    background: var(--bg-muted);
  }

  .archive-cat-header-main {
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }

  .archive-cat-toggle-btn {
    appearance: none;
    background: none;
    border: none;
    padding: 0;
    margin: 0;
    display: inline-flex;
    align-items: center;
    gap: 0.5rem 0.75rem;
    flex-wrap: wrap;
    cursor: pointer;
    text-align: left;
    font-family: inherit;
    color: inherit;
  }

  .archive-cat-chevron {
    margin-left: auto;
    color: var(--text-subtle);
    display: inline-flex;
    align-items: center;
    padding-top: 0.35rem;
    transition: transform 0.2s ease;
    flex-shrink: 0;
  }

  .archive-cat-section.is-collapsed .archive-cat-chevron {
    transform: rotate(-90deg);
  }

  .archive-cat-section.is-collapsed .archive-cat-body {
    display: none;
  }

  .archive-view-controls {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .archive-toggle-all-btn {
    appearance: none;
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-full);
    padding: 0.25rem 0.65rem;
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--text-muted);
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .archive-toggle-all-btn:hover {
    color: var(--accent);
    border-color: var(--accent);
  }

  .archive-cat-ico {
    color: var(--accent);
    flex-shrink: 0;
    display: inline-flex;
  }

  .archive-cat-title {
    font-weight: 800;
    margin: 0;
    min-width: 0;
    overflow-wrap: break-word;
    word-break: break-word;
  }

  .archive-cat-pill {
    font-size: 0.8rem;
    background: var(--accent-light);
    color: var(--accent);
    padding: 0.15rem 0.55rem;
    border-radius: var(--radius-sm);
    font-weight: 700;
    flex-shrink: 0;
  }

  .archive-cat-hub-link {
    font-size: 0.725rem;
    font-weight: 600;
    padding: 0.15rem 0.55rem;
    border-radius: var(--radius-sm);
    background: var(--bg-surface);
    color: var(--accent);
    text-decoration: none;
    display: inline-flex;
    align-items: center;
    border: 1px solid var(--border-color);
    transition: all 0.15s ease;
    white-space: nowrap;
    margin-left: 0.25rem;
  }

  .archive-cat-hub-link:hover {
    background: var(--accent);
    border-color: var(--accent);
    color: #fff;
  }

  .archive-cat-desc {
    color: var(--text-muted);
    font-size: 0.925rem;
    line-height: 1.55;
    margin: 0;
  }

  .archive-table-wrapper {
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-lg);
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    box-shadow: var(--shadow-card);
  }

  .archive-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
    font-size: 0.9rem;
    min-width: 580px;
  }

  .archive-table thead tr {
    background: var(--bg-muted);
    border-bottom: 1px solid var(--border-color);
  }

  .archive-table th {
    padding: 0.75rem 1rem;
  }

  .archive-table th:nth-child(1) { width: 22%; }
  .archive-table th:nth-child(2) { width: 12%; white-space: nowrap; }
  .archive-table th:nth-child(3) { width: 38%; }
  .archive-table th:nth-child(4) { width: 14%; }
  .archive-table th:nth-child(5) { width: 14%; }

  .archive-row {
    border-bottom: 1px solid var(--border-color);
  }

  .archive-table td {
    padding: 0.85rem 1rem;
  }

  .archive-table td:nth-child(1) {
    font-weight: 700;
  }

  .archive-table td:nth-child(1) a {
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
    text-decoration: none;
    color: var(--text-main);
    font-weight: 700;
  }

  .archive-table td:nth-child(2) {
    white-space: nowrap;
  }

  .tool-archive-views {
    font-size: 0.85rem;
    color: var(--text-muted);
    font-variant-numeric: tabular-nums;
    font-weight: 500;
  }

  .archive-table td:nth-child(3) {
    color: var(--text-muted);
    line-height: 1.5;
  }

  .archive-table td:nth-child(4) .badge {
    margin: 0.1rem 0.15rem 0.1rem 0;
  }

  .archive-table td:nth-child(5) a {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
  }

  /* Recently Added Tools List View */
  .new-tools-list-wrap {
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-lg);
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    box-shadow: var(--shadow-card);
  }

  .new-tools-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
    font-size: 0.94rem;
    min-width: 520px;
  }

  .new-tools-table thead tr {
    border-bottom: 1px solid var(--border-color);
  }

  .new-tools-table th {
    padding: 0.85rem 1.25rem;
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--text-muted);
    white-space: nowrap;
  }

  .new-tools-table th:nth-child(1) { width: 18%; }
  .new-tools-table th:nth-child(2) { width: 40%; }
  .new-tools-table th:nth-child(3) { width: 42%; }

  .new-tools-row {
    border-bottom: 1px solid var(--border-color);
    transition: background 0.15s ease;
  }

  .new-tools-row:last-child {
    border-bottom: none;
  }

  .new-tools-row:hover {
    background: var(--bg-muted);
  }

  .new-tools-table td {
    padding: 0.9rem 1.25rem;
    vertical-align: middle;
  }

  .new-tools-date {
    color: var(--text-muted);
    font-size: 0.86rem;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .new-tools-cat-link {
    color: var(--text-muted);
    text-decoration: none;
    font-weight: 500;
    transition: color 0.15s ease;
  }

  .new-tools-cat-link:hover {
    color: var(--accent);
  }

  .new-tools-tool-link {
    display: inline-flex;
    align-items: center;
    gap: 0.65rem;
    text-decoration: none;
    color: var(--text-main);
    font-weight: 600;
    transition: color 0.15s ease;
  }

  .new-tools-tool-link:hover {
    color: var(--accent);
  }

  .new-tools-tool-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  /* Pre-Footer CTA */
  .pre-footer-cta {
    padding: 0 0 3.5rem;
    margin-top: 1rem;
  }

  .pre-footer-card {
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-lg);
    padding: 2.5rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 2rem;
    box-shadow: var(--shadow-sm);
    position: relative;
    overflow: hidden;
    background-image: radial-gradient(circle at top right, var(--accent-light) 0%, transparent 60%);
  }

  .pre-footer-content {
    max-width: 600px;
  }

  .pre-footer-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--accent);
    background: var(--accent-light);
    border: 1px solid var(--accent-border);
    padding: 0.25rem 0.75rem;
    border-radius: var(--radius-full);
    margin-bottom: 0.85rem;
    letter-spacing: 0.02em;
  }

  .status-dot {
    width: 8px;
    height: 8px;
    background-color: #10b981;
    border-radius: 50%;
    display: inline-block;
    box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.2);
    animation: pulse-dot 2s infinite;
  }

  @keyframes pulse-dot {
    0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.5); }
    70% { transform: scale(1); box-shadow: 0 0 0 6px rgba(16, 185, 129, 0); }
    100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
  }

  .pre-footer-title {
    font-size: 1.45rem;
    font-weight: 800;
    color: var(--text-main);
    letter-spacing: -0.02em;
    margin: 0 0 0.5rem;
    line-height: 1.25;
  }

  .pre-footer-desc {
    color: var(--text-muted);
    font-size: 0.95rem;
    line-height: 1.55;
    margin: 0;
  }

  .pre-footer-actions {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex-shrink: 0;
    flex-wrap: wrap;
  }

  /* Footer */
  .site-footer {
    background: var(--bg-surface);
    border-top: 1px solid var(--border-color);
    padding: 2.25rem 0 1.25rem;
    margin-top: auto;
  }

  .footer-inner {
    display: grid;
    grid-template-columns: 1.5fr 1fr 1.15fr 1.15fr;
    gap: 2rem;
    margin-bottom: 1.75rem;
  }

  .footer-desc {
    color: var(--text-muted);
    font-size: 0.875rem;
    margin-top: 0.5rem;
    max-width: 380px;
    line-height: 1.5;
  }

  .footer-pill-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--text-muted);
    background: var(--bg-muted);
    border: 1px solid var(--border-color);
    padding: 0.28rem 0.65rem;
    border-radius: var(--radius-sm);
    margin-top: 0.85rem;
  }

  .footer-col h4 {
    font-size: 0.85rem;
    font-weight: 700;
    margin-bottom: 0.65rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-main);
  }

  .footer-links {
    list-style: none;
    list-style-type: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 0.42rem;
  }

  .footer-links li {
    list-style: none;
    list-style-type: none;
    padding: 0;
    margin: 0;
  }

  .footer-links a {
    color: var(--text-muted);
    font-size: 0.85rem;
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
  }

  .footer-links a svg {
    vertical-align: middle;
    opacity: 0.65;
    transition: opacity 0.2s, transform 0.2s;
  }

  .footer-links a:hover {
    color: var(--accent);
  }

  .footer-links a:hover svg {
    opacity: 1;
    transform: translate(1px, -1px);
  }

  .footer-bottom {
    border-top: 1px solid var(--border-color);
    padding-top: 1.15rem;
    text-align: center;
    color: var(--text-subtle);
    font-size: 0.825rem;
  }

  .footer-bottom a {
    text-decoration: underline;
    text-underline-offset: 2px;
  }

  .footer-stat-text {
    color: inherit;
    text-decoration: none;
    font-size: inherit;
    font-weight: inherit;
    display: inline;
    transition: color 0.15s ease;
  }

  .footer-stat-text:hover {
    color: var(--text-main);
  }

  .footer-statcounter {
    display: inline-flex;
    align-items: center;
    vertical-align: middle;
  }

  .footer-statcounter,
  .footer-statcounter *,
  .footer-statcounter a,
  .footer-statcounter .statcounter a {
    pointer-events: none !important;
    cursor: default !important;
    text-decoration: none !important;
    color: inherit !important;
  }

  .footer-statcounter img,
  .footer-statcounter .statcounter img {
    display: inline-block !important;
    vertical-align: middle !important;
    border: 0 !important;
    margin: 0 !important;
    pointer-events: none !important;
  }

  /* Markdown Body Rendering */
  .markdown-body {
    background: var(--bg-surface);
    border: none;
    border-radius: var(--radius-lg);
    padding: 2.5rem;
    margin-bottom: 3rem;
    box-shadow: var(--shadow-card);
  }

  .markdown-body h1, .markdown-body h2, .markdown-body h3, .markdown-body h4 {
    color: var(--text-main);
    margin-top: 1.75rem;
    margin-bottom: 0.75rem;
    font-weight: 700;
    scroll-margin-top: 2rem;
  }

  .heading-anchor-target {
    display: inline-block;
    position: relative;
    top: -2rem;
    visibility: hidden;
  }

  .markdown-body h1 { font-size: 2rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem; margin-top: 0; }
  .markdown-body h2 { font-size: 1.45rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.4rem; }
  .markdown-body h3 { font-size: 1.2rem; }
  .markdown-body p { margin-bottom: 1.2rem; color: var(--text-main); line-height: 1.7; }
  .markdown-body ul, .markdown-body ol { margin-bottom: 1.25rem; padding-left: 1.75rem; }
  .markdown-body ol { list-style-type: decimal; }
  .markdown-body ol > li { list-style-type: decimal; }
  .markdown-body li { margin-bottom: 0.4rem; color: var(--text-main); line-height: 1.6; }

  /* Thank You page: Clean list without bullet discs since items have leading SVG icons */
  .thankyou-markdown ul,
  .thankyou-markdown li {
    list-style: none;
    list-style-type: none;
    padding-left: 0;
  }
  .thankyou-markdown li {
    margin-bottom: 0.65rem;
    line-height: 1.6;
  }

  /* Tool Official Website Link Status Indicator Dot */
  .link-status-dot {
    display: inline-block;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    margin-left: 0.45rem;
    vertical-align: middle;
    cursor: help;
    transition: transform 0.15s ease, box-shadow 0.15s ease;
  }
  .link-status-dot:hover {
    transform: scale(1.4);
  }
  .link-status-dot.status-online {
    background-color: #10b981;
    box-shadow: 0 0 6px rgba(16, 185, 129, 0.7);
  }
  .link-status-dot.status-offline {
    background-color: #ef4444;
    box-shadow: 0 0 6px rgba(239, 68, 68, 0.7);
  }
  [data-theme="dark"] .link-status-dot.status-online {
    background-color: #34d399;
    box-shadow: 0 0 7px rgba(52, 211, 153, 0.85);
  }
  [data-theme="dark"] .link-status-dot.status-offline {
    background-color: #f87171;
    box-shadow: 0 0 7px rgba(248, 113, 113, 0.85);
  }
  .markdown-body p,
  .markdown-body li,
  .markdown-body blockquote,
  .markdown-body td {
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .markdown-body pre {
    background: var(--bg-muted);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-md);
    padding: 1rem 1.25rem;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    font-family: var(--font-mono);
    font-size: 0.875rem;
    margin-bottom: 1.5rem;
    line-height: 1.5;
  }
  .markdown-body code {
    font-family: var(--font-mono);
    font-size: 0.875em;
    background: var(--bg-muted);
    padding: 0.15em 0.4em;
    border-radius: 4px;
    border: 1px solid var(--border-color);
  }
  .markdown-body pre code {
    background: transparent;
    padding: 0;
    border: none;
  }
  .markdown-body blockquote {
    border-left: 4px solid var(--accent);
    padding: 0.75rem 1.25rem;
    background: var(--accent-light);
    border-radius: 0 var(--radius-md) var(--radius-md) 0;
    margin-bottom: 1.5rem;
  }
  .markdown-body table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 1.5rem;
    display: block;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  .markdown-body th, .markdown-body td {
    padding: 0.75rem 1rem;
    border: 1px solid var(--border-color);
    text-align: left;
  }
  .markdown-body th {
    background: var(--bg-muted);
    font-weight: 700;
  }

  /* Archive Layout Styles (sidebar scrolls with page) */
  .archive-layout {
    display: grid;
    grid-template-columns: 440px minmax(0, 1fr);
    gap: 2.5rem;
    align-items: start;
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
  }

  .archive-sidebar {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    min-width: 0;
    max-width: 100%;
    width: 100%;
    box-sizing: border-box;
  }

  .archive-main {
    min-width: 0;
    max-width: 100%;
    width: 100%;
    box-sizing: border-box;
  }

  .archive-cat-section {
    width: 100%;
    max-width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }

  .archive-cat-header {
    display: flex;
    align-items: center;
    gap: 0.5rem 0.75rem;
    flex-wrap: wrap;
    margin-bottom: 0.75rem;
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
  }

  .archive-cat-title {
    font-size: 1.6rem;
    font-weight: 800;
    margin: 0;
    overflow-wrap: break-word;
    word-break: break-word;
    min-width: 0;
  }

  .archive-cat-link {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    font-size: 0.85rem;
    font-weight: 500;
    color: var(--text-muted);
    padding: 0.45rem 0.55rem;
    border-radius: var(--radius-sm);
    transition: all 0.15s ease;
    text-decoration: none;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }

  .archive-cat-link:hover {
    color: var(--accent);
    background: var(--accent-light);
    transform: translateX(2px);
  }

  .archive-cat-icon {
    display: flex;
    align-items: center;
    color: var(--accent);
    width: 1.25rem;
    flex-shrink: 0;
  }

  .archive-cat-name {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    min-width: 0;
  }

  .archive-cat-count {
    font-size: 0.725rem;
    font-weight: 700;
    color: var(--text-subtle);
    background: var(--bg-muted);
    padding: 0.1rem 0.45rem;
    border-radius: var(--radius-full);
    border: 1px solid var(--border-color);
    flex-shrink: 0;
  }

  @media (max-width: 1040px) {
    .archive-layout {
      grid-template-columns: minmax(0, 1fr) !important;
      width: 100% !important;
      max-width: 100% !important;
    }
  }

  /* Tool Page 2-Column Layout (Content + Right Sidebar) */
  .tool-page-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 440px;
    gap: 2.5rem;
    align-items: start;
    padding: 0 0 3.5rem;
  }

  .tool-page-main {
    min-width: 0;
  }

  /* Blog Layout & Article Grid (Content Left + Sidebar Right) */
  .blog-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 440px;
    gap: 2.5rem;
    align-items: start;
    padding: 0 0 3.5rem;
  }

  .blog-main {
    min-width: 0;
  }

  .blog-sidebar {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .blog-article-card {
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-lg);
    padding: 2.25rem;
    box-shadow: var(--shadow-card);
    margin-bottom: 2rem;
  }

  .blog-article-card .markdown-body {
    background: transparent;
    border: none;
    border-radius: 0;
    padding: 0;
    box-shadow: none;
    margin-bottom: 2rem;
  }

  .blog-article-meta {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex-wrap: wrap;
    margin-bottom: 1.25rem;
    font-size: 0.85rem;
    color: var(--text-muted);
  }

  .blog-article-meta-bar {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.35rem;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
    font-size: 0.88rem;
    color: var(--text-muted);
    background: transparent;
    border: none;
    border-radius: 0;
    padding: 0;
    margin-bottom: 1.75rem;
    line-height: 1.5;
  }

  .blog-meta-item {
    display: inline-flex;
    align-items: center;
    white-space: nowrap;
  }

  .blog-meta-pipe {
    color: var(--border-color);
    margin: 0 0.5rem;
    opacity: 0.85;
    user-select: none;
  }

  .blog-card-meta-bar {
    gap: 0.2rem;
    font-size: 0.72rem;
    margin-bottom: 0.85rem;
  }

  .blog-card-meta-bar .blog-meta-pipe {
    margin: 0 0.15rem;
  }

  .blog-meta-link {
    color: inherit;
    text-decoration: underline;
    text-underline-offset: 3px;
    transition: color 0.15s ease;
  }

  .blog-meta-link:hover {
    color: var(--accent);
  }

  .blog-meta-num {
    color: #ef4444;
    font-weight: 700;
    margin-left: 0.15rem;
  }

  .blog-category-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.25rem 0.75rem;
    background: var(--accent-light);
    color: var(--accent);
    border: 1px solid rgba(37, 99, 235, 0.2);
    border-radius: var(--radius-full);
    font-size: 0.8rem;
    font-weight: 700;
    text-decoration: none;
    transition: all 0.15s ease;
  }

  .blog-category-badge:hover {
    background: var(--accent);
    color: #ffffff;
  }

  .blog-toc-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .blog-toc-list li a,
  .blog-toc-link {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.65rem;
    font-size: 0.84rem;
    font-weight: 600;
    color: var(--text-main);
    text-decoration: none;
    padding: 0.6rem 0.75rem;
    background: var(--bg-body);
    border: 1px solid var(--border-color);
    border-left: 3px solid var(--accent-border);
    border-radius: var(--radius-md);
    transition: all 0.18s ease;
    line-height: 1.4;
  }

  .blog-toc-list li a svg,
  .blog-toc-link svg {
    flex-shrink: 0;
    color: var(--text-subtle);
    transition: transform 0.18s ease, color 0.18s ease;
  }

  .blog-toc-list li a:hover,
  .blog-toc-link:hover {
    color: var(--accent);
    background: var(--accent-light);
    border-color: var(--accent-border);
    border-left-color: var(--accent);
    transform: translateX(2px);
  }

  .blog-toc-list li a:hover svg,
  .blog-toc-link:hover svg {
    color: var(--accent);
    transform: translateX(2px);
  }

  .blog-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
    gap: 1.75rem;
    margin-bottom: 3.5rem;
  }

  .blog-card {
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-lg);
    padding: 1.85rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    text-decoration: none;
    box-shadow: var(--shadow-card);
    transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
  }

  .blog-card:hover {
    transform: translateY(-2px);
    border-color: var(--accent);
    box-shadow: 0 10px 24px -6px rgba(0, 0, 0, 0.08);
  }

  .blog-card-title {
    font-size: 1.3rem;
    font-weight: 800;
    color: var(--text-main);
    margin: 0.85rem 0 0.6rem;
    line-height: 1.35;
  }

  .blog-card:hover .blog-card-title {
    color: var(--accent);
  }

  .blog-card-excerpt {
    font-size: 0.92rem;
    color: var(--text-muted);
    line-height: 1.6;
    margin-bottom: 1.5rem;
    flex-grow: 1;
  }

  .blog-card-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 1rem;
    border-top: 1px solid var(--border-color);
    font-size: 0.825rem;
    color: var(--text-muted);
  }

  /* Tool Tags / Keywords Section */
  .tool-tags-section {
    margin: 2rem 0 1.5rem;
    padding: 1.15rem 1.35rem;
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-lg);
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex-wrap: wrap;
    box-shadow: var(--shadow-card);
  }

  .tool-tags-label {
    font-size: 0.8rem;
    font-weight: 700;
    color: var(--text-subtle);
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    flex-shrink: 0;
  }

  .tool-tags-list {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    flex-wrap: wrap;
  }

  .tool-tag-pill {
    display: inline-flex;
    align-items: center;
    font-size: 0.825rem;
    font-weight: 600;
    padding: 0.15rem 0.25rem;
    border-radius: 0;
    background: transparent;
    border: none;
    color: var(--text-muted);
    text-decoration: none;
    transition: color 0.15s ease;
  }

  .tool-tag-pill:hover {
    color: var(--accent);
    text-decoration: underline;
  }

  .tool-page-sidebar {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .sidebar-widget {
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-lg);
    padding: 1.35rem 1.25rem;
    box-shadow: var(--shadow-card);
  }

  /* Sidebar PayPal Donation Widget */
  .sidebar-donate-widget {
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
  }
  .sidebar-donate-widget:hover {
    border-color: rgba(0, 112, 186, 0.4);
    box-shadow: 0 6px 18px rgba(0, 112, 186, 0.08);
  }
  .sidebar-donate-btn {
    border: 1px solid var(--border-color) !important;
    background: var(--bg-body) !important;
    color: var(--text-main) !important;
    border-radius: 6px;
    padding: 0.35rem 0.2rem;
    font-size: 0.85rem;
    font-weight: 700;
    cursor: pointer !important;
    transition: all 0.15s ease;
    font-family: inherit;
    text-align: center;
    user-select: none;
  }
  .sidebar-donate-btn:hover {
    border-color: #0070ba !important;
    background: rgba(0, 112, 186, 0.15) !important;
    color: #0070ba !important;
  }
  .sidebar-donate-btn.active,
  .sidebar-donate-btn.active:hover {
    border-color: #0070ba !important;
    background: #0070ba !important;
    color: #ffffff !important;
    box-shadow: 0 2px 8px rgba(0, 112, 186, 0.35) !important;
  }
  .sidebar-donate-custom:focus {
    border-color: #0070ba !important;
    box-shadow: 0 0 0 2px rgba(0, 112, 186, 0.15) !important;
  }
  .sidebar-donate-submit:hover {
    background: linear-gradient(180deg, #ffd05b 0%, #f7be38 100%) !important;
    box-shadow: 0 4px 12px rgba(245, 158, 11, 0.35) !important;
    transform: translateY(-1px);
    color: #000000 !important;
  }

  .sidebar-widget-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 1rem;
    padding-bottom: 0.75rem;
    border-bottom: 1px solid var(--border-color);
  }

  .sidebar-widget-title {
    font-size: 0.95rem;
    font-weight: 700;
    color: var(--text-main);
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    margin: 0;
  }

  .sidebar-tip-item {
    display: flex;
    align-items: flex-start;
    gap: 0.65rem;
    margin-bottom: 0.85rem;
    font-size: 0.85rem;
    line-height: 1.5;
    color: var(--text-muted);
  }

  .sidebar-tip-item:last-child {
    margin-bottom: 0;
  }

  .sidebar-tip-icon {
    color: var(--accent);
    display: flex;
    align-items: center;
    flex-shrink: 0;
    margin-top: 0.15rem;
  }

  .sidebar-tool-card {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.65rem 0.6rem;
    border-radius: var(--radius-md);
    border: 1px solid transparent;
    text-decoration: none;
    transition: all 0.18s ease;
  }

  .sidebar-tool-card:hover {
    background: var(--bg-muted);
    border-color: var(--border-hover);
    transform: translateX(2px);
  }

  .sidebar-tool-icon {
    width: 2.1rem;
    height: 2.1rem;
    background: var(--accent-light);
    color: var(--accent);
    border: 1px solid rgba(37, 99, 235, 0.15);
    border-radius: var(--radius-sm);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .sidebar-tool-info {
    flex: 1;
    min-width: 0;
  }

  .sidebar-tool-name {
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--text-main);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.35rem;
  }

  .sidebar-tool-desc {
    font-size: 0.775rem;
    color: var(--text-subtle);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    margin-top: 0.1rem;
  }

  /* Prevent iOS Safari 115% automatic zoom when tapping inputs/selects */
  @media (max-width: 768px) {
    input[type="text"],
    input[type="search"],
    input[type="url"],
    input[type="email"],
    select,
    textarea {
      font-size: 16px !important;
    }
  }

  /* Responsive Breakpoints & Mobile Viewport Handling */
  @media (max-width: 1040px) {
    .tool-page-layout,
    .blog-layout {
      grid-template-columns: minmax(0, 1fr) !important;
      gap: 2rem;
    }
    .archive-layout {
      grid-template-columns: minmax(0, 1fr) !important;
      gap: 1.5rem;
      width: 100% !important;
      max-width: 100% !important;
    }
    .archive-sidebar,
    .archive-main {
      min-width: 0 !important;
      max-width: 100% !important;
      width: 100% !important;
    }
    .archive-sidebar-secondary {
      display: none !important;
    }
    .archive-categories-widget {
      width: 100% !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
    }
    .archive-categories-widget .archive-categories-list {
      max-height: 240px;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      padding-right: 0.25rem;
      width: 100%;
      box-sizing: border-box;
    }
  }

  /* Community Layout & Pillars */
  .community-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 380px;
    gap: 2.25rem;
    align-items: start;
    margin-bottom: 4rem;
  }

  .community-pillars-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    gap: 1.25rem;
    margin-bottom: 2.25rem;
  }

  .community-pillar-card {
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-lg);
    padding: 1.5rem;
    box-shadow: var(--shadow-card);
    transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .community-pillar-card:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-card-hover);
    border-color: var(--border-hover);
  }

  .community-category-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
  }

  .community-tag-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.2rem 0.35rem;
    background: transparent;
    border: none;
    border-radius: 0;
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--text-muted);
    text-decoration: none;
    transition: color 0.15s ease;
  }

  .community-tag-pill:hover {
    color: var(--accent);
    text-decoration: underline;
  }

  .community-channel-card {
    transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
  }

  .community-channel-card:hover {
    transform: translateY(-2px);
    border-color: var(--accent) !important;
    box-shadow: var(--shadow-card-hover);
  }

  @media (max-width: 960px) {
    .community-layout {
      grid-template-columns: 1fr !important;
      margin-bottom: 3rem !important;
      gap: 1.75rem !important;
    }
  }

  @media (max-width: 900px) {
    .submit-layout {
      grid-template-columns: 1fr !important;
      margin-bottom: 3rem !important;
      gap: 1.5rem !important;
    }
  }

  @media (max-width: 1024px) {
    .footer-inner {
      grid-template-columns: 1fr 1fr;
      gap: 2.5rem;
    }
    .pre-footer-card {
      flex-direction: column;
      align-items: flex-start;
      gap: 1.5rem;
      padding: 2rem;
    }
    .pre-footer-actions {
      width: 100%;
    }
  }

  @media (max-width: 860px) {
    .back-to-top-btn {
      bottom: calc(76px + env(safe-area-inset-bottom, 0px));
      right: max(1rem, calc(env(safe-area-inset-right, 0px) + 0.5rem));
      padding: 0.55rem 0.85rem;
      font-size: 0.8rem;
      z-index: 150;
    }
  }

  @media (max-width: 640px) {
    .footer-inner {
      grid-template-columns: 1fr;
      gap: 2rem;
    }
    .pre-footer-actions {
      flex-direction: column;
      align-items: stretch;
    }
    .pre-footer-actions .btn {
      width: 100%;
      justify-content: center;
    }
  }

  /* ==========================================================================
     Category Hub Pages (/category/<slug>/index.html)
     ========================================================================== */
  .cat-hub-layout {
    padding-bottom: 4.5rem;
  }

  .cat-hub-section {
    margin-bottom: 3rem;
  }

  .cat-hub-section-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-bottom: 1.5rem;
    padding-bottom: 0.75rem;
    border-bottom: 1px solid var(--border-color);
    gap: 1rem;
    flex-wrap: wrap;
  }

  .cat-hub-section-title-wrap {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .cat-hub-section-title {
    font-size: 1.35rem;
    font-weight: 700;
    margin: 0;
    color: var(--text-main);
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }

  .cat-hub-section-desc {
    font-size: 0.9rem;
    color: var(--text-muted);
    margin: 0;
    line-height: 1.45;
  }

  /* Featured / Top Picks Grid */
  .cat-hub-picks-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
    gap: 1.5rem;
    margin-bottom: 2rem;
  }

  .cat-hub-pick-card {
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-lg);
    overflow: hidden;
    box-shadow: var(--shadow-card);
    display: flex;
    flex-direction: column;
    transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
    position: relative;
  }

  .cat-hub-pick-card:hover {
    transform: translateY(-3px);
    box-shadow: var(--shadow-hover);
    border-color: var(--accent);
  }

  .cat-hub-pick-cover {
    width: 100%;
    aspect-ratio: 16 / 9;
    background: var(--bg-muted);
    overflow: hidden;
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    border-bottom: 1px solid var(--border-color);
  }

  .cat-hub-pick-cover img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .cat-hub-pick-badge {
    position: absolute;
    top: 0.75rem;
    right: 0.75rem;
    background: rgba(15, 23, 42, 0.88);
    backdrop-filter: blur(8px);
    color: #fff;
    font-size: 0.7rem;
    font-weight: 700;
    padding: 0.25rem 0.65rem;
    border-radius: var(--radius-pill);
    box-shadow: 0 2px 6px rgba(0,0,0,0.25);
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    z-index: 2;
  }

  .cat-hub-pick-body {
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    flex-grow: 1;
  }

  .cat-hub-pick-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.75rem;
    margin-bottom: 0.75rem;
  }

  .cat-hub-pick-title-wrap {
    display: flex;
    align-items: center;
    gap: 0.65rem;
  }

  .cat-hub-pick-title {
    font-size: 1.15rem;
    font-weight: 700;
    margin: 0;
    color: var(--text-main);
  }

  .cat-hub-pick-desc {
    font-size: 0.875rem;
    color: var(--text-muted);
    line-height: 1.55;
    margin: 0 0 1.25rem;
    flex-grow: 1;
  }

  .cat-hub-pick-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 1rem;
    border-top: 1px solid var(--border-color);
    gap: 0.75rem;
    flex-wrap: wrap;
  }

  /* Category Filter Toolbar */
  .cat-hub-toolbar {
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-lg);
    padding: 1rem 1.25rem;
    margin-bottom: 1.5rem;
    box-shadow: var(--shadow-sm);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
  }

  .cat-hub-search-wrap {
    position: relative;
    flex: 1 1 320px;
    max-width: 540px;
    width: 100%;
  }

  .cat-hub-filter-pills {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
  }

  .cat-hub-filter-pill {
    font-size: 0.75rem;
    font-weight: 600;
    padding: 0.4rem 0.85rem;
    border-radius: var(--radius-sm);
    background: var(--bg-body);
    border: 1px solid var(--border-color);
    color: var(--text-muted);
    cursor: pointer;
    transition: all 0.15s ease;
    font-family: inherit;
  }

  .cat-hub-filter-pill:hover,
  .cat-hub-filter-pill.active {
    background: var(--accent);
    border-color: var(--accent);
    color: #fff;
  }

  /* Category Tools Grid */
  .cat-hub-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 1.25rem;
    margin-bottom: 2.5rem;
  }

  .cat-hub-card {
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-lg);
    padding: 1.35rem;
    box-shadow: var(--shadow-card);
    display: flex;
    flex-direction: column;
    transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
    position: relative;
  }

  .cat-hub-card:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-hover);
    border-color: var(--accent);
  }

  .cat-hub-card-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.5rem;
    margin-bottom: 0.65rem;
  }

  .cat-hub-card-title-wrap {
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }

  .cat-hub-card-title {
    font-size: 1.05rem;
    font-weight: 700;
    margin: 0;
    color: var(--text-main);
  }

  .cat-hub-card-title a {
    color: inherit;
    text-decoration: none;
  }

  .cat-hub-card-title a:hover {
    color: var(--accent);
  }

  .cat-hub-card-desc {
    font-size: 0.85rem;
    color: var(--text-muted);
    line-height: 1.5;
    margin: 0 0 1rem;
    flex-grow: 1;
  }

  .cat-hub-card-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin-bottom: 1rem;
  }

  .cat-hub-tag-pill {
    font-size: 0.75rem;
    font-weight: 500;
    padding: 0.1rem 0.2rem;
    border-radius: 0;
    background: transparent;
    border: none;
    color: var(--text-subtle);
  }

  .cat-hub-card-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding-top: 0.85rem;
    border-top: 1px solid var(--border-color);
  }

  /* Category FAQ Accordions */
  .cat-hub-faq-list {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .cat-hub-faq-item {
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-md);
    overflow: hidden;
    transition: border-color 0.15s ease;
  }

  .cat-hub-faq-item[open] {
    border-color: var(--accent);
  }

  .cat-hub-faq-summary {
    padding: 1.15rem 1.25rem;
    font-size: 0.95rem;
    font-weight: 600;
    color: var(--text-main);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: space-between;
    user-select: none;
    list-style: none;
  }

  .cat-hub-faq-summary::-webkit-details-marker {
    display: none;
  }

  .cat-hub-faq-summary:hover {
    color: var(--accent);
  }

  .cat-hub-faq-chevron {
    color: var(--text-subtle);
    transition: transform 0.2s ease;
    display: flex;
    align-items: center;
  }

  .cat-hub-faq-item[open] .cat-hub-faq-chevron {
    transform: rotate(180deg);
    color: var(--accent);
  }

  .cat-hub-faq-content {
    padding: 0 1.25rem 1.25rem;
    font-size: 0.875rem;
    line-height: 1.6;
    color: var(--text-muted);
  }

  .cat-hub-faq-content p {
    margin: 0 0 0.5rem;
  }

  .cat-hub-faq-content p:last-child {
    margin-bottom: 0;
  }

  /* Related Categories Grid */
  .cat-hub-related-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 1rem;
  }

  .cat-hub-related-card {
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-md);
    padding: 1rem 1.15rem;
    display: flex;
    align-items: center;
    gap: 0.85rem;
    text-decoration: none;
    color: var(--text-main);
    box-shadow: var(--shadow-sm);
    transition: all 0.2s ease;
  }

  .cat-hub-related-card:hover {
    border-color: var(--accent);
    transform: translateY(-2px);
    box-shadow: var(--shadow-hover);
  }

  .cat-hub-related-icon {
    width: 2.25rem;
    height: 2.25rem;
    border-radius: var(--radius-md);
    background: var(--accent-light);
    color: var(--accent);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .cat-hub-related-info {
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .cat-hub-related-title {
    font-size: 0.9rem;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .cat-hub-related-count {
    font-size: 0.75rem;
    color: var(--text-subtle);
  }

  /* 404 Not Found Hero Section */
  .not-found-section {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 2.5rem 1rem 4.5rem;
    margin: 0 auto;
    max-width: 680px;
    width: 100%;
    min-height: 48vh;
    box-sizing: border-box;
  }

  .not-found-code {
    font-size: clamp(5rem, 14vw, 7.5rem);
    font-weight: 900;
    line-height: 1;
    margin: 0 auto 1rem;
    background: linear-gradient(135deg, var(--accent), #06b6d4);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    letter-spacing: -0.04em;
    user-select: none;
    text-align: center;
  }

  .not-found-title {
    font-size: clamp(1.75rem, 4vw, 2.35rem);
    font-weight: 800;
    margin: 0 auto 0.85rem;
    color: var(--text-main);
    line-height: 1.25;
    text-align: center;
  }

  .not-found-desc {
    color: var(--text-muted);
    font-size: 1.05rem;
    line-height: 1.6;
    margin: 0 auto 2rem;
    max-width: 500px;
  }

  /* ==========================================================================
     Unified Pill Search Box System (Matches Main Index Hero Search)
     ========================================================================== */
  .search-box-pill {
    display: flex;
    align-items: center;
    background: var(--bg-surface);
    border: 2px solid var(--border-color);
    border-radius: var(--radius-md);
    padding: 0.5rem 0.6rem 0.5rem 1.35rem;
    box-shadow: 0 12px 28px -6px rgba(0, 0, 0, 0.09);
    gap: 0.65rem;
    width: 100%;
    box-sizing: border-box;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
  }

  .search-box-pill:focus-within {
    border-color: var(--accent);
    box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.15), 0 14px 30px -6px rgba(0, 0, 0, 0.12);
  }

  .search-box-pill .search-icon {
    color: var(--accent);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .search-box-pill .search-icon svg {
    width: 18px;
    height: 18px;
  }

  .search-box-pill input[type="text"],
  .search-box-pill input[type="search"] {
    flex: 1;
    min-width: 0;
    border: none;
    background: transparent;
    outline: none;
    font-size: 1.125rem;
    font-family: inherit;
    color: var(--text-main);
    padding: 0.55rem 0.35rem;
  }

  .search-box-pill input::placeholder {
    color: var(--text-subtle);
    opacity: 0.85;
  }

  .search-box-pill .search-kbd {
    background: var(--bg-muted);
    border: 1px solid var(--border-color);
    padding: 0.2rem 0.55rem;
    border-radius: 4px;
    font-size: 0.8rem;
    font-family: var(--font-mono);
    color: var(--text-subtle);
    user-select: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    line-height: 1.2;
  }

  .search-box-pill .search-btn {
    border-radius: var(--radius-sm);
    padding: 0.65rem 1.45rem;
    font-size: 0.95rem;
    font-weight: 600;
    flex-shrink: 0;
    background: var(--accent-gradient);
    color: #ffffff !important;
    border: none;
    cursor: pointer;
    box-shadow: 0 2px 4px rgba(37, 99, 235, 0.25);
    transition: opacity 0.2s ease, box-shadow 0.2s ease, transform 0.1s ease;
  }

  .search-box-pill .search-btn:hover {
    opacity: 0.95;
    box-shadow: 0 6px 14px rgba(37, 99, 235, 0.35);
  }

  .search-box-pill .search-btn:active {
    transform: scale(0.98);
  }

  /* Compact variant for Toolbars (Category Hubs, Archive Controls, Community) */
  .search-box-pill-compact {
    padding: 0.35rem 0.45rem 0.35rem 1.15rem;
    box-shadow: 0 6px 16px -4px rgba(0, 0, 0, 0.06);
    gap: 0.5rem;
  }

  .search-box-pill-compact .search-icon svg {
    width: 16px;
    height: 16px;
  }

  .search-box-pill-compact input[type="text"],
  .search-box-pill-compact input[type="search"] {
    font-size: 0.95rem;
    padding: 0.4rem 0.25rem;
  }

  .search-box-pill-compact .search-btn {
    padding: 0.5rem 1.15rem;
    font-size: 0.875rem;
  }

  .not-found-search {
    width: 100%;
    max-width: 620px;
    margin: 0 auto 2.25rem;
  }

  .not-found-actions {
    display: flex;
    gap: 0.75rem;
    justify-content: center;
    flex-wrap: wrap;
  }

  /* Desktop vs Mobile Shell Layout */
  @media (min-width: 768px) {
    body {
      padding-left: 68px;
    }
    .site-header {
      display: none !important;
    }
    .mobile-bottom-nav {
      display: none !important;
    }
    .left-nav-rail {
      display: flex !important;
    }
  }

  @media (max-width: 767px) {
    body {
      padding-left: 0 !important;
      padding-bottom: calc(72px + env(safe-area-inset-bottom, 0px)) !important;
    }
    .back-to-top-btn {
      bottom: calc(76px + env(safe-area-inset-bottom, 0px)) !important;
      right: 1rem !important;
      z-index: 150 !important;
    }
    .site-header {
      display: block !important;
    }
    .left-nav-rail {
      display: none !important;
    }
    .mobile-bottom-nav {
      display: flex !important;
    }
    .hamburger-btn {
      display: inline-flex !important;
    }
    .nav-drawer {
      display: none !important;
    }
  }

  @media (max-width: 640px) {
    .container {
      padding-left: 1rem;
      padding-right: 1rem;
    }

    /* Header & Navigation on iPhone / Mobile */
    .header-inner {
      height: 3.75rem;
      justify-content: space-between;
    }
    .brand {
      font-size: 1.1rem;
      gap: 0.6rem;
      flex-shrink: 0;
    }
    .brand-icon {
      width: 2.15rem;
      height: 2.15rem;
    }
    .brand-badge {
      display: none !important;
    }

    /* Mini Hero on Mobile */
    .mini-hero {
      padding: 1.5rem 0 1.25rem;
      margin-bottom: 1.5rem;
    }
    .mini-hero-inner {
      gap: 0.65rem;
    }
    .mini-hero-header {
      gap: 1rem;
    }
    .mini-hero-header-main {
      flex: 1 1 100%;
      min-width: 0;
    }
    .mini-hero-title-row {
      gap: 0.6rem;
    }
    .mini-hero-icon-box {
      width: 2.25rem;
      height: 2.25rem;
    }
    .mini-hero-title {
      font-size: 1.45rem;
    }
    .mini-hero-subtext {
      font-size: 0.925rem;
      line-height: 1.5;
    }
    .mini-hero-actions {
      width: 100%;
      justify-content: flex-start;
      gap: 0.5rem;
    }
    .mini-hero-actions .btn {
      flex: 1 1 auto;
      text-align: center;
      justify-content: center;
      font-size: 0.875rem;
      padding: 0.55rem 0.9rem;
    }
    .mini-hero-extra > div {
      gap: 0.75rem !important;
      font-size: 0.825rem !important;
    }
    .mini-hero-extra-edit {
      margin-left: 0 !important;
      width: 100%;
    }
    .mini-hero-extra-edit a {
      width: 100%;
      justify-content: center;
    }

    /* Home Hero & Stats Grid */
    .hero {
      padding: 2.25rem 0 1.75rem !important;
    }
    .hero-kbd,
    .search-kbd {
      display: none !important;
    }
    .hero-search-box,
    .search-box-pill {
      padding: 0.35rem 0.45rem 0.35rem 0.85rem !important;
    }
    #hero-search-input,
    .search-box-pill input[type="text"],
    .search-box-pill input[type="search"] {
      font-size: 16px !important;
    }
    .search-box-pill .search-btn {
      padding: 0.5rem 1rem !important;
      font-size: 0.85rem !important;
    }
    .hero-stats-grid {
      grid-template-columns: repeat(2, 1fr) !important;
      padding: 1.25rem 1rem !important;
      gap: 0.85rem !important;
    }

    /* Archive Filter Chips (Swipeable horizontally on touch) */
    .archive-filter-chips {
      display: flex !important;
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch !important;
      flex-wrap: nowrap !important;
      padding-bottom: 0.4rem !important;
      scrollbar-width: none !important;
      width: 100% !important;
    }
    .archive-filter-chips::-webkit-scrollbar {
      display: none;
    }
    .archive-filter-chips .btn {
      white-space: nowrap !important;
      flex-shrink: 0 !important;
      font-size: 0.8rem !important;
      padding: 0.35rem 0.65rem !important;
    }

    /* Archive Table: smooth horizontal scroll without clipping or page blowout */
    .archive-table-wrapper {
      width: 100% !important;
      max-width: 100% !important;
      margin-left: 0 !important;
      margin-right: 0 !important;
      border-radius: var(--radius-md) !important;
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch !important;
      box-sizing: border-box !important;
    }
    .archive-table {
      min-width: 580px !important;
      font-size: 0.85rem !important;
      width: 100% !important;
    }
    .archive-table th,
    .archive-table td {
      padding: 0.65rem 0.75rem !important;
    }
    .archive-cat-title {
      font-size: 1.35rem !important;
    }

    /* Recently Added Tools Table on Smartphone: fit cleanly without horizontal scroll */
    .new-tools-table {
      min-width: 0 !important;
      font-size: 0.84rem !important;
    }
    .new-tools-table th,
    .new-tools-table td {
      padding: 0.7rem 0.65rem !important;
    }
    .new-tools-table th:nth-child(1) { width: 22%; }
    .new-tools-table th:nth-child(2) { width: 38%; }
    .new-tools-table th:nth-child(3) { width: 40%; }

    /* Markdown Body on Mobile */
    .markdown-body {
      padding: 1.25rem 1rem !important;
      border-radius: var(--radius-md) !important;
      margin-bottom: 2rem !important;
    }
    .markdown-body h1 {
      font-size: 1.5rem !important;
    }
    .markdown-body h2 {
      font-size: 1.25rem !important;
    }
    .markdown-body h3 {
      font-size: 1.1rem !important;
    }
    .markdown-body pre {
      padding: 0.75rem 0.85rem !important;
      font-size: 0.8rem !important;
      margin-left: -0.25rem;
      margin-right: -0.25rem;
      border-radius: var(--radius-sm) !important;
      -webkit-overflow-scrolling: touch;
    }

    /* Submit Form Cards */
    .submit-card,
    .submit-info-card {
      padding: 1.35rem 1.15rem !important;
      border-radius: var(--radius-md) !important;
    }

    /* Category Hub Mobile */
    .cat-hub-picks-grid,
    .cat-hub-grid,
    .cat-hub-related-grid {
      grid-template-columns: 1fr !important;
    }
    .cat-hub-toolbar {
      flex-direction: column;
      align-items: stretch !important;
      padding: 0.85rem 1rem !important;
    }
    .cat-hub-search-wrap {
      flex: 1 1 100% !important;
      width: 100%;
    }
    .cat-hub-filter-pills {
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch !important;
      flex-wrap: nowrap !important;
      padding-bottom: 0.35rem;
    }
    .cat-hub-filter-pill {
      white-space: nowrap;
      flex-shrink: 0;
    }
    .cat-hub-section {
      margin-bottom: 2.25rem !important;
    }
    .cat-hub-pick-body {
      padding: 1.15rem !important;
    }
  }

  /* Responsive Video Embeds (YouTube / Tutorials) */
  .video-container {
    position: relative;
    padding-bottom: 56.25%;
    height: 0;
    overflow: hidden;
    border-radius: var(--radius-lg);
    border: 1px solid var(--border-color);
    box-shadow: var(--shadow-card);
    background: #000;
    margin-bottom: 1.75rem;
  }
  .video-container iframe,
  .video-container object,
  .video-container embed {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    border: 0;
  }

  /* ==========================================================================
     Global Search Modal & Autocomplete Dropdown & Dedicated Search Page
     ========================================================================== */
  mark.search-highlight {
    background: rgba(37, 99, 235, 0.16);
    color: var(--accent);
    padding: 0 0.15rem;
    border-radius: 3px;
    font-weight: 600;
  }

  /* Autocomplete Dropdown on Hero Search */
  .search-autocomplete-dropdown {
    position: absolute;
    top: calc(100% + 8px);
    left: 0;
    right: 0;
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-lg);
    box-shadow: 0 20px 45px -10px rgba(0, 0, 0, 0.2), 0 0 0 1px rgba(0, 0, 0, 0.04);
    max-height: 480px;
    overflow-y: auto;
    z-index: 1000;
    text-align: left;
    padding: 0.5rem;
    backdrop-filter: blur(8px);
  }

  .search-drop-section-label {
    font-size: 0.725rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--text-subtle);
    padding: 0.4rem 0.65rem 0.25rem;
  }

  .search-drop-item {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.65rem 0.75rem;
    border-radius: var(--radius-md);
    text-decoration: none;
    color: var(--text-main);
    transition: background 0.15s ease, transform 0.1s ease;
    cursor: pointer;
  }

  .search-drop-item:hover,
  .search-drop-item.is-active {
    background: var(--bg-muted);
  }

  .search-drop-cat-ico {
    width: 32px;
    height: 32px;
    border-radius: var(--radius-sm);
    background: var(--accent-light);
    color: var(--accent);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .search-drop-tool-icon-wrap {
    width: 32px;
    height: 32px;
    border-radius: var(--radius-sm);
    background: var(--bg-muted);
    border: 1px solid var(--border-color);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    overflow: hidden;
  }

  .search-drop-tool-icon {
    width: 22px;
    height: 22px;
    object-fit: contain;
  }

  .search-drop-tool-icon-fallback {
    font-size: 14px;
  }

  .search-drop-info {
    flex: 1;
    min-width: 0;
  }

  .search-drop-title {
    font-size: 0.925rem;
    font-weight: 600;
    color: var(--text-main);
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    line-height: 1.3;
  }

  .search-drop-cat-pill {
    font-size: 0.7rem;
    color: var(--accent);
    background: var(--accent-light);
    padding: 0.1rem 0.4rem;
    border-radius: var(--radius-full);
    margin-left: 0.4rem;
    font-weight: 600;
  }

  .search-drop-cat-name {
    font-size: 0.775rem;
    color: var(--text-muted);
    font-weight: normal;
    margin-left: 0.35rem;
  }

  .search-drop-sub {
    font-size: 0.8rem;
    color: var(--text-muted);
    line-height: 1.35;
    margin-top: 0.15rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .search-drop-action {
    font-size: 0.8rem;
    color: var(--accent);
    font-weight: 600;
    opacity: 0;
    transform: translateX(-4px);
    transition: all 0.15s ease;
    flex-shrink: 0;
  }

  .search-drop-item:hover .search-drop-action,
  .search-drop-item.is-active .search-drop-action {
    opacity: 1;
    transform: translateX(0);
  }

  .search-drop-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.6rem 0.75rem 0.25rem;
    margin-top: 0.4rem;
    border-top: 1px solid var(--border-color);
    font-size: 0.8rem;
    color: var(--text-subtle);
  }

  .search-drop-all-btn {
    color: var(--accent);
    font-weight: 600;
    text-decoration: none;
  }
  .search-drop-all-btn:hover {
    text-decoration: underline;
  }

  .search-drop-empty {
    padding: 1.75rem 1rem;
    text-align: center;
    color: var(--text-muted);
    font-size: 0.925rem;
  }

  /* ==========================================================================
     Google-Support-Inspired Dedicated Search Page (/search)
     ========================================================================== */
  .gs-search-hero {
    padding: 3.5rem 1.25rem 2.25rem;
    text-align: center;
  }

  .gs-search-inner {
    max-width: 780px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .gs-emblem {
    margin-bottom: 0.75rem;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .gs-greeting {
    font-size: 1.35rem;
    font-weight: 600;
    color: var(--text-main);
    line-height: 1.3;
    margin-bottom: 0.25rem;
    letter-spacing: -0.01em;
  }

  .gs-headline {
    font-size: clamp(1.75rem, 3.8vw, 2.45rem);
    font-weight: 700;
    color: var(--text-main);
    letter-spacing: -0.025em;
    line-height: 1.2;
    margin: 0 0 2rem 0;
  }

  .gs-search-card {
    width: 100%;
    max-width: 720px;
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    border-radius: 24px;
    padding: 1.35rem 1.65rem 1.1rem;
    box-shadow: 0 4px 24px rgba(15, 23, 42, 0.06), 0 1px 4px rgba(15, 23, 42, 0.03);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-height: 118px;
    cursor: text;
    transition: box-shadow 0.2s ease, border-color 0.2s ease;
    text-align: left;
  }

  .gs-search-card:focus-within {
    border-color: rgba(37, 99, 235, 0.45);
    box-shadow: 0 8px 30px rgba(37, 99, 235, 0.1), 0 2px 6px rgba(15, 23, 42, 0.04);
  }

  .gs-search-input-row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    width: 100%;
  }

  .gs-search-input {
    flex: 1;
    min-width: 0;
    border: none;
    background: transparent;
    outline: none;
    font-size: 1.075rem;
    color: var(--text-main);
    font-family: inherit;
    line-height: 1.5;
    padding: 0.15rem 0;
  }

  .gs-search-input::placeholder {
    color: var(--text-muted);
    opacity: 0.85;
  }

  .gs-search-clear {
    background: var(--bg-muted);
    border: none;
    cursor: pointer;
    color: var(--text-muted);
    width: 28px;
    height: 28px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: all 0.15s ease;
  }

  .gs-search-clear:hover {
    background: var(--border-color);
    color: var(--text-main);
  }

  /* Common Issues / Needs Section Below Search Card */
  .gs-common-wrap {
    margin-top: 2.25rem;
    width: 100%;
    text-align: center;
  }

  .gs-common-title {
    font-size: 0.925rem;
    font-weight: 500;
    color: var(--text-main);
    margin-bottom: 1.25rem;
  }

  .gs-pills-pyramid {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.75rem;
  }

  .gs-pills-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    flex-wrap: wrap;
  }

  .gs-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.65rem;
    padding: 0.7rem 1.35rem;
    border-radius: var(--radius-sm);
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
    color: var(--text-main);
    font-size: 0.9rem;
    font-weight: 500;
    font-family: inherit;
    cursor: pointer;
    transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
  }

  .gs-pill:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 16px rgba(15, 23, 42, 0.08);
    border-color: var(--accent);
    color: var(--accent);
  }

  .gs-pill-ico {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 0.85rem;
    flex-shrink: 0;
  }

  .gs-explore-btn {
    margin-top: 1.5rem;
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    background: transparent;
    border: none;
    color: var(--text-main);
    font-size: 0.9rem;
    font-weight: 500;
    font-family: inherit;
    cursor: pointer;
    padding: 0.45rem 0.9rem;
    border-radius: var(--radius-full);
    transition: background 0.15s ease, color 0.15s ease;
  }

  .gs-explore-btn:hover {
    background: var(--bg-muted);
    color: var(--accent);
  }

  .gs-topics-drawer {
    margin-top: 1.25rem;
    padding: 1.5rem;
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-card);
    text-align: left;
  }

  .gs-topics-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    justify-content: center;
  }

  .gs-topic-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.4rem 0.85rem;
    border-radius: var(--radius-full);
    background: var(--bg-body);
    border: 1px solid var(--border-color);
    color: var(--text-main);
    font-size: 0.825rem;
    font-weight: 500;
    font-family: inherit;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .gs-topic-chip:hover {
    border-color: var(--accent);
    color: var(--accent);
    background: var(--accent-light);
  }

  .gs-topic-count {
    font-size: 0.7rem;
    color: var(--text-subtle);
    background: var(--bg-surface);
    padding: 0.05rem 0.4rem;
    border-radius: var(--radius-full);
    border: 1px solid var(--border-color);
  }

  .gs-results-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 1rem;
    margin: 0.5rem 0 1.25rem;
    padding-bottom: 0.75rem;
    border-bottom: 1px solid var(--border-color);
  }

  /* Category Spotlight Banner on Search Page */
  .search-cat-banner {
    display: flex;
    align-items: center;
    gap: 1.25rem;
    background: linear-gradient(135deg, var(--bg-surface) 0%, var(--bg-muted) 100%);
    border: 1px solid var(--accent);
    border-radius: var(--radius-lg);
    padding: 1.25rem 1.5rem;
    margin: 2rem 0;
    box-shadow: 0 4px 16px rgba(37, 99, 235, 0.08);
  }
  .search-cat-banner-icon {
    width: 48px;
    height: 48px;
    border-radius: var(--radius-md);
    background: var(--accent-light);
    color: var(--accent);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .search-cat-banner-content {
    flex: 1;
    min-width: 0;
  }
  .search-cat-banner-subtitle {
    font-size: 0.725rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--accent);
    margin-bottom: 0.15rem;
  }
  .search-cat-banner-title {
    font-size: 1.15rem;
    font-weight: 700;
    color: var(--text-main);
    margin: 0 0 0.25rem 0;
  }
  .search-cat-banner-desc {
    font-size: 0.85rem;
    color: var(--text-muted);
    margin: 0;
    line-height: 1.4;
  }
  .search-cat-banner-btn {
    white-space: nowrap;
    flex-shrink: 0;
  }

  /* Search Page Tool Cards Grid */
  .search-results-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 1.25rem;
    margin: 1.5rem 0 3rem;
  }

  .search-tool-card {
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-lg);
    padding: 1.25rem;
    box-shadow: var(--shadow-card);
    display: flex;
    flex-direction: column;
    transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
  }
  .search-tool-card:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-lg);
    border-color: var(--accent);
  }

  .search-card-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.75rem;
    margin-bottom: 0.75rem;
  }
  .search-card-title-group {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    min-width: 0;
  }
  .search-card-icon-box {
    width: 36px;
    height: 36px;
    border-radius: var(--radius-sm);
    background: var(--bg-muted);
    border: 1px solid var(--border-color);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    overflow: hidden;
  }
  .search-card-icon {
    width: 26px;
    height: 26px;
    object-fit: contain;
  }
  .search-card-name {
    font-size: 1.05rem;
    font-weight: 700;
    margin: 0;
    line-height: 1.25;
  }
  .search-card-name a {
    color: var(--text-main);
    text-decoration: none;
  }
  .search-card-name a:hover {
    color: var(--accent);
  }
  .search-card-cat-link {
    font-size: 0.75rem;
    color: var(--text-muted);
    text-decoration: none;
  }
  .search-card-cat-link:hover {
    color: var(--accent);
    text-decoration: underline;
  }

  .search-card-desc {
    font-size: 0.875rem;
    color: var(--text-muted);
    line-height: 1.5;
    margin: 0 0 1rem 0;
    flex: 1;
  }

  .search-card-tags {
    display: flex;
    gap: 0.35rem;
    flex-wrap: wrap;
    margin-bottom: 1rem;
  }
  .search-card-tag {
    font-size: 0.7rem;
    padding: 0.15rem 0.45rem;
    border-radius: var(--radius-full);
    background: var(--bg-muted);
    border: 1px solid var(--border-color);
    color: var(--text-subtle);
    cursor: pointer;
    transition: all 0.15s ease;
  }
  .search-card-tag:hover {
    background: var(--accent-light);
    color: var(--accent);
    border-color: var(--accent);
  }

  .search-card-actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding-top: 0.75rem;
    border-top: 1px solid var(--border-color);
  }
  .search-card-details-btn {
    font-weight: 600;
    font-size: 0.825rem;
  }
  .search-card-ext-btn {
    font-size: 0.8rem;
    color: var(--text-muted);
    text-decoration: none;
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
  }
  .search-card-ext-btn:hover {
    color: var(--accent);
  }

  .search-empty-state {
    text-align: center;
    padding: 4rem 1.5rem;
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-card);
  }
  .search-empty-icon {
    font-size: 3rem;
    margin-bottom: 1rem;
  }
  .search-empty-title {
    font-size: 1.35rem;
    font-weight: 700;
    margin-bottom: 0.5rem;
  }
  .search-empty-desc {
    color: var(--text-muted);
    font-size: 0.95rem;
    max-width: 480px;
    margin: 0 auto 1.5rem;
  }
  .search-empty-actions {
    display: flex;
    gap: 0.75rem;
    justify-content: center;
    flex-wrap: wrap;
  }
  .search-tag-pill {
    display: inline-block;
    padding: 0.15rem 0.25rem;
    margin: 0.15rem 0.25rem;
    border-radius: 0;
    background: transparent;
    border: none;
    color: var(--text-muted);
    font-size: 0.825rem;
    font-weight: 600;
    text-decoration: none;
  }
  .search-tag-pill:hover {
    color: var(--accent);
    text-decoration: underline;
  }

  /* Header Quick Search Button */
  .header-search-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.4rem 0.75rem;
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-sm);
    color: var(--text-muted);
    font-size: 0.85rem;
    cursor: pointer;
    transition: all 0.15s ease;
    font-family: inherit;
  }
  .header-search-btn:hover {
    border-color: var(--accent);
    color: var(--text-main);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  }
  .header-search-icon {
    display: inline-flex;
    color: var(--accent);
  }
  .header-search-icon svg {
    width: 15px;
    height: 15px;
  }
  .header-search-label {
    font-size: 0.825rem;
  }
  .header-search-kbd {
    font-size: 0.7rem;
    padding: 0.1rem 0.35rem;
    border-radius: 4px;
    background: var(--bg-muted);
    border: 1px solid var(--border-color);
    color: var(--text-subtle);
    line-height: 1;
  }

  @media (max-width: 768px) {
    .search-cat-banner {
      flex-direction: column;
      text-align: center;
      gap: 0.75rem;
    }
    .search-cat-banner-btn {
      width: 100%;
    }
    .search-results-grid {
      grid-template-columns: 1fr;
    }
    .search-modal-backdrop {
      padding: 1.5rem 0.75rem 0.75rem;
    }
    .search-modal-box {
      max-height: 85vh;
    }
  }

  .stack-print-brand-header,
  .stack-print-footer,
  .stack-col-print-pricing {
    display: none;
  }

  @media print {
    @page {
      size: portrait;
      margin: 16mm;
    }

    .left-nav-rail,
    .site-header,
    .mobile-bottom-nav,
    .mobile-nav-modal,
    .pre-footer-cta,
    .site-footer,
    #stackbot-wrap,
    .stack-header-actions,
    .stack-col-actions,
    .mini-hero-breadcrumbs,
    .mini-hero-actions,
    .tool-page-sidebar,
    .blog-sidebar {
      display: none !important;
    }

    .tool-page-layout,
    .blog-layout {
      display: block !important;
      padding-bottom: 0 !important;
    }

    .mini-hero {
      padding: 0 0 0.85rem !important;
      margin-bottom: 0.85rem !important;
      border-bottom: 1px solid #e2e8f0 !important;
    }

    .mini-hero-icon-box {
      background: #eff6ff !important;
      color: #2563eb !important;
      border-color: #bfdbfe !important;
      box-shadow: none !important;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .stack-print-brand-header {
      display: flex !important;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 0.75rem;
      margin-bottom: 0.75rem;
      border-bottom: 1px solid #e2e8f0;
    }

    .stack-print-brand-left {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }

    .stack-print-brand-logo {
      display: inline-flex;
      align-items: center;
      color: #2563eb;
    }

    .stack-print-brand-name {
      font-size: 1.05rem;
      font-weight: 800;
      color: #0f172a;
      letter-spacing: -0.02em;
    }

    .stack-print-date {
      font-size: 0.8rem;
      color: #64748b;
      font-weight: 500;
    }

    .stack-howto-callout {
      background: #eff6ff !important;
      border: 1px solid #bfdbfe !important;
      border-radius: 8px !important;
      padding: 0.75rem 1rem !important;
      color: #1e3a8a !important;
      margin-bottom: 1rem !important;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
      break-inside: avoid;
    }

    .stack-col-print-pricing {
      display: table-cell !important;
      text-align: right;
      white-space: nowrap;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .stack-retention-notice {
      background: #f8fafc !important;
      border: 1px solid #e2e8f0 !important;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
      break-inside: avoid;
    }

    .stack-print-footer {
      display: flex !important;
      align-items: center;
      justify-content: space-between;
      margin-top: 2rem;
      padding-top: 0.85rem;
      border-top: 1px solid #e2e8f0;
      font-size: 0.8rem;
      color: #64748b;
    }

    .stack-print-footer a {
      color: #2563eb !important;
      text-decoration: underline !important;
      font-weight: 500;
    }

    body,
    .main-content,
    .app-shell {
      margin: 0 !important;
      padding: 0 !important;
      background: #ffffff !important;
    }

    .stack-page-card {
      border: none !important;
      box-shadow: none !important;
      padding: 0 !important;
    }

    .stack-table tr {
      break-inside: avoid;
    }

    .stack-print-url {
      display: block;
      font-size: 0.78rem;
      color: #475569;
      font-weight: 400;
      margin-top: 0.15rem;
    }
  }

  /* Pure CSS FAQ Accordion on Tool Pages */
  .tool-faq-accordion {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    margin: 1rem 0 1.5rem;
  }
  .tool-faq-item {
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-md);
    overflow: hidden;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
  }
  .tool-faq-item[open] {
    border-color: var(--accent);
    box-shadow: var(--shadow-sm, 0 1px 4px rgba(0, 0, 0, 0.05));
  }
  .tool-faq-item summary {
    list-style: none;
    cursor: pointer;
    padding: 0.9rem 1.1rem;
    font-weight: 600;
    color: var(--text-main);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    user-select: none;
  }
  .tool-faq-item summary::-webkit-details-marker {
    display: none;
  }
  .tool-faq-item summary::after {
    content: '+';
    font-size: 1.25rem;
    font-weight: 400;
    line-height: 1;
    color: var(--accent);
    flex-shrink: 0;
    transition: transform 0.2s ease;
  }
  .tool-faq-item[open] summary::after {
    content: '−';
  }
  .tool-faq-answer {
    padding: 0 1.1rem 1rem;
    color: var(--text-muted);
    line-height: 1.6;
    border-top: 1px solid var(--border-color);
  }
  .tool-faq-answer p {
    margin: 0.75rem 0 0;
  }

  /* Legal Pages (Privacy & Terms) Card Layout */
  .legal-page-section {
    padding: 0;
  }
  .legal-updated {
    font-size: 0.85rem;
    color: var(--text-muted);
    text-align: right;
    margin: 1.25rem 0 0;
  }
  .legal-filter-bar {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-start;
    gap: 0.5rem;
    margin: 0 0 1.25rem;
  }
  .legal-filter-btn {
    cursor: pointer;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-color);
    background: var(--bg-surface);
    color: var(--text-muted);
    padding: 0.45rem 0.9rem;
    font-size: 0.825rem;
    font-weight: 500;
    transition: border-color 0.15s ease, background 0.15s ease, color 0.15s ease;
  }
  .legal-filter-btn:hover {
    border-color: var(--accent);
    color: var(--text-main);
  }
  .legal-filter-btn.is-active {
    background: var(--accent);
    border-color: var(--accent);
    color: #ffffff;
    font-weight: 600;
  }
  .legal-cards-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 1.15rem;
  }
  .legal-card {
    background: var(--bg-surface);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-lg);
    padding: 1.5rem 1.75rem;
    box-shadow: var(--shadow-card);
  }
  .legal-card-header {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-bottom: 0.85rem;
  }
  .legal-card-header h2 {
    margin: 0 !important;
    padding: 0 !important;
    border: none !important;
    font-size: 1.2rem;
    line-height: 1.3;
  }
  .legal-card-num {
    width: 1.85rem;
    height: 1.85rem;
    border-radius: var(--radius-md);
    background: var(--accent-light, rgba(37, 99, 235, 0.1));
    color: var(--accent);
    font-weight: 700;
    font-size: 0.9rem;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .legal-card p:last-child,
  .legal-card ul:last-child,
  .legal-card ol:last-child {
    margin-bottom: 0;
  }
  @media (max-width: 640px) {
    .legal-cards-grid {
      grid-template-columns: 1fr;
    }
    .legal-card {
      padding: 1.25rem;
    }
  }

  /* Sidebar Resources 2-Column Widget */
  .sidebar-resources-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.65rem 0.75rem;
  }
  .sidebar-resource-link {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    color: var(--text-main);
    text-decoration: none;
    font-size: 0.875rem;
    font-weight: 500;
    padding: 0.2rem 0;
    transition: color 0.15s ease;
  }
  .sidebar-resource-link svg {
    width: 16px;
    height: 16px;
    color: var(--text-muted);
    flex-shrink: 0;
    transition: color 0.15s ease;
  }
  .sidebar-resource-link:hover {
    color: var(--accent);
  }
  .sidebar-resource-link:hover svg {
    color: var(--accent);
  }
`;

function getMinifiedBaseCss() {
  return BASE_CSS
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,>~])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
}

module.exports = {
  BASE_CSS,
  getMinifiedBaseCss
};


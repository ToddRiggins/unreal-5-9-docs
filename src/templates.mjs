import fs from 'node:fs';
import path from 'node:path';
import { SITE, SECTIONS, SECTION_BY_ID, LEARNING_PATHS, HOME_FEATURES_59, SITE_STATS, HOME_QUICK_LINKS, COVERAGE_GAPS, SOURCES } from './site.config.mjs';

const ICON_DIR = 'node_modules/lucide-static/icons';
const iconCache = new Map();
export function icon(name, cls = 'icon') {
  const key = name + '|' + cls;
  if (iconCache.has(key)) return iconCache.get(key);
  let file = name;
  if (!fs.existsSync(path.join(ICON_DIR, file + '.svg'))) file = 'circle';
  let raw = fs.readFileSync(path.join(ICON_DIR, file + '.svg'), 'utf8');
  const inner = raw.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').trim();
  const out = `<svg class="${cls}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
  iconCache.set(key, out);
  return out;
}

export function esc(s = '') {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function brandMark() {
  return `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 4.5v8.2C5 16.6 7.9 20 12 20s7-3.4 7-7.3V4.5" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="M9.2 8.2v4.4c0 1.6.9 2.7 2.3 3.2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity=".72"/><circle cx="18.4" cy="5.1" r="1.7" fill="currentColor"/></svg>`;
}

const SITE_ORIGIN = SITE.siteUrl || 'https://toddriggins.github.io/unreal-5-9-docs';
const BASE_PATH = SITE.basePath || '/unreal-5-9-docs/';

// SEO + social preview + PWA tags shared by every generated page.
// canonical: site-relative path such as "" (home), "dist/docs/start/overview/", "dist/api/".
export function seoTags({ title, description, canonical = '', ogType = 'website', prefix = './', noindex = false }) {
  const fullTitle = title === SITE.name ? SITE.title : `${title} — ${SITE.name}`;
  const desc = description || SITE.description;
  const url = `${SITE_ORIGIN}/${canonical}`;
  const image = `${SITE_ORIGIN}/dist/assets/img/og-card.png`;
  return `<link rel="canonical" href="${esc(url)}">
${noindex ? '<meta name="robots" content="noindex">\n' : ''}<meta property="og:site_name" content="${esc(SITE.name)}">
<meta property="og:type" content="${ogType}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Unreal Engine 5.9 Docs — a clean, searchable field manual">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(fullTitle)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${image}">
<link rel="manifest" href="${BASE_PATH}manifest.webmanifest">
<link rel="apple-touch-icon" href="${prefix}assets/img/icon-192.png">`;
}

export function head({ title, description, prefix = './', page = 'home', extraHead = '', canonical = '', ogType = 'website', noindex = false }) {
  const fullTitle = title === SITE.name ? SITE.title : `${title} — ${SITE.name}`;
  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description || SITE.description)}">
<meta name="theme-color" content="#060916">
${seoTags({ title, description, canonical, ogType, prefix, noindex })}
<link rel="icon" type="image/svg+xml" href="${prefix}assets/favicon.svg">
<link rel="alternate" type="application/rss+xml" title="Unreal Engine 5.9 Docs — News &amp; Updates" href="/unreal-5-9-docs/feed.xml">
<script>try{var t=localStorage.getItem('ue59-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t;}catch(e){}</script>
<link rel="preload" href="${prefix}fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${prefix}fonts/space-grotesk-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${prefix}assets/css/site.css">
${extraHead}
</head>
<body data-page="${page}" data-root="${prefix}">
<a class="skip-link" href="#main">Skip to content</a>`;
}

export function topbar({ prefix = './', active = '', page = 'home' }) {
  const link = (key, label, href) => `<a class="top-link${active === key ? ' active' : ''}" href="${prefix}${href}">${label}</a>`;
  return `<header class="topbar">
  <div class="topbar-inner">
    <button class="icon-btn nav-toggle" id="nav-toggle" aria-label="Open documentation navigation" aria-controls="sidebar" aria-expanded="false">${icon('menu')}</button>
    <a class="brand" href="${prefix}index.html" aria-label="${SITE.name} home">
      <span class="brand-mark">${brandMark()}</span>
      <span class="brand-text">Unreal 5.9 <small>Docs</small></span>
    </a>
    <span class="version-pill" title="Version 5.9.0, released December 10, 2026"><span class="dot"></span>v${SITE.version} · Dec 10, 2026</span>
    <nav class="top-links" aria-label="Primary">
      ${link('docs', 'Documentation', page === 'doc' ? '' : 'docs/start/overview/')}
      ${link('classes', 'Browse Class &amp; Module Reference', 'api/classes/')}
      ${link('api', 'API Explorer', 'api/')}
      ${link('learn', 'Learning Paths', 'learn/')}
      ${link('release', "What's New", 'docs/release/whats-new-5-9/')}
      ${link('history', 'News &amp; History', 'history/')}
    </nav>
    <div class="topbar-actions">
      <button class="search-trigger" type="button" data-search-open aria-label="Search documentation and API">
        ${icon('search', 'icon')}<span>Search docs, API…</span><kbd>Ctrl K</kbd>
      </button>
      <button class="icon-btn theme-toggle" type="button" id="theme-toggle" aria-label="Toggle color theme" title="Toggle dark / light theme">
        ${icon('sun', 'icon icon-sun')}${icon('moon', 'icon icon-moon')}
      </button>
    </div>
  </div>
</header>`;
}

export function sidebar({ prefix = '../../', pagesBySection, currentSlug = '', openSection = 'start', active = 'docs' }) {
  const sections = SECTIONS.map(sec => {
    const pages = pagesBySection[sec.id] || [];
    const isActive = pages.some(p => p.slug === currentSlug);
    const open = isActive || sec.id === openSection || sec.id === 'start';
    return `<details class="nav-section accent-${sec.accent}" data-nav-section="${sec.id}"${open ? ' open' : ''}>
      <summary>
        <span class="nav-ico">${icon(sec.icon)}</span>
        <span class="nav-label">${esc(sec.title)}</span>
        <span class="nav-count">${pages.length}</span>
        ${icon('chevron-right', 'icon nav-chevron')}
      </summary>
      <ul class="nav-pages">
        ${pages.map(p => `<li><a class="nav-link${p.slug === currentSlug ? ' active' : ''}" href="${prefix}docs/${p.slug}/" data-slug="${p.slug}">${esc(p.navTitle || p.title)}<span class="read-dot" aria-hidden="true"></span></a></li>`).join('\n        ')}
      </ul>
    </details>`;
  }).join('\n');
  return `<aside class="sidebar" id="sidebar" aria-label="Documentation navigation">
  <div class="sidebar-head">
    <span class="sidebar-title">Documentation</span>
    <button class="icon-btn sidebar-close" id="sidebar-close" aria-label="Close navigation">${icon('x')}</button>
  </div>
  <div class="sidebar-search">
    ${icon('search')}
    <input class="sidebar-filter" id="sidebar-filter" type="search" placeholder="Filter ${pagesBySection ? Object.values(pagesBySection).flat().length : ''} guides…" aria-label="Filter navigation" autocomplete="off">
  </div>
  <nav aria-label="Guides">
    ${sections}
  </nav>
  <div class="sidebar-foot">
    <strong>Unreal Engine 5.9.0</strong>
    <p>Released December 10, 2026. Built from Epic’s 5.9 docs, release notes, and the locally installed engine.</p>
    <a href="${prefix}docs/reference/sources-and-gaps/">Sources &amp; coverage gaps ${icon('arrow-up-right', 'icon icon-sm')}</a>
    <a class="sidebar-foot-history" href="${prefix}history/">${icon('newspaper', 'icon icon-sm')} News &amp; update history</a>
  </div>
</aside>
<div class="sidebar-scrim" id="sidebar-scrim"></div>`;
}

export function footer({ prefix = './' }) {
  return `<footer class="site-footer">
  <div class="footer-inner">
    <div class="footer-brand">
      <a class="brand" href="${prefix}index.html"><span class="brand-mark">${brandMark()}</span><span class="brand-text">Unreal 5.9 <small>Docs</small></span></a>
      <p>A clean, colorful, searchable field manual for Unreal Engine 5.9 — editor, Blueprints, C++, rendering, animation, audio, UI, world building, and shipping.</p>
    </div>
    <div class="footer-col">
      <h4>Learn</h4>
      <ul>
        <li><a href="${prefix}docs/start/overview/">Start here</a></li>
        <li><a href="${prefix}learn/">Learning paths</a></li>
        <li><a href="${prefix}docs/release/whats-new-5-9/">What’s new in 5.9</a></li>
        <li><a href="${prefix}docs/blueprints/overview/">Blueprints</a></li>
        <li><a href="${prefix}docs/cpp/getting-started/">C++ programming</a></li>
      </ul>
    </div>
    <div class="footer-col">
      <h4>Explore</h4>
      <ul>
        <li><a href="${prefix}api/classes/">Class &amp; Module Reference</a></li>
        <li><a href="${prefix}api/">API Explorer (64k symbols)</a></li>
        <li><a href="${prefix}docs/editor/unreal-assistant-mcp/">Unreal Assistant &amp; MCP</a></li>
        <li><a href="${prefix}docs/rendering/lumen/">Lumen &amp; Nanite</a></li>
        <li><a href="${prefix}docs/gameplay/enhanced-input/">Enhanced Input</a></li>
        <li><a href="${prefix}docs/build/packaging/">Packaging &amp; shipping</a></li>
      </ul>
    </div>
    <div class="footer-col">
      <h4>Reference</h4>
      <ul>
        <li><a href="${prefix}docs/reference/shortcuts/">Shortcuts</a></li>
        <li><a href="${prefix}docs/reference/cvar-console-finder/">CVar &amp; Command Finder</a></li>
        <li><a href="${prefix}docs/reference/console-commands-cvars/">Console commands</a></li>
        <li><a href="${prefix}docs/reference/glossary/">Glossary</a></li>
        <li><a href="${prefix}docs/reference/sources-and-gaps/">Sources &amp; gaps</a></li>
        <li><a href="${prefix}history/">News &amp; update history</a></li>
        <li><a href="${prefix}search/">Search</a></li>
        <li><a href="${prefix}llms.txt">llms.txt (AI index)</a> · <a href="${prefix}llms-full.txt">Full</a></li>
        <li><a href="${prefix}feed.xml">RSS Feed</a></li>
        <li><a href="https://github.com/ToddRiggins/unreal-5-9-docs" target="_blank" rel="noopener noreferrer">GitHub</a></li>
      </ul>
    </div>
  </div>
  <div class="footer-bottom">
    <p>Unofficial community documentation for Unreal Engine 5.9. Unreal Engine is a trademark of Epic Games, Inc. Not affiliated with or endorsed by Epic Games.</p>
    <p>Version 5.9.0 · Built December 2026 · <a href="${prefix}history/">News &amp; history</a> · <a href="${prefix}feed.xml">RSS</a> · <a href="${prefix}llms.txt">llms.txt</a> · <a href="${prefix}llms-full.txt">llms-full.txt</a> · <a href="https://github.com/ToddRiggins/unreal-5-9-docs" target="_blank" rel="noopener noreferrer">GitHub</a></p>
  </div>
</footer>`;
}

export function paletteAndLightbox({ prefix = './' }) {
  return `<div class="palette-overlay" id="palette-overlay" role="dialog" aria-modal="true" aria-label="Search documentation">
  <div class="palette" role="combobox" aria-expanded="true" aria-haspopup="listbox">
    <div class="palette-input-row">
      ${icon('search')}
      <input class="palette-input" id="palette-input" type="text" placeholder="Search guides, headings, C++ classes…" autocomplete="off" spellcheck="false" aria-controls="palette-results" aria-label="Search query">
      <kbd class="palette-esc">Esc</kbd>
    </div>
    <div class="palette-filters" role="tablist" aria-label="Filter results">
      <button class="pf-btn active" data-palette-filter="all" role="tab" aria-selected="true">All</button>
      <button class="pf-btn" data-palette-filter="docs" role="tab" aria-selected="false">Guides</button>
      <button class="pf-btn" data-palette-filter="api" role="tab" aria-selected="false">API <span class="pf-count">64k</span></button>
      <span class="palette-hint">↑↓ navigate · ↵ open · Ctrl K</span>
    </div>
    <div class="palette-results" id="palette-results" role="listbox"></div>
    <div class="palette-foot">
      <span><kbd>↑</kbd><kbd>↓</kbd> select</span><span><kbd>↵</kbd> open</span><span><kbd>Esc</kbd> close</span>
      <span class="spacer"></span>
      <a href="${prefix}search/" style="color:inherit">Open full search page →</a>
    </div>
  </div>
</div>
<div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Image preview">
  <button class="lb-close" type="button" id="lightbox-close" aria-label="Close image preview">${icon('x')}</button>
  <img alt="">
</div>`;
}

export function heroArt() {
  return `<svg viewBox="0 0 600 560" role="img" aria-label="Illustration of an Unreal Engine 5.9 editor window with Blueprint nodes, C++ code, and a 5.9 orb">
  <defs>
    <linearGradient id="ha-orb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5ee7ff"/><stop offset=".45" stop-color="#7c6cff"/><stop offset=".8" stop-color="#f055a5"/><stop offset="1" stop-color="#ffb454"/></linearGradient>
    <linearGradient id="ha-card" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#18264d"/><stop offset="1" stop-color="#0b1228"/></linearGradient>
    <linearGradient id="ha-line" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#f055a5"/></linearGradient>
    <radialGradient id="ha-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#6d5cff" stop-opacity=".55"/><stop offset="1" stop-color="#6d5cff" stop-opacity="0"/></radialGradient>
    <filter id="ha-shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="18" stdDeviation="16" flood-color="#02040c" flood-opacity=".55"/></filter>
    <filter id="ha-blur"><feGaussianBlur stdDeviation="22"/></filter>
  </defs>
  <circle cx="310" cy="270" r="250" fill="url(#ha-glow)"/>
  <g opacity=".55" stroke="#8fb3ff" fill="none">
    <ellipse cx="310" cy="278" rx="238" ry="108" stroke-opacity=".25" stroke-dasharray="3 8" transform="rotate(-18 310 278)"/>
    <ellipse cx="310" cy="278" rx="212" ry="86" stroke-opacity=".2" transform="rotate(24 310 278)"/>
    <circle cx="310" cy="274" r="150" stroke-opacity=".16"/>
    <circle cx="310" cy="274" r="188" stroke-opacity=".1" stroke-dasharray="1 10"/>
  </g>
  <!-- central orb -->
  <g filter="url(#ha-shadow)">
    <circle cx="310" cy="272" r="112" fill="#0a1024" stroke="url(#ha-orb)" stroke-width="2.5"/>
    <circle cx="310" cy="272" r="94" fill="url(#ha-orb)"/>
    <circle cx="310" cy="272" r="94" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1"/>
    <ellipse cx="284" cy="230" rx="48" ry="24" fill="#fff" opacity=".22" transform="rotate(-28 284 230)"/>
  </g>
  <text x="310" y="262" text-anchor="middle" font-family="Space Grotesk, Inter, sans-serif" font-weight="700" font-size="18" fill="#06101f" opacity=".8" letter-spacing="3">UNREAL</text>
  <text x="310" y="316" text-anchor="middle" font-family="Space Grotesk, Inter, sans-serif" font-weight="700" font-size="66" fill="#06101f" letter-spacing="-3">5.9</text>
  <circle cx="404" cy="200" r="9" fill="#22d3ee" stroke="#06101f" stroke-width="3"/>
  <circle cx="210" cy="343" r="7" fill="#f055a5" stroke="#06101f" stroke-width="3"/>
  <!-- Blueprint card -->
  <g class="float-a" filter="url(#ha-shadow)">
    <rect x="18" y="62" width="246" height="172" rx="18" fill="url(#ha-card)" stroke="#9db8ff" stroke-opacity=".24"/>
    <rect x="18" y="62" width="246" height="38" rx="18" fill="#fff" fill-opacity=".05"/>
    <circle cx="40" cy="81" r="5" fill="#22d3ee"/><circle cx="56" cy="81" r="5" fill="#8b5cf6"/><circle cx="72" cy="81" r="5" fill="#f055a5"/>
    <text x="88" y="86" font-family="JetBrains Mono, monospace" font-size="11" fill="#b9c8e8">BP_Door.uasset</text>
    <rect x="36" y="116" width="86" height="30" rx="8" fill="#2b1b4a" stroke="#b48cff" stroke-opacity=".55"/>
    <circle cx="48" cy="131" r="5" fill="#f055a5"/><text x="58" y="135" font-family="Inter, sans-serif" font-size="10.5" fill="#e8ecff">On Interact</text>
    <rect x="148" y="152" width="98" height="30" rx="8" fill="#0d2d45" stroke="#5ee7ff" stroke-opacity=".55"/>
    <circle cx="160" cy="167" r="5" fill="#22d3ee"/><text x="170" y="171" font-family="Inter, sans-serif" font-size="10.5" fill="#e8ecff">Open Door</text>
    <rect x="48" y="190" width="76" height="24" rx="7" fill="#152a35" stroke="#2dd4a0" stroke-opacity=".5"/>
    <text x="60" y="206" font-family="Inter, sans-serif" font-size="9.5" fill="#c7f5e5">Play Sound</text>
    <path d="M122 131 C142 131 128 167 148 167" fill="none" stroke="url(#ha-line)" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M197 182 C197 200 160 196 124 200" fill="none" stroke="#2dd4a0" stroke-opacity=".8" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="1 6"/>
  </g>
  <!-- Code card -->
  <g class="float-b" filter="url(#ha-shadow)">
    <rect x="363" y="106" width="224" height="178" rx="18" fill="url(#ha-card)" stroke="#9db8ff" stroke-opacity=".24"/>
    <rect x="363" y="106" width="224" height="36" rx="18" fill="#fff" fill-opacity=".05"/>
    <text x="382" y="129" font-family="JetBrains Mono, monospace" font-size="11" fill="#b9c8e8">Interactable.h</text>
    <circle cx="566" cy="124" r="4" fill="#2dd4a0"/>
    <text x="381" y="164" font-family="JetBrains Mono, monospace" font-size="10.4" fill="#c792ea">UCLASS<tspan fill="#ffcb6b">(Blueprintable)</tspan></text>
    <text x="381" y="181" font-family="JetBrains Mono, monospace" font-size="10.4" fill="#82aaff">class <tspan fill="#ffcb6b">AInteractable</tspan> : <tspan fill="#ffcb6b">AActor</tspan></text>
    <text x="381" y="198" font-family="JetBrains Mono, monospace" font-size="10.4" fill="#63718f">// 5.9 · C++ + Blueprint</text>
    <text x="381" y="218" font-family="JetBrains Mono, monospace" font-size="10.4" fill="#ffcb6b">UFUNCTION<tspan fill="#d7e0f4">(BlueprintCallable)</tspan></text>
    <text x="381" y="235" font-family="JetBrains Mono, monospace" font-size="10.4" fill="#82aaff">void <tspan fill="#a5e075">Interact</tspan><tspan fill="#d7e0f4">(APawn* By);</tspan></text>
    <text x="381" y="260" font-family="JetBrains Mono, monospace" font-size="10.4" fill="#63718f">// UHT writes the glue code</text>
  </g>
  <!-- PIE / timeline card -->
  <g class="float-c" filter="url(#ha-shadow)">
    <rect x="118" y="410" width="366" height="92" rx="18" fill="url(#ha-card)" stroke="#9db8ff" stroke-opacity=".24"/>
    <circle cx="150" cy="442" r="16" fill="#22d3ee" fill-opacity=".16" stroke="#22d3ee" stroke-opacity=".5"/>
    <path d="M145 435 L158 442 L145 449 Z" fill="#5ee7ff"/>
    <text x="178" y="439" font-family="Inter, sans-serif" font-weight="700" font-size="12.5" fill="#eef2ff">Play In Editor</text>
    <text x="178" y="454" font-family="JetBrains Mono, monospace" font-size="10" fill="#8fa0c6">60 fps · Lumen · Nanite · 5.9</text>
    <g transform="translate(178 468)">
      <rect x="0" y="0" width="280" height="6" rx="3" fill="#243354"/>
      <rect x="0" y="0" width="184" height="6" rx="3" fill="url(#ha-line)"/>
      <circle cx="184" cy="3" r="5" fill="#fff" stroke="#8b5cf6" stroke-width="2.5"/>
      <rect x="0" y="13" width="58" height="4" rx="2" fill="#34476e"/><rect x="66" y="13" width="94" height="4" rx="2" fill="#34476e"/><rect x="168" y="13" width="42" height="4" rx="2" fill="#34476e"/><rect x="218" y="13" width="62" height="4" rx="2" fill="#2d3f65"/>
    </g>
  </g>
  <!-- floating pills -->
  <g class="float-b">
    <rect x="398" y="42" width="180" height="34" rx="17" fill="#0f1a37" stroke="#5ee7ff" stroke-opacity=".38"/>
    <circle cx="418" cy="59" r="4" fill="#2dd4a0"/>
    <text x="430" y="63" font-family="Inter, sans-serif" font-size="11.5" font-weight="650" fill="#dce6ff">UE 5.9.0 · Released</text>
  </g>
  <g class="float-a">
    <rect x="20" y="330" width="138" height="32" rx="16" fill="#1a1236" stroke="#f055a5" stroke-opacity=".4"/>
    <text x="38" y="351" font-family="JetBrains Mono, monospace" font-size="10.5" fill="#ffbfe4">WebGPU · Wasm</text>
  </g>
  <g class="float-c">
    <rect x="438" y="330" width="144" height="32" rx="16" fill="#0e2530" stroke="#2dd4a0" stroke-opacity=".4"/>
    <text x="456" y="351" font-family="JetBrains Mono, monospace" font-size="10.5" fill="#a7f3d8">Lumen · Nanite</text>
  </g>
</svg>`;
}

export function codeWindow(filename, codeHtml) {
  return `<div class="code-window"><div class="cw-head"><span class="cw-dot"></span><span class="cw-dot"></span><span class="cw-dot"></span><span class="cw-name">${esc(filename)}</span></div><pre>${codeHtml}</pre></div>`;
}

export function homePage({ pagesBySection, pageCount, newsRailHtml = '', classCount = 71, moduleCount = 14 }) {
  const sectionCards = SECTIONS.map(sec => {
    const pages = pagesBySection[sec.id] || [];
    return `<a class="section-card accent-${sec.accent}" href="docs/${sec.id}/${pages[0]?.fileSlug || ''}/">
      <span class="sc-icon">${icon(sec.icon, 'icon icon-lg')}</span>
      <h3>${esc(sec.title)}</h3>
      <p>${esc(sec.description)}</p>
      <span class="sc-foot"><span>Explore ${esc(sec.short)} ${icon('arrow-right', 'icon icon-sm')}</span><span class="count">${pages.length} guide${pages.length === 1 ? '' : 's'}</span></span>
    </a>`;
  }).join('\n');

  const features = HOME_FEATURES_59.map(f => `<a class="feature-card accent-${f.accent}" href="${f.href}">
    <div class="fc-top"><span class="fc-icon">${icon(f.icon, 'icon icon-lg')}</span><span class="fc-tag">${esc(f.tag)}</span></div>
    <h4>${esc(f.title)}</h4><p>${esc(f.text)}</p>
    <span class="fc-link">Read the guide ${icon('arrow-right', 'icon icon-sm')}</span>
  </a>`).join('\n');

  const quick = HOME_QUICK_LINKS.map(q => `<a class="quick-card accent-${q.accent}" href="${q.href}">
    <span class="q-icon">${icon(q.icon, 'icon icon-lg')}</span>
    <span><strong>${esc(q.title)}</strong><span>${esc(q.text)}</span></span>
    ${icon('arrow-right', 'icon q-arrow')}
  </a>`).join('\n');

  const paths = LEARNING_PATHS.map(p => `<a class="path-card accent-${p.accent}" href="learn/#${p.id}">
    <div class="path-top"><span class="path-icon">${icon(p.icon, 'icon icon-lg')}</span><span class="path-duration">${esc(p.duration)}</span></div>
    <h3>${esc(p.title)}</h3><p>${esc(p.description)}</p>
    <span class="path-meta"><span>${p.steps.length} steps</span><span>View path ${icon('arrow-right', 'icon icon-sm')}</span></span>
  </a>`).join('\n');

  const stats = `<div class="hero-stats">${SITE_STATS.map(s => `<div class="hero-stat"><b>${esc(s.dynamicPageCount ? String(pageCount) : s.value)}</b><span>${esc(s.label)}</span></div>`).join('')}</div>`;

  const codeHtml = `<span class="c-cm">// Interactable.h — expose one C++ function to Blueprints</span>
<span class="c-kw">UCLASS</span>(Blueprintable)
<span class="c-kw">class</span> <span class="c-ty">AInteractable</span> : <span class="c-kw">public</span> <span class="c-ty">AActor</span>
{
    GENERATED_BODY()
<span class="c-kw">public</span>:
    <span class="c-kw">UFUNCTION</span>(BlueprintCallable, Category=<span class="c-str">"Interaction"</span>)
    <span class="c-kw">void</span> <span class="c-fn">Interact</span>(APawn* By);
};`;

  return `${head({ title: SITE.name, description: SITE.description, prefix: './', page: 'home', canonical: '' })}
${topbar({ prefix: './', active: 'home', page: 'home' })}
<div class="page-shell" style="padding-top:0">
<main id="main" class="main">
<section class="hero">
  <div class="hero-inner">
    <div class="hero-copy">
      <div class="eyebrow">
        <span class="hero-pill"><span class="pulse"></span> Unreal Engine 5.9.0 · Released Dec 10, 2026</span>
        <span class="hero-pill hot">${icon('sparkles', 'icon icon-sm')} ${pageCount} guides · 64k API symbols</span>
      </div>
      <h1>Master <span class="grad">Unreal Engine 5.9</span>, from first graph to final build.</h1>
      <p class="lede">A complete, clean, searchable field manual for the editor, Blueprints, C++, rendering, animation, audio, UI, world building, and everything new in 5.9 — built from Epic’s official docs and the engine on this machine.</p>
      <button class="hero-search" type="button" data-search-open>
        ${icon('search')}<span>Search the editor, Blueprints, C++, API, 5.9 features…</span><kbd>Ctrl K</kbd><span class="go">Search ${icon('arrow-right', 'icon icon-sm')}</span>
      </button>
      <div class="hero-actions">
        <a class="btn btn-primary btn-lg" href="docs/start/overview/">${icon('rocket', 'icon')} Start learning</a>
        <a class="btn btn-ghost btn-lg" href="api/">${icon('braces', 'icon')} Explore the API</a>
        <a class="btn btn-ghost btn-lg" href="docs/release/whats-new-5-9/">${icon('sparkles', 'icon')} What’s new in 5.9</a>
      </div>
      ${stats}
    </div>
    <div class="hero-visual">
      <div class="hero-art">${heroArt()}</div>
      <div class="hero-ai-notice" role="note" aria-label="Warning: AI-generated documentation">
        <div class="hero-ai-notice-title">${icon('alert-triangle', 'icon')}<strong>AI-generated documentation</strong></div>
        <p>These docs were researched and written with the help of AI. They're checked against Epic's official Unreal Engine 5.9 documentation, but some details may still be wrong or out of date. Double-check anything critical against the <a href="https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5-9-documentation">official docs</a>, and use Report Outdated if you spot a mistake.</p>
      </div>
    </div>
  </div>
</section>

<div class="home-layout${newsRailHtml ? ' has-news' : ''}">
<div class="home-wrap">
  <section class="home-section" id="browse">
    <div class="home-section-head">
      <div>
        <span class="kicker accent-cyan">${icon('compass', 'icon icon-sm')} Browse the manual</span>
        <h2>Everything, organized the way you build.</h2>
        <p>${pageCount} deep-dive guides arranged across ${SECTIONS.length} sections. Every page pairs concepts with Blueprint steps and Unreal C++.</p>
      </div>
      <a class="more" href="docs/start/overview/">Start here ${icon('arrow-right', 'icon icon-sm')}</a>
    </div>
    <div class="section-cards">${sectionCards}</div>
  </section>

  <section class="home-section" id="release59">
    <div class="home-section-head">
      <div>
        <span class="kicker accent-fuchsia">${icon('sparkles', 'icon icon-sm')} Unreal Engine 5.9 · December 10, 2026</span>
        <h2>More of your workflow, inside the editor.</h2>
        <p>5.9 focuses on AI-assisted iteration, expanded Python automation, web export, and new animation and rendering tools.</p>
      </div>
      <a class="more" href="docs/release/whats-new-5-9/">Full 5.9 breakdown ${icon('arrow-right', 'icon icon-sm')}</a>
    </div>
    <div class="release-feature">
      <div class="rf-copy">
        <span class="eyebrow">Headline release</span>
        <h3>Unreal Assistant, Unreal MCP, and Unreal Canvas</h3>
        <p>Connect your preferred coding agent to the editor, let it inspect scenes and profile performance, automate production with wider Python APIs, and generate concept art, images, and meshes inside the editor.</p>
        <ul class="rf-list">
          <li>${icon('bot', 'icon')} <span><strong>Unreal Assistant</strong> connects Claude Code, Codex, Cursor, OpenCode, or Antigravity to the editor with deep links to edited assets.</span></li>
          <li>${icon('plug', 'icon')} <span><strong>Unreal MCP</strong> launches automatically, survives restarts, and adds toolsets for rendering, profiling, debugging, gameplay testing, and level building.</span></li>
          <li>${icon('globe', 'icon')} <span><strong>Web export</strong> ships WebAssembly + WebGPU builds — experimental, source build + C++ project, Chrome first.</span></li>
          <li>${icon('blend', 'icon')} <span><strong>Gaussian Splats</strong>, <strong>Retain Polygons</strong> quads, <strong>Lore</strong> version control, and the <strong>Unreal Animation Framework</strong> headline the rest.</span></li>
        </ul>
        <div class="hero-actions" style="margin-top:4px">
          <a class="btn btn-primary" href="docs/release/whats-new-5-9/">Read what’s new ${icon('arrow-right', 'icon icon-sm')}</a>
          <a class="btn btn-ghost" href="docs/release/upgrade-5-8-to-5-9/">5.8 → 5.9 Checklist</a>
        </div>
      </div>
      <div class="rf-media tall"><img src="media/release-04.png" alt="External AI agents connected to Unreal Editor in Unreal Engine 5.9" loading="lazy"></div>
    </div>
    <div class="feature-grid">${features}</div>
  </section>

  <section class="home-section" id="quick">
    <div class="home-section-head">
      <div>
        <span class="kicker accent-emerald">${icon('zap', 'icon icon-sm')} Jump back in</span>
        <h2>Popular guides</h2>
        <p>The pages developers reach for most often.</p>
      </div>
    </div>
    <div class="quick-grid">${quick}</div>
  </section>

  <section class="home-section" id="paths">
    <div class="home-section-head">
      <div>
        <span class="kicker accent-orange">${icon('route', 'icon icon-sm')} Learning paths</span>
        <h2>Pick a route. Track your progress.</h2>
        <p>Curated sequences with checkable steps. Your progress is saved in this browser.</p>
      </div>
      <a class="more" href="docs/start/learning-paths/">Interactive progress tracker ${icon('arrow-right', 'icon icon-sm')}</a>
    </div>
    <div class="path-grid">${paths}</div>
  </section>

  <section class="home-section" id="api">
    <div class="api-banner">
      <div>
        <span class="kicker accent-cyan" style="display:inline-flex;align-items:center;gap:7px;font-size:11.5px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--cyan);margin-bottom:8px">${icon('braces', 'icon icon-sm')} C++ API Explorer</span>
        <h3>64,000+ engine symbols. Zero guesswork.</h3>
        <p>Search classes, structs, enums, and interfaces parsed from the UE 5.9 headers installed on this machine — with a curated tour of the classes you actually use first.</p>
        <div class="hero-actions" style="margin-top:0">
          <a class="btn btn-primary" href="api/classes/">${icon('book-open', 'icon')} Class &amp; Module Reference</a>
          <a class="btn btn-outline" href="api/">${icon('search', 'icon')} Search 64k API Explorer</a>
          <a class="btn btn-outline" href="docs/reference/understanding-engine-symbols/">${icon('layers', 'icon')} 64k Symbols Explained</a>
        </div>
        <div class="api-stats">
          <div><b>${classCount}</b><span>friendly class guides</span></div>
          <div><b>64,355</b><span>indexed symbols</span></div>
          <div><b>${moduleCount}</b><span>major modules</span></div>
        </div>
      </div>
      ${codeWindow('Interactable.h', codeHtml)}
    </div>
  </section>

  <section class="home-section" id="built">
    <div class="home-section-head">
      <div>
        <span class="kicker accent-violet">${icon('shield-check', 'icon icon-sm')} How this manual is built</span>
        <h2>Thorough, sourced, and honest about gaps.</h2>
        <p>Research comes from Epic’s official 5.9 documentation and release notes, plus the locally installed Unreal Engine 5.9.0 build. If something could not be verified, we say so.</p>
      </div>
      <a class="more" href="docs/reference/sources-and-gaps/">Read sources &amp; gaps ${icon('arrow-right', 'icon icon-sm')}</a>
    </div>
    <div class="transparency">
      <div class="truth-card accent-cyan"><span class="t-icon">${icon('library', 'icon icon-lg')}</span><h4>Primary sources first</h4><p>Every guide links to the Epic documentation pages and release notes it was built from. 5.9-specific facts are checked against the official release notes and local build 61469031.</p></div>
      <div class="truth-card accent-fuchsia"><span class="t-icon">${icon('microscope', 'icon icon-lg')}</span><h4>Local engine as ground truth</h4><p>The C++ API index is parsed from the 5.9 headers in your install, including plugin classes such as Enhanced Input, GAS, Niagara, and StateTree.</p></div>
      <div class="truth-card accent-amber"><span class="t-icon">${icon('circle-help', 'icon icon-lg')}</span><h4>Explicit “can’t find information”</h4><p>Where official 5.9 documentation was unavailable or silent — for example some experimental features — pages mark the gap instead of guessing.</p></div>
    </div>
  </section>
</div>
${newsRailHtml}
</div>

${footer({ prefix: './' })}
</div>
${paletteAndLightbox({ prefix: './' })}
<script defer src="./assets/js/site.js"></script>
</body>
</html>`;
}

export function docPage({ page, contentHtml, tocHtml, sidebarHtml, footerHtml, navHtml, paletteHtml, prefix, prev, next, section, relatedSources = [] }) {
  const accent = section?.accent || 'cyan';
  return `${head({ title: page.title, description: page.description, prefix, page: 'doc', extraHead: '', canonical: `dist/docs/${page.slug}/`, ogType: 'article' })}
${topbar({ prefix, active: 'docs', page: 'doc' })}
<div class="page-shell" style="padding-top:0">
<div class="app-layout">
${sidebarHtml}
<div class="docs-main">
<div class="reading-progress"><span id="reading-progress-bar"></span></div>
<div class="doc-layout">
<article class="doc accent-${accent}" data-slug="${page.slug}">
  <nav class="breadcrumbs" aria-label="Breadcrumb">
    <a href="${prefix}index.html">Docs</a>${icon('chevron-right', 'icon sep')}
    <a href="${prefix}docs/${page.sectionHref || section.id}/">${esc(section.title)}</a>${icon('chevron-right', 'icon sep')}
    <span class="current">${esc(page.title)}</span>
  </nav>
  <header class="doc-header">
    <div class="doc-eyebrow">${icon(section.icon)} ${esc(section.title)}${page.badge ? ` · ${esc(page.badge)}` : ''}</div>
    <h1>${esc(page.title)}</h1>
    <p class="lead">${esc(page.description)}</p>
    <div class="doc-meta">
      <span>${icon('clock')} ${page.readingTime} min read</span>
      <span>${icon('file-text')} ${page.wordCount.toLocaleString()} words</span>
      ${page.level ? `<span class="meta-pill">${esc(page.level)}</span>` : ''}
      ${page.updated ? `<span>${icon('calendar')} Updated ${esc(page.updated)}</span>` : ''}
      <button class="copy-md-btn" type="button" data-copy-md="${prefix}raw/${page.section}/${page.fileSlug}.md" title="Copy this guide as clean Markdown for AI tools">${icon('copy', 'icon icon-sm')} <span>Copy as Markdown</span></button>
      <button class="copy-md-btn report-btn" type="button" data-report-open data-guide-title="${esc(page.title)}" data-guide-url="${SITE_ORIGIN}/dist/docs/${page.slug}/" title="Report outdated info or suggest an edit for this guide" aria-haspopup="dialog">${icon('message-square-warning', 'icon icon-sm')} <span>Report / Suggest</span></button>
      <button class="read-state-btn" type="button" data-mark-read="${page.slug}">${icon('circle-check', 'icon icon-sm')} <span>Mark as read</span></button>
    </div>
  </header>
  <div class="prose" id="doc-content">
${contentHtml}
  </div>
  <div class="doc-footer">
    ${page.tags?.length ? `<div class="doc-tags"><span class="label">Tags</span>${page.tags.map(t => `<span class="tag-chip">${esc(t)}</span>`).join('')}</div>` : ''}
    ${relatedSources.length ? `<div class="source-box"><h4>${icon('book-open', 'icon icon-sm')} Official sources for this guide</h4><ul>${relatedSources.map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${icon('external-link', 'icon icon-sm')} ${esc(s.title)} — Epic Developer Community</a></li>`).join('')}</ul></div>` : ''}
    ${navHtml}
  </div>
</article>
<aside class="toc" aria-label="On this page">
  <div class="toc-title">${icon('list', 'icon icon-sm')} On this page</div>
  ${tocHtml}
  <div class="toc-progress">
    <strong>Reading progress</strong>
    <span id="toc-progress-label">0%</span>
    <div class="bar"><i id="toc-progress-bar"></i></div>
  </div>
</aside>
</div>
</div>
</div>
${footerHtml}
</div>
${paletteHtml}
${reportModal()}
<script defer src="${prefix}assets/js/site.js"></script>
</body>
</html>`;
}


// Report Outdated Info / Suggest an Edit modal (one per guide page).
export function reportModal() {
  return `<div class="report-overlay" id="report-overlay" hidden>
  <div class="report-modal" role="dialog" aria-modal="true" aria-labelledby="report-title" aria-describedby="report-guide">
    <div class="report-head">
      <div>
        <h2 id="report-title">Report outdated info or suggest an edit</h2>
        <p class="report-guide" id="report-guide">Guide: <strong data-report-guide-title></strong></p>
      </div>
      <button class="report-close" type="button" data-report-close aria-label="Close dialog">${icon('x')}</button>
    </div>
    <div class="report-tabs" role="tablist" aria-label="Report type">
      <button class="report-tab active" type="button" role="tab" id="report-tab-outdated" aria-selected="true" aria-controls="report-panel-outdated" data-report-mode="outdated">${icon('flag', 'icon icon-sm')} Report Outdated Info</button>
      <button class="report-tab" type="button" role="tab" id="report-tab-edit" aria-selected="false" aria-controls="report-panel-edit" data-report-mode="edit" tabindex="-1">${icon('pencil-line', 'icon icon-sm')} Suggest an Edit</button>
    </div>
    <form class="report-form" data-report-form novalidate>
      <div class="report-panel" role="tabpanel" id="report-panel-outdated" aria-labelledby="report-tab-outdated" data-report-panel="outdated">
        <label class="report-label" for="report-outdated-what">What info on this page is outdated? <span class="report-req" aria-hidden="true">*</span></label>
        <textarea class="report-input" id="report-outdated-what" data-report-field="outdatedWhat" rows="3" required aria-required="true" aria-describedby="report-err-outdatedWhat" placeholder="Quote or describe the outdated text and where it appears on the page."></textarea>
        <p class="report-error" id="report-err-outdatedWhat" data-report-error="outdatedWhat" hidden>Please describe what info on this page is outdated.</p>
        <label class="report-label" for="report-outdated-where">Where is the updated info located? (URL or official source) <span class="report-req" aria-hidden="true">*</span></label>
        <textarea class="report-input" id="report-outdated-where" data-report-field="outdatedWhere" rows="2" required aria-required="true" aria-describedby="report-err-outdatedWhere" placeholder="Paste a URL, or name the official source (for example, the UE 5.9 release notes section)."></textarea>
        <p class="report-error" id="report-err-outdatedWhere" data-report-error="outdatedWhere" hidden>Please say where the updated info is located.</p>
      </div>
      <div class="report-panel" role="tabpanel" id="report-panel-edit" aria-labelledby="report-tab-edit" data-report-panel="edit" hidden>
        <label class="report-label" for="report-edit-what">What edit are you suggesting? <span class="report-req" aria-hidden="true">*</span></label>
        <textarea class="report-input" id="report-edit-what" data-report-field="editWhat" rows="3" required aria-required="true" aria-describedby="report-err-editWhat" placeholder="Describe the change, and include the suggested wording if you have it."></textarea>
        <p class="report-error" id="report-err-editWhat" data-report-error="editWhat" hidden>Please describe the edit you are suggesting.</p>
        <label class="report-label" for="report-edit-why">Why is this edit needed? <span class="report-req" aria-hidden="true">*</span></label>
        <textarea class="report-input" id="report-edit-why" data-report-field="editWhy" rows="2" required aria-required="true" aria-describedby="report-err-editWhy" placeholder="Explain why the edit is needed (for example, it is unclear, incorrect, or missing a step)."></textarea>
        <p class="report-error" id="report-err-editWhy" data-report-error="editWhy" hidden>Please explain why this edit is needed.</p>
      </div>
      <p class="report-note">${icon('external-link', 'icon icon-sm')} <span>Submitting opens a pre-filled GitHub issue in a new tab. Issues are public on the <a href="https://github.com/ToddRiggins/unreal-5-9-docs/issues" target="_blank" rel="noopener noreferrer">GitHub repository</a>, and posting one requires a GitHub account.</span></p>
      <div class="report-actions">
        <button class="report-cancel" type="button" data-report-close>Cancel</button>
        <button class="report-submit" type="submit" data-report-submit>${icon('external-link', 'icon icon-sm')} <span>Continue to GitHub Issue</span></button>
      </div>
    </form>
  </div>
</div>`;
}

export function homeFooter() { return footer({ prefix: './' }); }


// ---------- Class & Module Reference (dist/api/classes/) ----------
export function classRefIndexPage({ classes, modules, categories }) {
  const prefix = '../../';
  const totalFns = classes.reduce((n, c) => n + c.functions.length, 0);
  const modNames = Array.from(new Set(classes.map(c => c.module))).sort();
  const classNameSet = new Set(classes.map(c => c.name));

  const catPills = categories.map((cat, idx) => {
    const count = cat.id === 'all' ? classes.length : classes.filter(c => c.categoryId === cat.id).length;
    return `<button class="cref-pill${idx === 0 ? ' active' : ''}" type="button" data-cref-cat="${esc(cat.id)}">${esc(cat.label)} <span>${count}</span></button>`;
  }).join('');

  const cards = classes.map(c => {
    const fnNames = c.functions.map(f => f.name).join(' ');
    const searchBlob = `${c.name} ${c.module} ${c.category} ${c.oneLiner} ${fnNames}`.toLowerCase();
    return `<a class="cref-card accent-${c.accent}" href="${esc(c.name)}/" data-cref-card data-cat="${esc(c.categoryId)}" data-mod="${esc(c.module)}" data-q="${esc(searchBlob)}">
      <div class="cref-card-top">
        <span class="cref-class-name">${esc(c.name)}</span>
        <span class="cref-mod-badge">${esc(c.module)}</span>
      </div>
      <p class="cref-one-liner">${esc(c.oneLiner)}</p>
      <div class="cref-card-foot">
        <span class="cref-cat-tag">${esc(c.category)}</span>
        <span class="cref-fn-count">${icon('code-2', 'icon icon-sm')} ${c.functions.length} functions</span>
      </div>
    </a>`;
  }).join('\n');

  const modCards = modules.map(m => {
    const links = m.keyClasses.map(cn => {
      if (classNameSet.has(cn)) {
        return `<a class="cref-mod-link" href="${esc(cn)}/">${esc(cn)}</a>`;
      }
      return `<a class="cref-mod-link cref-mod-link-api" href="../#class=${encodeURIComponent(cn)}" title="View in 64k API Explorer">${esc(cn)}</a>`;
    }).join('');
    return `<article class="cref-mod-card accent-${m.accent}" id="module-${esc(m.name)}">
      <div class="cref-mod-head">
        <h3>${esc(m.name)}</h3>
        <span class="cref-area-pill">${esc(m.area)}</span>
      </div>
      <p class="cref-mod-summary">${esc(m.summary)}</p>
      <div class="cref-mod-build"><code>PublicDependencyModuleNames.Add("${esc(m.buildCs)}");</code></div>
      <p class="cref-mod-when"><strong>When to add:</strong> ${esc(m.whenToAdd)}</p>
      <div class="cref-mod-classes">${links}</div>
    </article>`;
  }).join('\n');

  return `${head({
    title: 'UE 5.9 Class & Module Reference',
    description: 'Unity/Godot-style plain-English guides for the core Unreal Engine 5.9 C++ classes and modules — with verified signatures, parameter notes, Blueprint equivalents, and game-style C++ snippets.',
    prefix,
    page: 'api',
    canonical: 'dist/api/classes/',
  })}
<body data-page="class-ref" data-root="${prefix}" class="no-sidebar">
<a class="skip-link" href="#main">Skip to content</a>
${topbar({ prefix, active: 'classes', page: 'classes' })}
<div class="page-shell" style="padding-top:0">
<main id="main" class="main">
<section class="page-hero">
  <div class="page-hero-inner">
    <div class="eyebrow">${icon('book-open', 'icon icon-sm')} Class &amp; Module Reference · UE 5.9</div>
    <h1>Core UE 5.9 classes, explained like a game manual.</h1>
    <p>Plain-English descriptions, when-to-use comparisons, verified <code>#include</code> paths, Blueprint node names, and game-style C++ code snippets for the classes you actually use every day.</p>
    <div class="hero-actions" style="margin-top:16px">
      <a class="btn btn-outline btn-sm" href="../">${icon('search', 'icon icon-sm')} Search all 64,355 symbols</a>
      <a class="btn btn-outline btn-sm" href="../../docs/reference/understanding-engine-symbols/">${icon('layers', 'icon icon-sm')} What are the 64,000 engine symbols?</a>
    </div>
    <div class="hero-stats">
      <div class="hero-stat"><b>${classes.length}</b><span>core classes</span></div>
      <div class="hero-stat"><b>${totalFns}</b><span>documented functions &amp; snippets</span></div>
      <div class="hero-stat"><b>${modules.length}</b><span>major UE 5.9 modules</span></div>
      <div class="hero-stat"><b>5.9.0</b><span>verified local headers</span></div>
    </div>
  </div>
</section>

<div class="page-wrap">
  <div class="cref-toolbar">
    <div class="cref-search-wrap">
      ${icon('search', 'icon')}
      <input class="cref-search" id="cref-search" data-cref-search type="search" placeholder="Filter classes or functions (e.g. AActor, LineTrace, SetTimer, FVector, EnhancedInput)…" autocomplete="off" spellcheck="false" aria-label="Filter core classes">
    </div>
    <select class="cref-select" id="cref-mod" data-cref-mod aria-label="Filter by module">
      <option value="all">All modules</option>
      ${modNames.map(m => `<option value="${esc(m)}">${esc(m)}</option>`).join('')}
    </select>
  </div>

  <div class="cref-pills" role="tablist" aria-label="Filter classes by category">
    ${catPills}
  </div>

  <div class="cref-count-bar">
    <span id="cref-count">Showing ${classes.length} of ${classes.length} classes</span>
    <a class="cref-inline-link" href="#modules">Jump to Major Modules (${modules.length}) ${icon('arrow-down', 'icon icon-sm')}</a>
  </div>

  <div class="cref-grid" id="cref-grid">
${cards}
  </div>
  <div class="cref-empty" id="cref-empty" hidden>
    <strong>No core classes match that filter.</strong>
    <p>Try a shorter query, clear the category filter, or <a href="../">search all 64,355 engine symbols in the API Explorer</a>.</p>
  </div>

  <section class="cref-modules-section" id="modules">
    <div class="cref-section-head">
      <div>
        <span class="kicker accent-violet">${icon('boxes', 'icon icon-sm')} Engine Architecture</span>
        <h2>Major UE 5.9 Modules Overview</h2>
        <p>Every Unreal C++ class lives in a module. Here are ${modules.length} modules used by game programmers, describing what each one does and the exact name to add in your <code>.Build.cs</code> file.</p>
      </div>
      <a class="btn btn-outline btn-sm" href="../../docs/reference/understanding-engine-symbols/">Read 64k Symbols Guide ${icon('arrow-right', 'icon icon-sm')}</a>
    </div>
    <div class="cref-mod-grid">
${modCards}
    </div>
  </section>
</div>
</main>
${footer({ prefix })}
</div>
${paletteAndLightbox({ prefix })}
<script defer src="${prefix}assets/js/site.js"></script>
<script>
(function(){
  const input = document.querySelector('[data-cref-search]');
  const modSel = document.querySelector('[data-cref-mod]');
  const pills = Array.from(document.querySelectorAll('[data-cref-cat]'));
  const cards = Array.from(document.querySelectorAll('[data-cref-card]'));
  const countEl = document.getElementById('cref-count');
  const emptyEl = document.getElementById('cref-empty');
  let activeCat = 'all';
  function apply(){
    const q = (input.value || '').trim().toLowerCase();
    const mod = modSel.value || 'all';
    let shown = 0;
    for (const c of cards) {
      const okCat = activeCat === 'all' || c.dataset.cat === activeCat;
      const okMod = mod === 'all' || c.dataset.mod === mod;
      const okQ = !q || (c.dataset.q || '').includes(q);
      const vis = okCat && okMod && okQ;
      c.hidden = !vis;
      if (vis) shown++;
    }
    countEl.textContent = 'Showing ' + shown + ' of ' + cards.length + ' classes';
    emptyEl.hidden = shown > 0;
  }
  input.addEventListener('input', apply);
  modSel.addEventListener('change', apply);
  for (const p of pills) {
    p.addEventListener('click', () => {
      activeCat = p.dataset.crefCat;
      for (const x of pills) x.classList.toggle('active', x === p);
      apply();
    });
  }
})();
</script>
</body>
</html>`;
}

export function classRefDetailPage({ cls, classByName, renderCode }) {
  const prefix = '../../../';
  const slugifyFn = (s) => 'fn-' + s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

  const inheritNodes = [...(cls.inherits || []), cls.name].map((name, idx, arr) => {
    const isSelf = idx === arr.length - 1;
    if (isSelf) return `<span class="cref-chain-self">${esc(name)}</span>`;
    if (classByName.has(name)) return `<a class="cref-chain-link" href="../${esc(name)}/">${esc(name)}</a>`;
    return `<a class="cref-chain-link cref-chain-api" href="../../#class=${encodeURIComponent(name)}">${esc(name)}</a>`;
  }).join(` <span class="cref-chain-sep">→</span> `);

  const childNodes = (cls.children || []).length
    ? `<div class="cref-children"><span class="cref-meta-label">Documented subclasses:</span> ${cls.children.map(ch =>
        classByName.has(ch)
          ? `<a class="cref-chain-link" href="../${esc(ch)}/">${esc(ch)}</a>`
          : `<a class="cref-chain-link cref-chain-api" href="../../#class=${encodeURIComponent(ch)}">${esc(ch)}</a>`
      ).join(' ')}</div>`
    : '';

  const propsHtml = (cls.properties && cls.properties.length) ? `
  <section class="cref-block" id="properties">
    <h2>Key Properties</h2>
    <div class="cref-prop-list">
      ${cls.properties.map(p => `<div class="cref-prop-row">
        <div class="cref-prop-head"><code>${esc(p.name)}</code> <span class="cref-prop-type">${esc(p.type)}</span></div>
        <p>${esc(p.desc)}</p>
      </div>`).join('')}
    </div>
  </section>` : '';

  const lifecycleHtml = (cls.lifecycle && cls.lifecycle.length) ? `
  <section class="cref-block" id="lifecycle">
    <h2>Key Lifecycle Events</h2>
    <div class="cref-prop-list">
      ${cls.lifecycle.map(ev => `<div class="cref-prop-row">
        <div class="cref-prop-head"><code>${esc(ev.name)}</code></div>
        <p>${esc(ev.desc)}</p>
      </div>`).join('')}
    </div>
  </section>` : '';

  const functionsHtml = cls.functions.map(fn => {
    const id = slugifyFn(fn.name);
    const paramsHtml = (fn.params && fn.params.length) ? `
      <div class="cref-fn-params">
        <h4>Parameters</h4>
        <ul>${fn.params.map(([pn, pd]) => `<li><code>${esc(pn)}</code> — ${esc(pd)}</li>`).join('')}</ul>
      </div>` : '';
    const bpHtml = fn.blueprint ? `<div class="cref-fn-bp">${icon('workflow', 'icon icon-sm')} <strong>Blueprint node:</strong> <span>${esc(fn.blueprint)}</span></div>` : '';
    const gotchaHtml = fn.gotcha ? `<div class="cref-fn-gotcha">${icon('alert-triangle', 'icon icon-sm')} <div><strong>Gotcha:</strong> ${esc(fn.gotcha)}</div></div>` : '';
    const codeHtml = renderCode(fn.snippet, 'cpp', fn.snippetTitle || fn.name);
    return `<article class="cref-fn-card" id="${esc(id)}">
      <div class="cref-fn-head">
        <h3>${esc(fn.name)}</h3>
        <a class="cref-fn-anchor" href="#${esc(id)}" aria-label="Link to ${esc(fn.name)}">#</a>
      </div>
      <div class="cref-fn-sig"><code>${esc(fn.signature)}</code></div>
      <p class="cref-fn-summary">${esc(fn.summary)}</p>
      ${paramsHtml}
      ${bpHtml}
      ${gotchaHtml}
      <div class="cref-fn-code">${codeHtml}</div>
    </article>`;
  }).join('\n');

  const relatedHtml = (cls.relatedGuides && cls.relatedGuides.length) ? `
  <section class="cref-block" id="related">
    <h2>Related UE 5.9 Guides</h2>
    <div class="cref-related-links">
      ${cls.relatedGuides.map(g => `<a class="cref-related-chip" href="${prefix}docs/${esc(g.slug)}/">${icon('book-open', 'icon icon-sm')} ${esc(g.title)}</a>`).join('')}
      <a class="cref-related-chip" href="../../#class=${encodeURIComponent(cls.name)}">${icon('braces', 'icon icon-sm')} View ${esc(cls.name)} in 64k API Explorer</a>
      <a class="cref-related-chip" href="${esc(cls.officialUrl)}" target="_blank" rel="noopener noreferrer">${icon('external-link', 'icon icon-sm')} Epic Official 5.9 API</a>
    </div>
  </section>` : '';

  // Related Classes: link c.related entries that have their own class reference page.
  const relatedClassNames = [...new Set((cls.related || []).filter(n => typeof n === 'string' && n !== cls.name && classByName && classByName.has(n)))];
  const relatedClassesHtml = relatedClassNames.length ? `
  <section class="cref-block" id="related-classes">
    <h2>Related Classes</h2>
    <div class="cref-related-links">
      ${relatedClassNames.map(n => {
        const rc = classByName.get(n);
        return `<a class="cref-related-chip cref-related-class-chip" href="../${esc(n)}/" title="${esc(rc.oneLiner || n)}">${icon('braces', 'icon icon-sm')} ${esc(n)} <span class="cref-related-class-module">${esc(rc.module || '')}</span></a>`;
      }).join('')}
    </div>
  </section>` : '';

  const tocItems = [
    { id: 'overview', label: 'Overview & When to Use' },
    ...(cls.properties?.length ? [{ id: 'properties', label: 'Key Properties' }] : []),
    ...(cls.lifecycle?.length ? [{ id: 'lifecycle', label: 'Lifecycle Events' }] : []),
    { id: 'functions', label: `Functions (${cls.functions.length})` },
    ...cls.functions.map(fn => ({ id: slugifyFn(fn.name), label: fn.name, sub: true })),
    ...(relatedClassNames.length ? [{ id: 'related-classes', label: 'Related Classes' }] : []),
    ...(cls.relatedGuides?.length ? [{ id: 'related', label: 'Related Guides' }] : []),
  ];

  const tocHtml = `<ul class="toc-list">${tocItems.map(t => `<li class="${t.sub ? 'toc-h3' : 'toc-h2'}"><a href="#${esc(t.id)}">${esc(t.label)}</a></li>`).join('')}</ul>`;

  return `${head({
    title: `${cls.name} — UE 5.9 Class Reference`,
    description: `${cls.name} (${cls.module}): ${cls.oneLiner} Plain-English overview, verified #include, Blueprint equivalents, and UE 5.9 C++ code snippets.`,
    prefix,
    page: 'api',
    canonical: `dist/api/classes/${cls.name}/`,
    ogType: 'article',
  })}
<body data-page="class-detail" data-root="${prefix}" class="no-sidebar">
<a class="skip-link" href="#main">Skip to content</a>
${topbar({ prefix, active: 'classes', page: 'classes' })}
<div class="page-shell" style="padding-top:0">
<main id="main" class="main">
<div class="doc-layout cref-detail-layout">
<article class="doc accent-${cls.accent}">
  <nav class="breadcrumbs" aria-label="Breadcrumb">
    <a href="${prefix}index.html">Docs</a>${icon('chevron-right', 'icon sep')}
    <a href="../../">API Explorer</a>${icon('chevron-right', 'icon sep')}
    <a href="../">Class Reference</a>${icon('chevron-right', 'icon sep')}
    <span class="current">${esc(cls.name)}</span>
  </nav>

  <header class="doc-header">
    <div class="doc-eyebrow">${icon('braces', 'icon icon-sm')} ${esc(cls.category)} · <a style="text-decoration: underline" href="../index.html#module-${encodeURIComponent(cls.module)}">${esc(cls.module)} Module</a></div>
    <h1>${esc(cls.name)}</h1>
    <p class="lead">${esc(cls.oneLiner)}</p>
    <div class="doc-meta">
      <span class="meta-pill">${esc(cls.kind)}</span>
      <span>${icon('code-2', 'icon icon-sm')} ${cls.functions.length} documented functions</span>
      <button class="copy-md-btn" type="button" data-copy-md="${prefix}raw/classes/${esc(cls.name)}.md" title="Copy this class reference as clean Markdown for AI tools">${icon('copy', 'icon icon-sm')} <span>Copy as Markdown</span></button>
      <button class="copy-md-btn report-btn" type="button" data-report-open data-guide-title="${esc(cls.name)} Class Reference" data-guide-url="${SITE_ORIGIN}/dist/api/classes/${esc(cls.name)}/" title="Report outdated info or suggest an edit" aria-haspopup="dialog">${icon('message-square-warning', 'icon icon-sm')} <span>Report / Suggest</span></button>
    </div>
  </header>

  <section class="cref-meta-strip" aria-label="Class metadata">
    <div class="cref-meta-item">
      <span class="cref-meta-label">Include Header</span>
      <div class="cref-meta-code-row">
        <code>#include "${esc(cls.include)}"</code>
        <button class="cref-copy-mini" type="button" data-copy-text='#include "${esc(cls.include)}"'>Copy</button>
      </div>
    </div>
    <div class="cref-meta-item">
      <span class="cref-meta-label">Module (Build.cs)</span>
      <div class="cref-meta-code-row">
        <code>PublicDependencyModuleNames.Add("${esc(cls.buildCs)}");</code>
        <button class="cref-copy-mini" type="button" data-copy-text='${esc(cls.buildCs)}'>Copy</button>
      </div>
    </div>
    <div class="cref-meta-item cref-meta-wide">
      <span class="cref-meta-label">Inheritance Chain</span>
      <div class="cref-chain">${inheritNodes}</div>
      ${childNodes}
    </div>
  </section>

  <div class="prose" id="doc-content">
    <section class="cref-block" id="overview">
      <h2>Overview</h2>
      <p>${esc(cls.overview)}</p>
      <div class="cref-when-box">
        <div class="cref-when-title">${icon('compass', 'icon icon-sm')} When to use ${esc(cls.name)} vs. sibling classes</div>
        <p>${esc(cls.whenToUse)}</p>
      </div>
    </section>

    ${propsHtml}
    ${lifecycleHtml}

    <section class="cref-block" id="functions">
      <h2>Core Functions &amp; Game Snippets</h2>
      ${functionsHtml}
    </section>

    ${relatedClassesHtml}
    ${relatedHtml}
  </div>

  <div class="doc-footer">
    <div class="cref-back-row">
      <a class="btn btn-outline btn-sm" href="../">${icon('arrow-left', 'icon icon-sm')} Back to Class &amp; Module Reference</a>
      <a class="btn btn-outline btn-sm" href="../../#class=${encodeURIComponent(cls.name)}">${icon('search', 'icon icon-sm')} Open in 64k API Explorer</a>
    </div>
  </div>
</article>

<aside class="toc" aria-label="On this page">
  <div class="toc-title">${icon('list', 'icon icon-sm')} On this page</div>
  ${tocHtml}
</aside>
</div>
</main>
${footer({ prefix })}
</div>
${paletteAndLightbox({ prefix })}
${reportModal()}
<script defer src="${prefix}assets/js/site.js"></script>
<script>
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-copy-text]');
  if (!btn) return;
  const txt = btn.getAttribute('data-copy-text') || '';
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(() => {
      const orig = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = orig; }, 1200);
    }).catch(() => {});
  }
});
</script>
</body>
</html>`;
}

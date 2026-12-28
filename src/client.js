/* Unreal 5.9 Docs — client interactions (no dependencies) */
(function () {
  'use strict';
  const root = document.body.dataset.root || './';
  const page = document.body.dataset.page || '';
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const store = {
    get(key, fallback) { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; } },
    set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* private mode */ } },
  };
  const readStore = {
    all() { const v = store.get('ue59-read', []); return Array.isArray(v) ? v : []; },
    has(slug) { return this.all().includes(slug); },
    toggle(slug) { const a = this.all(); const i = a.indexOf(slug); if (i >= 0) a.splice(i, 1); else a.push(slug); store.set('ue59-read', a); return i < 0; },
  };
  const highlight = (text, query) => {
    const safe = esc(text);
    const terms = (query || '').trim().split(/\s+/).filter((t) => t.length > 1).slice(0, 6);
    if (!terms.length) return safe;
    const re = new RegExp('(' + terms.map(escRe).join('|') + ')', 'ig');
    return safe.replace(re, '<mark>$1</mark>');
  };

  /* ---------- Theme ---------- */
  const themeBtn = $('#theme-toggle');
  if (themeBtn) themeBtn.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('ue59-theme', next); } catch { /* ignore */ }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'light' ? '#f6f7fb' : '#060916');
  });

  /* ---------- Mobile navigation ---------- */
  const navToggle = $('#nav-toggle'), sidebar = $('#sidebar'), navScrim = $('#sidebar-scrim'), navClose = $('#sidebar-close');
  const setNav = (open) => {
    document.body.classList.toggle('nav-open', open);
    if (navToggle) navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  };
  if (navToggle) navToggle.addEventListener('click', () => setNav(!document.body.classList.contains('nav-open')));
  if (navClose) navClose.addEventListener('click', () => setNav(false));
  if (navScrim) navScrim.addEventListener('click', () => setNav(false));
  if (sidebar) sidebar.addEventListener('click', (e) => { if (e.target.closest('a')) setNav(false); });

  /* ---------- Sidebar filter ---------- */
  const filterInput = $('#sidebar-filter');
  if (filterInput) {
    filterInput.addEventListener('input', () => {
      const q = filterInput.value.trim().toLowerCase();
      $$('.nav-section', sidebar).forEach((sec) => {
        const links = $$('.nav-link', sec); let shown = 0;
        links.forEach((a) => { const hit = !q || a.textContent.toLowerCase().includes(q) || sec.querySelector('.nav-label').textContent.toLowerCase().includes(q); a.parentElement.classList.toggle('nav-hidden', !hit); if (hit) shown++; });
        sec.classList.toggle('nav-hidden', q && shown === 0);
        if (q && shown > 0) sec.open = true;
      });
      if (!q) { $$('.nav-section', sidebar).forEach((sec) => { sec.open = sec.dataset.navSection === 'start' || !!sec.querySelector('.nav-link.active'); }); }
    });
  }

  /* ---------- Read state ---------- */
  const syncReadUI = () => {
    $$('.nav-link[data-slug]').forEach((a) => a.classList.toggle('is-read', readStore.has(a.dataset.slug)));
    const btn = $('[data-mark-read]');
    if (btn) {
      const on = readStore.has(btn.dataset.markRead);
      btn.classList.toggle('is-read', on);
      const span = $('span', btn); if (span) span.textContent = on ? 'Read' : 'Mark as read';
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  };
  $$('[data-mark-read]').forEach((btn) => btn.addEventListener('click', () => { readStore.toggle(btn.dataset.markRead); syncReadUI(); }));
  syncReadUI();

  /* ---------- Docs: reading progress + TOC ---------- */
  const article = $('.doc'), prose = $('#doc-content');
  if (article && prose) {
    const bar = $('#reading-progress-bar'), tocBar = $('#toc-progress-bar'), tocLabel = $('#toc-progress-label');
    const tocLinks = $$('[data-toc-link]');
    let ticking = false;
    const update = () => {
      ticking = false;
      const top = prose.getBoundingClientRect().top + window.scrollY;
      const total = Math.max(1, prose.offsetHeight - window.innerHeight * 0.55);
      const pct = Math.min(100, Math.max(0, Math.round(((window.scrollY - top + 120) / total) * 100)));
      if (bar) bar.style.width = pct + '%';
      if (tocBar) tocBar.style.width = pct + '%';
      if (tocLabel) tocLabel.textContent = pct + '% complete';
      // active TOC
      let activeId = null;
      for (const link of tocLinks) {
        const target = document.getElementById(link.dataset.tocLink);
        if (target && target.getBoundingClientRect().top <= 140) activeId = link.dataset.tocLink;
      }
      tocLinks.forEach((l) => l.classList.toggle('active', l.dataset.tocLink === activeId));
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', onScroll); update();
    tocLinks.forEach((l) => l.addEventListener('click', () => { /* smooth scroll handled by CSS */ }));
  }

  /* ---------- Copy code buttons ---------- */
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-copy]'); if (!btn) return;
    const block = btn.closest('.code-block'); const code = block && block.querySelector('code'); if (!code) return;
    const text = code.textContent || '';
    const done = () => { btn.classList.add('copied'); const s = btn.querySelector('span'); if (s) s.textContent = 'Copied!'; setTimeout(() => { btn.classList.remove('copied'); if (s) s.textContent = 'Copy'; }, 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    else fallbackCopy(text, done);
  });
  function fallbackCopy(text, done) {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch { /* ignore */ } document.body.removeChild(ta);
  }

  /* ---------- Tabs ---------- */
  $$('[data-tabs]').forEach((tabs) => {
    const btns = $$('[data-tab-btn]', tabs), panels = $$('[data-tab-panel]', tabs);
    const select = (idx) => {
      btns.forEach((b, i) => b.setAttribute('aria-selected', i === idx ? 'true' : 'false'));
      panels.forEach((p, i) => { if (i === idx) p.removeAttribute('hidden'); else p.setAttribute('hidden', ''); });
    };
    btns.forEach((b, i) => { b.addEventListener('click', () => select(i)); b.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const n = (i + (e.key === 'ArrowRight' ? 1 : btns.length - 1)) % btns.length; btns[n].focus(); select(n); } }); });
  });

  /* ---------- Lightbox ---------- */
  const lightbox = $('#lightbox'), lbImg = lightbox && $('img', lightbox);
  if (lightbox && lbImg) {
    document.addEventListener('click', (e) => {
      const img = e.target.closest('.prose .figure img');
      if (img) { lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt || ''; lightbox.classList.add('open'); document.body.classList.add('palette-open'); }
    });
    const closeLb = () => { lightbox.classList.remove('open'); document.body.classList.remove('palette-open'); lbImg.removeAttribute('src'); };
    lightbox.addEventListener('click', closeLb);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLb(); });
  }

  /* ---------- Command palette ---------- */
  const overlay = $('#palette-overlay'), input = $('#palette-input'), resultsEl = $('#palette-results');
  let index = window.__SEARCH_INDEX__ || { pages: [], api: [] };
  let searchIndexLoaded = Boolean(window.__SEARCH_INDEX__);
  let searchIndexPromise = null;
  function ensureSearchIndex() {
    if (searchIndexLoaded && window.__SEARCH_INDEX__) {
      index = window.__SEARCH_INDEX__;
      return Promise.resolve(index);
    }
    if (searchIndexPromise) return searchIndexPromise;
    searchIndexPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      const searchV = document.body?.dataset?.searchV;
      s.src = root + 'assets/js/search-index.js' + (searchV ? '?v=' + encodeURIComponent(searchV) : '');
      s.async = true;
      s.onload = () => {
        index = window.__SEARCH_INDEX__ || { pages: [], api: [] };
        searchIndexLoaded = true;
        resolve(index);
      };
      s.onerror = () => {
        searchIndexPromise = null;
        reject(new Error('Failed to load search index'));
      };
      document.head.appendChild(s);
    });
    return searchIndexPromise;
  }
  let paletteFilter = 'all', paletteResults = [], paletteActive = 0, lastFocus = null;
  const quickLinks = () => [
    { type: 'Quick link', title: 'Start here', desc: 'How to use this manual and where to begin', href: root + 'docs/start/overview/index.html', icon: 'rocket', accent: 'cyan' },
    { type: 'Quick link', title: "What's new in Unreal Engine 5.9", desc: 'Every headline feature, release-note digest, and upgrade note', href: root + 'docs/release/whats-new-5-9/index.html', icon: 'sparkles', accent: 'fuchsia' },
    { type: 'Quick link', title: 'API Explorer', desc: 'Search 64,000+ C++ classes, structs, enums, and interfaces', href: root + 'api/index.html', icon: 'braces', accent: 'blue' },
    { type: 'Quick link', title: 'Learning paths', desc: 'Four guided routes with progress tracking', href: root + 'learn/index.html', icon: 'route', accent: 'orange' },
    { type: 'Quick link', title: 'Enhanced Input', desc: 'Mapping contexts, actions, modifiers, triggers, C++ and Blueprint', href: root + 'docs/gameplay/enhanced-input/index.html', icon: 'gamepad-2', accent: 'emerald' },
    { type: 'Quick link', title: 'Blueprint language fundamentals', desc: 'Nodes, variables, functions, events, flow control, casting', href: root + 'docs/blueprints/language-fundamentals/index.html', icon: 'workflow', accent: 'amber' },
  ];
  const ICON_BY_ACCENT = { cyan: 'rocket', fuchsia: 'sparkles', violet: 'layout-dashboard', amber: 'workflow', blue: 'braces', emerald: 'gamepad-2', pink: 'aperture', orange: 'clapperboard', teal: 'audio-lines', lime: 'mountain-snow', red: 'package-check', indigo: 'library-big' };
  function scorePage(p, q, terms) {
    const t = p.t.toLowerCase(), d = (p.d || '').toLowerCase(), tags = (p.tags || []).join(' ').toLowerCase(), h = (p.h || []).map((x) => x.t.toLowerCase()).join(' ');
    const x = (p.x || '').toLowerCase();
    let score = 0;
    if (t === q) score += 120; else if (t.startsWith(q)) score += 80; else if (t.includes(q)) score += 55;
    if (tags.includes(q)) score += 28;
    if (d.includes(q)) score += 22;
    if (h.includes(q)) score += 18;
    const cnt = x.split(q).length - 1; if (cnt) score += Math.min(20, 6 + cnt);
    if (terms.length > 1) { let all = true; for (const w of terms) { const hit = (t + ' ' + d + ' ' + tags + ' ' + h + ' ' + x).includes(w); if (!hit) all = false; else score += 3; } if (!all) return 0; }
    return score;
  }
  function searchAll(rawQuery, filter) {
    const q = rawQuery.trim().toLowerCase(); const terms = q.split(/\s+/).filter(Boolean);
    if (!q) {
      let out = [];
      if (filter !== 'api') out = quickLinks().map((x) => ({ ...x }));
      if (filter !== 'docs') out.push(...index.api.slice(0, 6).map(([name, kind, mod, area]) => ({ type: 'API', title: name, desc: kind + ' · ' + mod + ' · ' + area, href: root + 'api/index.html#class=' + encodeURIComponent(name), kind })));
      return out.slice(0, 12);
    }
    let out = [];
    if (filter !== 'api') {
      const docs = index.pages.map((p) => ({ p, s: scorePage(p, q, terms) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, filter === 'docs' ? 18 : 8);
      for (const { p } of docs) {
        let desc = p.d || '';
        const xi = (p.x || '').toLowerCase().indexOf(q);
        if (xi >= 0 && (!desc.toLowerCase().includes(q))) { const start = Math.max(0, xi - 45); desc = (start > 0 ? '…' : '') + p.x.slice(start, xi + q.length + 95).replace(/\s+/g, ' ') + '…'; }
        out.push({ type: p.st || 'Guide', title: p.t, desc, href: root + (p.u || 'docs/' + p.p + '/index.html'), icon: p.i, accent: p.a });
      }
    }
    if (filter !== 'docs') {
      const api = index.api.map((a) => { const n = a[0].toLowerCase(); let s = 0; if (n === q) s = 100; else if (n.startsWith(q)) s = 70; else if (n.includes(q)) s = 45; else if ((a[2] || '').toLowerCase().includes(q)) s = 12; return { a, s }; }).filter((x) => x.s > 0).sort((x, y) => y.s - x.s).slice(0, filter === 'api' ? 20 : 7);
      for (const { a } of api) out.push({ type: 'API · ' + a[3], title: a[0], desc: a[1] + ' · ' + a[2], href: root + 'api/index.html#class=' + encodeURIComponent(a[0]), kind: a[1], api: true });
    }
    return out;
  }
  function renderPalette() {
    if (!resultsEl) return;
    const q = input.value;
    paletteResults = searchAll(q, paletteFilter);
    if (paletteActive >= paletteResults.length) paletteActive = Math.max(0, paletteResults.length - 1);
    if (!searchIndexLoaded && q.trim()) {
      resultsEl.innerHTML = `<div class="p-empty"><strong>Loading search…</strong>Fetching the Unreal 5.9 guide &amp; API index.</div>`;
      return;
    }
    if (!paletteResults.length) {
      resultsEl.innerHTML = `<div class="p-empty"><strong>No matches for “${esc(q)}”</strong>Try a different keyword, or search just guides or just API in the filters above.</div>`;
      return;
    }
    let html = '', lastGroup = '';
    paletteResults.forEach((r, i) => {
      if (r.type !== lastGroup) { html += `<div class="palette-group-label">${esc(q ? r.type.split(' · ')[0] : (i === 0 ? 'Start here' : 'API quick picks'))}</div>`; lastGroup = r.type; }
      const iconName = r.api ? 'braces' : (r.icon || ICON_BY_ACCENT[r.accent] || 'file-text');
      const iconSvg = `<svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>`;
      html += `<a class="p-result${i === paletteActive ? ' active' : ''}" role="option" data-index="${i}" href="${r.href}">
        <span class="pr-icon${r.api ? ' accent-blue' : ' accent-' + (r.accent || 'cyan')}">${r.api ? `<svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1"/><path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/></svg>` : iconSvg}</span>
        <span class="pr-body"><span class="pr-title">${highlight(r.title, q)}${r.kind ? `<span class="pr-kind">${esc(r.kind)}</span>` : ''}</span><span class="pr-desc">${highlight(r.desc || '', q)}</span></span>
        <svg class="icon pr-arrow" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
      </a>`;
    });
    resultsEl.innerHTML = html;
    const act = resultsEl.querySelector('.p-result.active'); if (act) act.scrollIntoView({ block: 'nearest' });
  }
  function openPalette() {
    if (!overlay) return;
    lastFocus = document.activeElement;
    overlay.classList.add('open'); document.body.classList.add('palette-open');
    paletteActive = 0; renderPalette(); setTimeout(() => { input.focus(); input.select(); }, 30);
    if (!searchIndexLoaded) {
      ensureSearchIndex().then(() => { if (overlay.classList.contains('open')) renderPalette(); }).catch(() => {});
    }
  }
  function closePalette() {
    if (!overlay) return; overlay.classList.remove('open'); document.body.classList.remove('palette-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (overlay && input && resultsEl) {
    document.addEventListener('click', (e) => { if (e.target.closest('[data-search-open]')) { e.preventDefault(); openPalette(); } });
    overlay.addEventListener('mousedown', (e) => { if (e.target === overlay) closePalette(); });
    input.addEventListener('input', () => { paletteActive = 0; renderPalette(); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (paletteResults.length) { paletteActive = (paletteActive + 1) % paletteResults.length; renderPalette(); } }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (paletteResults.length) { paletteActive = (paletteActive + paletteResults.length - 1) % paletteResults.length; renderPalette(); } }
      else if (e.key === 'Enter') { e.preventDefault(); const r = paletteResults[paletteActive]; if (r) { closePalette(); window.location.href = r.href; } }
      else if (e.key === 'Escape') { e.preventDefault(); closePalette(); }
    });
    resultsEl.addEventListener('click', (e) => { const a = e.target.closest('.p-result'); if (a) closePalette(); });
    $$('.pf-btn').forEach((b) => b.addEventListener('click', () => { paletteFilter = b.dataset.paletteFilter; $$('.pf-btn').forEach((x) => { x.classList.toggle('active', x === b); x.setAttribute('aria-selected', x === b ? 'true' : 'false'); }); paletteActive = 0; renderPalette(); input.focus(); }));
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (overlay.classList.contains('open')) closePalette(); else openPalette(); }
      else if (e.key === '/' && !overlay.classList.contains('open') && !/input|textarea|select/i.test((document.activeElement || {}).tagName || '') && !document.activeElement.isContentEditable) { e.preventDefault(); openPalette(); }
      else if (e.key === 'Escape' && overlay.classList.contains('open')) closePalette();
    });
  }

  /* ---------- Search page ---------- */
  const spForm = $('#search-page-form'), spInput = $('#search-page-input'), spResults = $('#search-page-results'), spSummary = $('#search-page-summary');
  if (spForm && spInput && spResults) {
    const runSearchPage = (raw) => {
      const q = (raw || '').trim().toLowerCase();
      const terms = q.split(/\s+/).filter(Boolean);
      let html = '', count = 0;
      if (!q) {
        const picks = index.pages.filter((p) => ['start/overview', 'release/whats-new-5-9', 'editor/unreal-assistant-mcp', 'gameplay/enhanced-input', 'blueprints/language-fundamentals', 'cpp/getting-started', 'rendering/lumen', 'release/migration-5-8-to-5-9'].includes(p.p));
        spSummary.textContent = `Popular guides · ${picks.length} shown. Type a keyword or phrase to search ${index.pages.length} guides, their headings, and 2,000+ top API symbols.`;
        spResults.innerHTML = picks.map((p) => srCard(p, q, 'Guide')).join(''); return;
      }
      // docs
      const docs = index.pages.map((p) => ({ p, s: scorePage(p, q, terms) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 14);
      if (docs.length) { html += `<div class="palette-group-label" style="padding-left:2px">Guides · ${docs.length}</div>`; for (const { p } of docs) { let desc = p.d || ''; const xi = (p.x || '').toLowerCase().indexOf(q); if (xi >= 0 && !desc.toLowerCase().includes(q)) { const st = Math.max(0, xi - 55); desc = (st ? '…' : '') + p.x.slice(st, xi + q.length + 120).replace(/\s+/g, ' ') + '…'; } html += srCard({ ...p, d: desc }, q, p.st || 'Guide'); count++; } }
      // headings
      const heads = [];
      for (const p of index.pages) { for (const h of (p.h || [])) { if (terms.every((w) => h.t.toLowerCase().includes(w) || p.t.toLowerCase().includes(w) || (p.d || '').toLowerCase().includes(w))) { if (h.t.toLowerCase().includes(q) || terms.every((w) => h.t.toLowerCase().includes(w))) heads.push({ p, h }); } } }
      if (heads.length) { const topHeads = heads.slice(0, 10); html += `<div class="palette-group-label" style="padding-left:2px;margin-top:8px">Section headings · ${topHeads.length}</div>`; for (const { p, h } of topHeads) { html += `<a class="sr-card accent-${p.a}" href="${root}${p.u || 'docs/' + p.p + '/index.html'}#${h.i}"><span class="sr-icon"><svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16"/><path d="M4 18h10"/><path d="M4 6h16"/></svg></span><div><h3>${highlight(h.t, q)} <span class="sr-kind">${h.l === 2 ? 'Section' : 'Subsection'}</span></h3><p>${esc(p.t)} · ${highlight((p.d || '').slice(0, 110), q)}</p></div></a>`; count++; } }
      // api
      const apiHits = index.api.map((a) => { const n = a[0].toLowerCase(); let s = 0; if (n === q) s = 100; else if (n.startsWith(q)) s = 70; else if (n.includes(q)) s = 40; else if ((a[2] || '').toLowerCase().includes(q)) s = 10; return { a, s }; }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 12);
      if (apiHits.length) { html += `<div class="palette-group-label" style="padding-left:2px;margin-top:8px">C++ API symbols · ${apiHits.length}</div>`; for (const { a } of apiHits) { html += `<a class="sr-card accent-blue" href="${root}api/index.html#class=${encodeURIComponent(a[0])}"><span class="sr-icon"><svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1"/><path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/></svg></span><div><h3>${highlight(a[0], q)} <span class="sr-kind">${esc(a[1])}</span></h3><p>Module ${highlight(a[2], q)} · ${esc(a[3])} area · open in API Explorer</p></div></a>`; count++; } }
      if (!count) html = `<div class="p-empty"><strong>No results for “${esc(raw)}”</strong>Try a shorter keyword or browse from the <a href="${root}docs/start/overview/index.html">start page</a>.</div>`;
      spSummary.textContent = `${count} result${count === 1 ? '' : 's'} for “${raw}”`;
      spResults.innerHTML = html;
    };
    function srCard(p, q, kind) {
      return `<a class="sr-card accent-${p.a || 'cyan'}" href="${root}${p.u || 'docs/' + p.p + '/index.html'}"><span class="sr-icon"><svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg></span><div><h3>${highlight(p.t, q)} <span class="sr-kind">${esc(kind)}</span></h3><p>${highlight(p.d || '', q)}</p></div></a>`;
    }
    spForm.addEventListener('submit', (e) => { e.preventDefault(); const q = spInput.value.trim(); const url = new URL(window.location.href); if (q) url.searchParams.set('q', q); else url.searchParams.delete('q'); history.replaceState(null, '', url); runSearchPage(q); });
    spInput.addEventListener('input', () => { const q = spInput.value.trim(); runSearchPage(q); });
    $$('[data-search-suggest]').forEach((b) => b.addEventListener('click', () => { spInput.value = b.dataset.searchSuggest; spForm.dispatchEvent(new Event('submit')); spInput.focus(); }));
    const q0 = new URLSearchParams(location.search).get('q') || ''; spInput.value = q0;
    if (searchIndexLoaded) { runSearchPage(q0); }
    else {
      spSummary.textContent = 'Loading search index…';
      ensureSearchIndex().then(() => runSearchPage(spInput.value.trim())).catch(() => { spSummary.textContent = 'Could not load search index.'; });
    }
  }

  /* ---------- Learning paths ---------- */
  const learnCards = $$('.learn-card[data-path]');
  if (learnCards.length) {
    const steps = store.get('ue59-path-steps', {});
    const updatePath = (id) => {
      const card = document.querySelector(`.learn-card[data-path="${id}"]`); if (!card) return;
      const items = $$('.learn-step', card); const done = items.filter((li) => steps[li.dataset.step]).length;
      const pct = items.length ? Math.round((done / items.length) * 100) : 0;
      const bar = card.querySelector('[data-path-bar]'), label = card.querySelector('[data-path-pct]');
      if (bar) bar.style.width = pct + '%'; if (label) label.textContent = pct + '%';
      items.forEach((li) => li.classList.toggle('done', !!steps[li.dataset.step]));
    };
    learnCards.forEach((card) => {
      const id = card.dataset.path; updatePath(id);
      card.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-step-check]'); if (!btn) return;
        const li = btn.closest('.learn-step'); const key = li.dataset.step;
        if (steps[key]) delete steps[key]; else steps[key] = true;
        store.set('ue59-path-steps', steps); updatePath(id);
      });
    });
  }
})();

/* News & Archive page: month dropdown filters the vertical card list (progressive enhancement). */
(function initNewsArchive() {
  const select = document.getElementById('news-month-select');
  const list = document.getElementById('news-archive-list');
  if (!select || !list) return;
  const pill = document.getElementById('news-count-pill');
  const empty = document.getElementById('news-empty');
  const cards = Array.from(list.querySelectorAll('.news-archive-card[data-month]'));
  const headings = Array.from(list.querySelectorAll('[data-month-heading]'));
  const options = Array.from(select.options);
  const valid = (v) => options.some((o) => o.value === v);
  const labelFor = (v) => { const o = options.find((x) => x.value === v); return o ? o.textContent.replace(/\s*\(\d+ cards?\)\s*$/, '') : v; };

  function apply(month, updateUrl) {
    if (!valid(month)) month = options[0] ? options[0].value : 'all';
    select.value = month;
    let shown = 0;
    cards.forEach((c) => {
      const show = month === 'all' || c.dataset.month === month;
      c.hidden = !show;
      if (show) shown++;
    });
    headings.forEach((h) => { h.hidden = !(month === 'all' || h.dataset.monthHeading === month); });
    if (pill) pill.textContent = month === 'all'
      ? `Showing all ${shown} update${shown === 1 ? '' : 's'}`
      : `Showing ${shown} update${shown === 1 ? '' : 's'} in ${labelFor(month)}`;
    if (empty) empty.hidden = shown > 0;
    if (updateUrl) {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('month', month);
        window.history.replaceState(null, '', url);
      } catch (e) { /* file:// or unsupported */ }
    }
  }

  function monthFromLocation() {
    let requested = null;
    try { requested = new URL(window.location.href).searchParams.get('month'); } catch (e) { requested = null; }
    if (requested && valid(requested)) return requested;
    // A shared link to a specific card (history/#update-...) should reveal that card's month.
    const hash = decodeURIComponent(window.location.hash || '').slice(1);
    if (hash) {
      const target = document.getElementById(hash);
      if (target && target.dataset && target.dataset.month) return target.dataset.month;
    }
    return options[0] ? options[0].value : 'all';
  }

  select.addEventListener('change', () => apply(select.value, true));
  window.addEventListener('hashchange', () => {
    const hash = decodeURIComponent(window.location.hash || '').slice(1);
    const target = hash && document.getElementById(hash);
    if (target && target.classList.contains('news-archive-card') && target.hidden) {
      apply(target.dataset.month, false);
      target.scrollIntoView();
    }
  });
  // Same-page links to a card hidden by the current month filter reveal it.
  list.addEventListener('click', (ev) => {
    const a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    const target = document.getElementById(a.getAttribute('href').slice(1));
    if (target && target.classList.contains('news-archive-card') && target.hidden) apply(target.dataset.month, false);
  });
  apply(monthFromLocation(), false);

})();

(() => {
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  function copyFallback(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch {}
    document.body.removeChild(ta);
  }
  function copyToClipboard(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => copyFallback(text, done));
    } else copyFallback(text, done);
  }

  /* ---------- Copy as Markdown button ---------- */
  const rawMdCache = new Map();
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-copy-md]');
    if (!btn) return;
    const url = btn.getAttribute('data-copy-md');
    if (!url) return;
    const label = btn.querySelector('span');
    const origText = label ? label.textContent : 'Copy as Markdown';
    const showCopied = () => {
      btn.classList.add('copied');
      if (label) label.textContent = 'Copied!';
      setTimeout(() => { btn.classList.remove('copied'); if (label) label.textContent = origText; }, 1800);
    };
    if (rawMdCache.has(url)) { copyToClipboard(rawMdCache.get(url), showCopied); return; }
    if (label) label.textContent = 'Loading…';
    fetch(url).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then((md) => { rawMdCache.set(url, md); copyToClipboard(md, showCopied); })
      .catch(() => {
        const art = document.querySelector('article.doc');
        const h1 = art?.querySelector('h1')?.textContent || document.title;
        const body = art?.querySelector('#doc-content')?.innerText || '';
        copyToClipboard('# ' + h1 + '\n\n' + body, showCopied);
      });
  });

  /* ---------- Copy plain text buttons (CVar Finder) ---------- */
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-copy-text]');
    if (!btn) return;
    const text = btn.getAttribute('data-copy-text') || '';
    const origLabel = btn.dataset.origLabel || btn.textContent || 'Copy';
    btn.dataset.origLabel = origLabel;
    const done = () => {
      btn.classList.add('copied');
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.classList.remove('copied'); btn.textContent = origLabel; }, 1500);
    };
    copyToClipboard(text, done);
  });

  /* ---------- CVar & Console Command Finder ---------- */
  $$('[data-cvar-finder]').forEach((root) => {
    const input = root.querySelector('[data-cvar-search]');
    const pills = $$('[data-cvar-filter]', root);
    const rows = $$('.cvar-row', root);
    const countEl = root.querySelector('[data-cvar-count]');
    const emptyEl = root.querySelector('[data-cvar-empty]');
    let activeSub = 'All';
    const apply = () => {
      const q = (input?.value || '').trim().toLowerCase();
      let visible = 0;
      rows.forEach((row) => {
        const subOk = activeSub === 'All' || row.dataset.sub === activeSub;
        const qOk = !q || (row.dataset.search || '').includes(q);
        const show = subOk && qOk;
        row.hidden = !show;
        if (show) visible++;
      });
      if (countEl) countEl.innerHTML = 'Showing <strong>' + visible + '</strong> of ' + rows.length + ' commands';
      if (emptyEl) emptyEl.hidden = visible > 0;
    };
    pills.forEach((p) => p.addEventListener('click', () => {
      activeSub = p.dataset.cvarFilter || 'All';
      pills.forEach((x) => x.classList.toggle('active', x === p));
      apply();
    }));
    if (input) input.addEventListener('input', apply);
    apply();
  });

  /* ---------- Interactive Upgrade Checklist (localStorage) ---------- */
  $$('[data-checklist]').forEach((root) => {
    const key = root.dataset.checklist || 'ue59-checklist';
    const boxes = $$('[data-chk-id]', root);
    const summaryEl = root.querySelector('[data-chk-summary]');
    const barEl = root.querySelector('[data-chk-bar]');
    const barWrap = root.querySelector('[data-chk-bar-wrap]');
    const resetBtn = root.querySelector('[data-chk-reset]');
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch { saved = {}; }
    const persist = () => { try { localStorage.setItem(key, JSON.stringify(saved)); } catch {} };
    const update = () => {
      let done = 0;
      boxes.forEach((b) => {
        const checked = !!saved[b.dataset.chkId];
        b.checked = checked;
        b.closest('.chk-item')?.classList.toggle('is-done', checked);
        if (checked) done++;
      });
      $$('[data-chk-group]', root).forEach((grp) => {
        const gBoxes = $$('[data-chk-id]', grp);
        const gDone = gBoxes.filter((b) => b.checked).length;
        const cEl = grp.querySelector('[data-chk-group-count]');
        if (cEl) cEl.textContent = gDone + ' / ' + gBoxes.length;
      });
      const pct = boxes.length ? Math.round((done / boxes.length) * 100) : 0;
      if (summaryEl) summaryEl.innerHTML = '<strong>' + done + '</strong> / ' + boxes.length + ' completed (' + pct + '%)';
      if (barEl) barEl.style.width = pct + '%';
      if (barWrap) barWrap.setAttribute('aria-valuenow', String(done));
    };
    boxes.forEach((b) => b.addEventListener('change', () => {
      if (b.checked) saved[b.dataset.chkId] = 1; else delete saved[b.dataset.chkId];
      persist(); update();
    }));
    if (resetBtn) resetBtn.addEventListener('click', () => { saved = {}; persist(); update(); });
    update();
  });

  /* ---------- Interactive Learning Paths (localStorage) ---------- */
  $$('[data-learning-paths]').forEach((root) => {
    const key = root.dataset.learningPaths || 'ue59-learning-paths-v1';
    const boxes = $$('[data-lp-id]', root);
    const summaryEl = root.querySelector('[data-lp-summary]');
    const barEl = root.querySelector('[data-lp-bar]');
    const barWrap = root.querySelector('[data-lp-bar-wrap]');
    const resetBtn = root.querySelector('[data-lp-reset]');
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch { saved = {}; }
    const persist = () => { try { localStorage.setItem(key, JSON.stringify(saved)); } catch {} };
    const update = () => {
      let totalDone = 0;
      boxes.forEach((b) => {
        const checked = !!saved[b.dataset.lpId];
        b.checked = checked;
        b.closest('.lp-step')?.classList.toggle('is-done', checked);
        if (checked) totalDone++;
      });
      $$('[data-lp-track-card]', root).forEach((card) => {
        const tid = card.dataset.lpTrackCard;
        const tBoxes = $$('[data-lp-id]', card);
        const tDone = tBoxes.filter((b) => b.checked).length;
        const tPct = tBoxes.length ? Math.round((tDone / tBoxes.length) * 100) : 0;
        const cEl = card.querySelector('[data-lp-track-count="' + tid + '"]');
        const bEl = card.querySelector('[data-lp-track-bar="' + tid + '"]');
        if (cEl) cEl.textContent = tDone + ' / ' + tBoxes.length + ' completed';
        if (bEl) bEl.style.width = tPct + '%';
      });
      const pct = boxes.length ? Math.round((totalDone / boxes.length) * 100) : 0;
      if (summaryEl) summaryEl.innerHTML = '<strong>' + totalDone + '</strong> / ' + boxes.length + ' steps completed (' + pct + '%)';
      if (barEl) barEl.style.width = pct + '%';
      if (barWrap) barWrap.setAttribute('aria-valuenow', String(totalDone));
    };
    boxes.forEach((b) => b.addEventListener('change', () => {
      if (b.checked) saved[b.dataset.lpId] = 1; else delete saved[b.dataset.lpId];
      persist(); update();
    }));
    if (resetBtn) resetBtn.addEventListener('click', () => { saved = {}; persist(); update(); });
    update();
  });

  /* ---------- Blueprint <-> C++ Cookbook view toggles ---------- */
  const cookbookPairs = $$('[data-cookbook-pair]');
  if (cookbookPairs.length) {
    const setPairView = (pair, view) => {
      pair.dataset.view = view;
      $$('[data-cookbook-view]', pair).forEach((btn) => btn.classList.toggle('active', btn.dataset.cookbookView === view));
    };
    cookbookPairs.forEach((pair) => {
      $$('[data-cookbook-view]', pair).forEach((btn) => {
        btn.addEventListener('click', () => setPairView(pair, btn.dataset.cookbookView || 'split'));
      });
    });
    $$('[data-cookbook-set-all]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const view = btn.dataset.cookbookSetAll || 'split';
        $$('[data-cookbook-set-all]').forEach((b) => b.classList.toggle('active', b === btn));
        cookbookPairs.forEach((pair) => setPairView(pair, view));
      });
    });
  }
})();

/* ---------- Troubleshooting Matrix (search + category pills) ---------- */
(() => {
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  $$('[data-ts-matrix]').forEach((root) => {
    const input = root.querySelector('[data-ts-search]');
    const pills = $$('[data-ts-filter]', root);
    const cards = $$('.ts-card', root);
    const countEl = root.querySelector('[data-ts-count]');
    const emptyEl = root.querySelector('[data-ts-empty]');
    let activeCat = 'All';
    const apply = () => {
      const terms = (input?.value || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
      let visible = 0;
      cards.forEach((card) => {
        const catOk = activeCat === 'All' || card.dataset.tsCat === activeCat;
        const hay = card.dataset.search || '';
        const qOk = terms.every((t) => hay.includes(t));
        const show = catOk && qOk;
        card.hidden = !show;
        if (show) visible++;
      });
      if (countEl) countEl.innerHTML = 'Showing <strong>' + visible + '</strong> of ' + cards.length + ' issues';
      if (emptyEl) emptyEl.hidden = visible > 0;
    };
    pills.forEach((p) => p.addEventListener('click', () => {
      activeCat = p.dataset.tsFilter || 'All';
      pills.forEach((x) => { x.classList.toggle('active', x === p); x.setAttribute('aria-pressed', x === p ? 'true' : 'false'); });
      apply();
    }));
    if (input) input.addEventListener('input', apply);
    apply();
  });
})();

/* ---------- Report Outdated Info / Suggest an Edit modal ---------- */
(() => {
  const overlay = document.getElementById('report-overlay');
  if (!overlay) return;
  const $$ = (sel, root = overlay) => Array.from(root.querySelectorAll(sel));
  const ISSUE_BASE = 'https://github.com/ToddRiggins/unreal-5-9-docs/issues/new';
  const modal = overlay.querySelector('.report-modal');
  const form = overlay.querySelector('[data-report-form]');
  const tabs = $$('[data-report-mode]');
  const panels = $$('[data-report-panel]');
  let mode = 'outdated';
  let opener = null;
  let guideTitle = document.title;
  let guideUrl = location.href.split('#')[0];

  const setMode = (next, focusTab = false) => {
    mode = next === 'edit' ? 'edit' : 'outdated';
    tabs.forEach((t) => {
      const on = t.dataset.reportMode === mode;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      if (on && focusTab) t.focus();
    });
    panels.forEach((p) => { p.hidden = p.dataset.reportPanel !== mode; });
    $$('[data-report-error]').forEach((e) => { e.hidden = true; });
    $$('[data-report-field]').forEach((f) => { f.removeAttribute('aria-invalid'); f.classList.remove('is-invalid'); });
  };
  tabs.forEach((t) => t.addEventListener('click', () => setMode(t.dataset.reportMode)));
  overlay.querySelector('.report-tabs')?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); setMode(mode === 'outdated' ? 'edit' : 'outdated', true); }
  });

  const open = (btn) => {
    opener = btn || null;
    guideTitle = btn?.getAttribute('data-guide-title') || document.querySelector('article.doc h1')?.textContent || document.title;
    guideUrl = btn?.getAttribute('data-guide-url') || location.href.split('#')[0];
    const t = overlay.querySelector('[data-report-guide-title]');
    if (t) t.textContent = guideTitle;
    setMode('outdated');
    overlay.hidden = false;
    document.documentElement.classList.add('report-open');
    setTimeout(() => overlay.querySelector('#report-outdated-what')?.focus(), 0);
  };
  const close = () => {
    overlay.hidden = true;
    document.documentElement.classList.remove('report-open');
    if (opener) opener.focus();
  };
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-report-open]');
    if (btn) { open(btn); return; }
    if (e.target.closest('[data-report-close]')) { close(); return; }
    if (e.target === overlay) close();
  });
  document.addEventListener('keydown', (e) => {
    if (overlay.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'Tab') {
      const focusables = $$('button, textarea, a[href], [tabindex]:not([tabindex="-1"])', modal).filter((el) => !el.disabled && el.offsetParent !== null && el.tabIndex !== -1);
      if (!focusables.length) return;
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  const field = (name) => overlay.querySelector('[data-report-field="' + name + '"]');
  const buildIssueUrl = () => {
    const isEdit = mode === 'edit';
    const title = (isEdit ? 'Suggested edit: ' : 'Outdated info: ') + guideTitle;
    const label = isEdit ? 'suggested-edit' : 'outdated-info';
    const lines = ['### Guide', '', '- **Title:** ' + guideTitle, '- **URL:** ' + guideUrl, ''];
    if (isEdit) {
      lines.push('### What edit are you suggesting?', '', field('editWhat').value.trim(), '', '### Why is this edit needed?', '', field('editWhy').value.trim());
    } else {
      lines.push('### What info on this page is outdated?', '', field('outdatedWhat').value.trim(), '', '### Where is the updated info located?', '', field('outdatedWhere').value.trim());
    }
    lines.push('', '---', '_Submitted from the Report / Suggest button on the Unreal Engine 5.9 Docs site._');
    return ISSUE_BASE + '?title=' + encodeURIComponent(title) + '&labels=' + encodeURIComponent(label) + '&body=' + encodeURIComponent(lines.join('\n'));
  };

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const names = mode === 'edit' ? ['editWhat', 'editWhy'] : ['outdatedWhat', 'outdatedWhere'];
    let firstBad = null;
    names.forEach((n) => {
      const f = field(n);
      const err = overlay.querySelector('[data-report-error="' + n + '"]');
      const bad = !f.value.trim();
      if (err) err.hidden = !bad;
      f.classList.toggle('is-invalid', bad);
      if (bad) { f.setAttribute('aria-invalid', 'true'); if (!firstBad) firstBad = f; }
      else f.removeAttribute('aria-invalid');
    });
    if (firstBad) { firstBad.focus(); return; }
    const url = buildIssueUrl();
    overlay.dataset.lastIssueUrl = url;
    window.open(url, '_blank', 'noopener');
    close();
  });
  $$('[data-report-field]').forEach((f) => f.addEventListener('input', () => {
    if (!f.value.trim()) return;
    f.classList.remove('is-invalid'); f.removeAttribute('aria-invalid');
    const err = overlay.querySelector('[data-report-error="' + f.dataset.reportField + '"]');
    if (err) err.hidden = true;
  }));
})();

/* ---------- Offline / installable docs (service worker, network-first) ---------- */
(() => {
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol !== 'http:' && location.protocol !== 'https:') return;
  const base = '/unreal-5-9-docs/';
  if (!location.pathname.startsWith(base)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(base + 'sw.js', { scope: base, updateViaCache: 'none' }).catch(() => {});
  });
})();

/* ---------- Specifier Finder (search + Macro pills + Topic pills) ---------- */
(() => {
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  $$('[data-spec-finder]').forEach((root) => {
    const input = root.querySelector('[data-spec-search]');
    const macroPills = $$('[data-spec-macro]', root);
    const tagPills = $$('[data-spec-tag]', root);
    const cards = $$('.spec-card', root);
    const countEl = root.querySelector('[data-spec-count]');
    const emptyEl = root.querySelector('[data-spec-empty]');
    let activeMacro = 'All';
    let activeTag = 'All';
    const apply = () => {
      const terms = (input?.value || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
      let visible = 0;
      cards.forEach((card) => {
        const macroOk = activeMacro === 'All' || card.dataset.macro === activeMacro;
        const tagOk = activeTag === 'All' || card.dataset.tag === activeTag;
        const hay = card.dataset.search || '';
        const qOk = terms.every((t) => hay.includes(t));
        const show = macroOk && tagOk && qOk;
        card.hidden = !show;
        if (show) visible++;
      });
      if (countEl) countEl.innerHTML = 'Showing <strong>' + visible + '</strong> of ' + cards.length + ' specifiers';
      if (emptyEl) emptyEl.hidden = visible > 0;
    };
    macroPills.forEach((p) => p.addEventListener('click', () => {
      activeMacro = p.dataset.specMacro || 'All';
      macroPills.forEach((x) => { x.classList.toggle('active', x === p); x.setAttribute('aria-pressed', x === p ? 'true' : 'false'); });
      apply();
    }));
    tagPills.forEach((p) => p.addEventListener('click', () => {
      activeTag = p.dataset.specTag || 'All';
      tagPills.forEach((x) => { x.classList.toggle('active', x === p); x.setAttribute('aria-pressed', x === p ? 'true' : 'false'); });
      apply();
    }));
    if (input) input.addEventListener('input', apply);
    apply();
  });
})();

/* ---------- Unreal C++ / UHT / Linker Error Decoder ---------- */
(() => {
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  $$('[data-err-decoder]').forEach((root) => {
    const input = root.querySelector('[data-err-search]');
    const pills = $$('[data-err-stage]', root);
    const cards = $$('.err-card', root);
    const countEl = root.querySelector('[data-err-count]');
    const emptyEl = root.querySelector('[data-err-empty]');
    let activeStage = 'All';
    const apply = () => {
      const terms = (input?.value || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
      let visible = 0;
      cards.forEach((card) => {
        const stageOk = activeStage === 'All' || card.dataset.stage === activeStage;
        const hay = card.dataset.search || '';
        const qOk = terms.every((t) => hay.includes(t));
        const show = stageOk && qOk;
        card.hidden = !show;
        if (show) visible++;
      });
      if (countEl) countEl.innerHTML = 'Showing <strong>' + visible + '</strong> of ' + cards.length + ' errors';
      if (emptyEl) emptyEl.hidden = visible > 0;
    };
    pills.forEach((p) => p.addEventListener('click', () => {
      activeStage = p.dataset.errStage || 'All';
      pills.forEach((x) => { x.classList.toggle('active', x === p); x.setAttribute('aria-pressed', x === p ? 'true' : 'false'); });
      apply();
    }));
    if (input) input.addEventListener('input', apply);
    apply();
  });
})();

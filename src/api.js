/* Unreal 5.9 Docs — API Explorer */
(function () {
  'use strict';
  const full = window.__API_FULL__ || [];
  const curatedList = window.__API_CURATED__ || [];
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const AREA = { R: 'Runtime', E: 'Editor', D: 'Developer', P: 'Plugins' };
  const KIND = { a: 'AActor class', u: 'UObject class', c: 'Class', s: 'Struct', e: 'Enum', i: 'Interface' };
  const KIND_SHORT = { a: 'Actor', u: 'UObject', c: 'Class', s: 'Struct', e: 'Enum', i: 'Interface' };
  const curated = new Map(curatedList.map((c) => [c.name, c]));
  const friendlySet = new Set(window.__CLASS_REF_NAMES__ || []);

  // decoded compact records
  const records = full.map((a) => ({ n: a[0], k: a[1], a: a[2], mod: a[3], sub: a[4] || '' }));
  const byName = new Map();
  for (const r of records) {
    const prev = byName.get(r.n);
    // prefer non-plugin, primary areas
    if (!prev || (prev.a === 'P' && r.a !== 'P') || (prev.a === 'P' && r.a === 'P' && !prev.sub && r.sub)) byName.set(r.n, r);
  }
  const state = { q: '', area: 'all', kind: 'all', mod: 'all', curated: false, crefOnly: false, limit: 60, filtered: [] };

  const tbody = $('#api-tbody'), emptyEl = $('#api-empty'), moreEl = $('#api-more'), loadMoreBtn = $('#api-load-more'), shownEl = $('#api-shown');
  const summaryEl = $('#api-summary'), loadedEl = $('#api-loaded'), searchEl = $('#api-search'), areaSel = $('#api-area'), kindSel = $('#api-kind'), modSel = $('#api-module'), curOnly = $('#api-curated-only'), crefOnlyEl = $('#api-cref-only');
  const areaFacets = $('#api-area-facets'), kindFacets = $('#api-kind-facets'), quickEl = $('#api-quick');
  const drawer = $('#api-drawer'), drawerOverlay = $('#api-drawer-overlay');

  function officialUrl(r) {
    const c = curated.get(r.n);
    if (c && c.url) return c.url;
    if (r.a === 'P') return `https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/${encodeURIComponent(r.mod)}/${encodeURIComponent(r.n)}?application_version=5.9`;
    return `https://dev.epicgames.com/documentation/en-us/unreal-engine/API/${r.a === 'R' ? 'Runtime' : r.a === 'E' ? 'Editor' : 'Developer'}/${encodeURIComponent(r.mod)}/${r.sub ? r.sub.split('/').map(encodeURIComponent).join('/') + '/' : ''}${encodeURIComponent(r.n)}?application_version=5.9`;
  }
  function headerPath(r) {
    const c = curated.get(r.n);
    if (c && c.header) return c.header;
    if (r.a === 'P') return `Engine/Plugins/…/${r.mod}/${r.sub ? r.sub + '/' : ''}${r.n}.h`;
    return `Engine/Source/${AREA[r.a]}/${r.mod}/${r.sub ? r.sub + '/' : ''}${r.n}.h`;
  }
  function kindClass(k) { return k === 'a' || k === 'c' || k === 'u' ? 'l-actor' : k === 's' ? 'l-struct' : k === 'e' ? 'l-enum' : 'l-interface'; }
  function kindLetter(r) { return r.k === 'a' ? 'A' : r.k === 'u' ? 'U' : r.n[0] || 'C'; }

  // facets
  function buildFacets() {
    const areaCounts = { all: records.length, R: 0, E: 0, D: 0, P: 0 };
    const kindCounts = { all: records.length, a: 0, u: 0, c: 0, s: 0, e: 0, i: 0 };
    const modCounts = new Map();
    for (const r of records) { areaCounts[r.a] = (areaCounts[r.a] || 0) + 1; kindCounts[r.k] = (kindCounts[r.k] || 0) + 1; if (r.a !== 'P') modCounts.set(r.mod, (modCounts.get(r.mod) || 0) + 1); }
    const facetHtml = (items, current, key) => items.map(([val, label, n]) => `<button type="button" class="api-facet${current === val ? ' active' : ''}" data-facet="${key}" data-value="${val}"><span>${esc(label)}</span><span class="n">${n.toLocaleString()}</span></button>`).join('');
    areaFacets.innerHTML = facetHtml([['all', 'All areas', areaCounts.all], ['R', 'Runtime', areaCounts.R], ['E', 'Editor', areaCounts.E], ['D', 'Developer', areaCounts.D], ['P', 'Plugins', areaCounts.P]], state.area, 'area');
    kindFacets.innerHTML = facetHtml([['all', 'All kinds', kindCounts.all], ['u', 'UObject classes', kindCounts.u], ['a', 'AActor classes', kindCounts.a], ['c', 'Other classes', kindCounts.c], ['s', 'Structs', kindCounts.s], ['e', 'Enums', kindCounts.e], ['i', 'Interfaces', kindCounts.i]], state.kind, 'kind');
    const mods = [...modCounts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).filter(([, n]) => n >= 8).slice(0, 220);
    modSel.innerHTML = '<option value="all">All modules</option>' + mods.map(([m, n]) => `<option value="${esc(m)}">${esc(m)} (${n})</option>`).join('');
    return { areaCounts, kindCounts };
  }
  const counts = buildFacets();

  // quick jump chips
  quickEl.innerHTML = '<span class="label">Quick jump</span>' + curatedList.map((c) => `<button type="button" class="api-chip accent-${c.accent || 'blue'}" data-quick="${esc(c.name)}">${esc(c.name)}</button>`).join('');
  quickEl.addEventListener('click', (e) => { const b = e.target.closest('[data-quick]'); if (!b) return; const name = b.dataset.quick; searchEl.value = name; state.q = name; state.limit = 60; applyFilters(); openDrawer(name); });
  $('#api-quick').addEventListener('keydown', (e) => { if (e.key === 'Enter') e.target.click(); });

  function applyFilters() {
    const q = state.q.trim().toLowerCase();
    const out = [];
    for (const r of records) {
      if (state.area !== 'all' && r.a !== state.area) continue;
      if (state.kind !== 'all' && r.k !== state.kind) continue;
      if (state.mod !== 'all' && r.mod !== state.mod) continue;
      if (state.curated && !curated.has(r.n)) continue;
      if (state.crefOnly && !friendlySet.has(r.n)) continue;
      if (q) {
        const n = r.n.toLowerCase();
        let s = -1;
        if (n === q) s = 1000; else if (n.startsWith(q)) s = 500 - n.length; else if (n.includes(q)) s = 200 - n.indexOf(q);
        else if (r.mod.toLowerCase() === q) s = 80; else if (r.mod.toLowerCase().includes(q)) s = 40; else if (r.sub && r.sub.toLowerCase().includes(q)) s = 20;
        if (s < 0) continue;
        r._s = s;
      } else r._s = 0;
      out.push(r);
    }
    if (q) out.sort((a, b) => b._s - a._s || a.n.localeCompare(b.n)); else out.sort((a, b) => a.n.localeCompare(b.n));
    state.filtered = out;
    renderTable();
  }

  function renderTable() {
    const list = state.filtered; const limit = Math.min(state.limit, list.length);
    summaryEl.innerHTML = `<strong>${list.length.toLocaleString()}</strong> symbol${list.length === 1 ? '' : 's'} ${state.q ? `matching “${esc(state.q)}”` : 'indexed'}${state.crefOnly ? ' · has class reference' : ''}${state.curated ? ' · curated only' : ''}`;
    loadedEl.textContent = `${records.length.toLocaleString()} total in local 5.9 headers`;
    if (!list.length) { tbody.innerHTML = ''; emptyEl.hidden = false; moreEl.hidden = true; return; }
    emptyEl.hidden = true;
    let html = '';
    for (let i = 0; i < limit; i++) {
      const r = list[i]; const c = curated.get(r.n);
      const hasGuide = friendlySet.has(r.n);
      html += `<tr class="api-row" data-name="${esc(r.n)}" tabindex="0">
        <td><span class="api-name"><span class="api-letter ${kindClass(r.k)}">${esc(kindLetter(r))}</span>${esc(r.n)}${hasGuide ? ` <a class="api-guide-pill" href="classes/${encodeURIComponent(r.n)}/" onclick="event.stopPropagation()" title="Open Class &amp; Module Reference for ${esc(r.n)}">Class Reference →</a>` : (c ? ' <span class="pill accent" style="font-size:9.5px;padding:1px 5px">curated</span>' : '')}</span></td>
        <td class="api-kind">${KIND[r.k] || r.k}</td>
        <td class="api-mod">${esc(r.mod)}</td>
        <td class="api-mod" style="color:var(--faint)">${r.a === 'P' ? 'Plugins' : AREA[r.a]}${r.sub ? ' / ' + esc(r.sub.split('/').slice(-1)[0]) : ''}</td>
      </tr>`;
    }
    tbody.innerHTML = html;
    moreEl.hidden = list.length <= limit;
    if (!moreEl.hidden) shownEl.textContent = `Showing ${limit} of ${list.length.toLocaleString()}`;
  }

  // events: toolbar
  let debounce;
  searchEl.addEventListener('input', () => { clearTimeout(debounce); debounce = setTimeout(() => { state.q = searchEl.value; state.limit = 60; applyFilters(); }, 70); });
  areaSel.addEventListener('change', () => { state.area = areaSel.value; state.limit = 60; buildFacetsActive(); applyFilters(); });
  kindSel.addEventListener('change', () => { state.kind = kindSel.value; state.limit = 60; buildFacetsActive(); applyFilters(); });
  modSel.addEventListener('change', () => { state.mod = modSel.value; state.limit = 60; applyFilters(); });
  curOnly.addEventListener('change', () => { state.curated = curOnly.checked; state.limit = 60; applyFilters(); });
  if (crefOnlyEl) crefOnlyEl.addEventListener('change', () => { state.crefOnly = crefOnlyEl.checked; state.limit = 60; applyFilters(); });
  loadMoreBtn.addEventListener('click', () => { state.limit += 60; renderTable(); });
  document.addEventListener('click', (e) => {
    const f = e.target.closest('[data-facet]'); if (!f) return;
    const key = f.dataset.facet, val = f.dataset.value;
    if (key === 'area') { state.area = val; areaSel.value = val; } else { state.kind = val; kindSel.value = val; }
    state.limit = 60; buildFacetsActive(); applyFilters();
  });
  function buildFacetsActive() {
    $$('.api-facet').forEach((b) => b.classList.toggle('active', (b.dataset.facet === 'area' ? state.area : state.kind) === b.dataset.value));
  }
  tbody.addEventListener('click', (e) => { if (e.target.closest('a.api-guide-pill')) return; const tr = e.target.closest('.api-row'); if (tr) openDrawer(tr.dataset.name); });
  tbody.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { const tr = e.target.closest('.api-row'); if (tr) { e.preventDefault(); openDrawer(tr.dataset.name); } } });

  // drawer
  let lastFocus = null;
  function openDrawer(name) {
    const r = byName.get(name); if (!r) return;
    const c = curated.get(name);
    const url = officialUrl(r), hp = headerPath(r);
    lastFocus = document.activeElement;
    const hasFriendly = friendlySet.has(r.n);
    const friendlyHref = `classes/${encodeURIComponent(r.n)}/`;
    let html = `<div class="dr-top"><div><div class="dr-kind">${esc(c ? 'Curated · ' + (c.group || '') : KIND[r.k] + ' · ' + AREA[r.a])}</div><h2>${esc(r.n)}</h2></div><button class="icon-btn" type="button" id="api-drawer-close" aria-label="Close details"><svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button></div>`;
    if (hasFriendly) {
      html += `<div class="dr-cref-callout"><div class="dr-cref-copy"><strong>Friendly Class &amp; Module Reference available</strong><span>Plain-English guide, verified #include, Blueprint equivalents, and game-style C++ snippets.</span></div><a class="btn btn-primary btn-sm dr-cref-btn" href="${friendlyHref}">Open Friendly Class &amp; Module Reference →</a></div>`;
    }
    if (c) html += `<p class="dr-summary">${esc(c.summary)}</p>`;
    else html += `<p class="dr-summary">${r.n.startsWith('A') ? 'Actor class' : r.n.startsWith('U') ? 'UObject-derived class' : r.k === 's' ? 'Struct' : r.k === 'e' ? 'Enum' : r.k === 'i' ? 'Interface' : 'Class'} declared in the <strong>${esc(r.mod)}</strong> module${r.a === 'P' ? ' (plugin)' : ''}. Open Epic’s official API reference for the full member list, inheritance hierarchy, and signatures.</p>`;
    if (c && c.members && c.members.length) html += `<div class="dr-section"><h4>Key members</h4><div class="dr-members">${c.members.map(([m, d]) => `<div class="dr-member"><code>${esc(m)}</code><span>${esc(d)}</span></div>`).join('')}</div></div>`;
    html += `<div class="dr-section"><h4>Symbol details</h4><dl class="dr-grid">
      <dt>Kind</dt><dd>${esc(KIND[r.k] || r.k)}${c ? ' · UCLASS/USTRUCT/UENUM' : ''}</dd>
      <dt>Module</dt><dd><code>${esc(r.mod)}</code></dd>
      <dt>Area</dt><dd>${esc(AREA[r.a] || r.a)}${r.sub ? ' · <code>' + esc(r.sub) + '</code>' : ''}</dd>
      <dt>Header</dt><dd><code>${esc(hp)}</code></dd>
    </dl></div>`;
    if (c && c.tip) html += `<div class="dr-tip">${esc(c.tip)}</div>`;
    html += `<div class="dr-actions"><a class="btn ${hasFriendly ? 'btn-outline' : 'btn-primary'} btn-sm" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Official API reference <svg class="icon icon-sm" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg></a><button class="btn btn-outline btn-sm" type="button" data-copy-include>Copy include path</button></div>`;
    drawer.innerHTML = html;
    drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); drawerOverlay.classList.add('open');
    history.replaceState(null, '', '#class=' + encodeURIComponent(name));
    const close = $('#api-drawer-close', drawer); if (close) close.focus();
    const copyBtn = $('[data-copy-include]', drawer);
    if (copyBtn) copyBtn.addEventListener('click', () => { const include = `#include "${hp.replace(/^Engine\/(Source|Plugins)\//, '')}"`; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(include).then(() => { copyBtn.textContent = 'Copied!'; setTimeout(() => { copyBtn.textContent = 'Copy include path'; }, 1400); }).catch(() => {}); });
  }
  function closeDrawer() {
    drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); drawerOverlay.classList.remove('open');
    if (location.hash.startsWith('#class=')) history.replaceState(null, '', location.pathname + location.search);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  drawerOverlay.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer.classList.contains('open')) closeDrawer(); });
  drawer.addEventListener('click', (e) => { if (e.target.closest('#api-drawer-close')) closeDrawer(); });

  // init
  applyFilters();
  function openFromHash() {
    const m = location.hash.match(/^#class=(.+)$/); if (!m) return;
    const name = decodeURIComponent(m[1]);
    if (byName.has(name)) { searchEl.value = name; state.q = name; applyFilters(); openDrawer(name); }
  }
  window.addEventListener('hashchange', () => { const m = location.hash.match(/^#class=(.+)$/); if (m) { const name = decodeURIComponent(m[1]); if (byName.has(name)) openDrawer(name); } });
  openFromHash();
  console.log(`[API] loaded ${records.length} symbols, ${curatedList.length} curated tours`);
})();

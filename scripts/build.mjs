import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import fss from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';
import matter from 'gray-matter';
import * as cheerio from 'cheerio';
import hljs from 'highlight.js';
import { SITE, SECTIONS, SECTION_BY_ID, LEARNING_PATHS, COVERAGE_GAPS, SOURCES } from '../src/site.config.mjs';
import { CURATED_API } from '../src/api-curated.mjs';
import { CLASSES, MODULES, CLASS_CATEGORIES, CLASS_BY_NAME } from '../content/classes/index.mjs';
import * as T from '../src/templates.mjs';
import { renderBlueprintSvg } from './blueprint-svg.mjs';

const DIST = 'dist';
const CONTENT = 'content/docs';
const TODAY = SITE.updated;
const BLUEPRINT_SVGS = new Map(); // file name -> svg markup, written to dist/assets/blueprints/
const BLUEPRINT_WARNINGS = [];

// ---------- utilities ----------
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const stripTags = (s = '') => s.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
const slugify = (s) => s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70) || 'section';
const ensureDir = async (dir) => fs.mkdir(dir, { recursive: true });
function resolveMedia(rel) {
  if (!rel.startsWith('media/')) return rel;
  const ext = path.extname(rel);
  if (['.png', '.jpg', '.jpeg'].includes(ext.toLowerCase())) {
    const webp = rel.slice(0, -ext.length) + '.webp';
    if (fss.existsSync(path.join('public', webp))) return webp;
  }
  return rel;
}
// Make every internal link point at an explicit index.html so the built site
// works when opened directly from disk (file://), not only through a web server.
function fileifyLinks(html) {
  return html.replace(/href="([^"]+)"/g, (m, href) => {
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(href)) return m;
    const hashIdx = href.indexOf('#');
    let pathPart = hashIdx >= 0 ? href.slice(0, hashIdx) : href;
    const hash = hashIdx >= 0 ? href.slice(hashIdx) : '';
    const queryIdx = pathPart.indexOf('?');
    let query = '';
    if (queryIdx >= 0) { query = pathPart.slice(queryIdx); pathPart = pathPart.slice(0, queryIdx); }
    if (!pathPart || pathPart.endsWith('/')) pathPart += 'index.html';
    return `href="${pathPart}${query}${hash}"`;
  });
}
async function write(rel, data) { const out = path.join(DIST, rel); await ensureDir(path.dirname(out)); await fs.writeFile(out, data); }

// ---------- markdown containers ----------
const CALLOUT_TITLES = { note: 'Note', info: 'Note', tip: 'Tip', important: 'Important', warning: 'Warning', danger: 'Caution', caution: 'Caution', experimental: 'Experimental', missing: "Can't find information", 'five-nine': 'New in Unreal Engine 5.9' };
const CALLOUT_ALIASES = { info: 'note', caution: 'danger', 'new-in-5-9': 'five-nine', 'cant-find': 'missing' };

function extractBlocks(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  let i = 0; const blocks = [];
  function parse(stopAtClose, targetBlocks = blocks) {
    let buf = '';
    while (i < lines.length) {
      const raw = lines[i];
      const trimmed = raw.trim();
      // fenced code passthrough
      const fenceM = raw.match(/^\s*(```+|~~~+)/);
      if (fenceM) {
        const fence = fenceM[1];
        buf += raw + '\n'; i++;
        while (i < lines.length) {
          buf += lines[i] + '\n';
          const done = lines[i].trim().startsWith(fence.slice(0, 3));
          i++; if (done) break;
        }
        continue;
      }
      if (trimmed === ':::') { i++; if (stopAtClose) return buf; buf += '\n'; continue; }
      const m = raw.match(/^:::([a-zA-Z][\w-]*)(?:\s+(.*))?$/);
      if (!m) { buf += raw + '\n'; i++; continue; }
      const type = m[1].toLowerCase(); const title = (m[2] || '').trim(); i++;
      if (type === 'tabs') {
        const tabs = [];
        while (i < lines.length) {
          if (lines[i].trim() === ':::') { i++; break; }
          const tm = lines[i].match(/^:::tab(?:\s+(.*))?$/);
          if (tm) { const label = (tm[1] || `Tab ${tabs.length + 1}`).trim(); i++; const localBlocks = []; const inner = parse(true, localBlocks); tabs.push({ label, inner, blocks: localBlocks }); }
          else i++;
        }
        const idx = targetBlocks.length; targetBlocks.push({ type: 'tabs', tabs });
        buf += `\n\nUEBLOCKTOKEN${idx}END\n\n`; continue;
      }
      if (type === 'end') continue;
      const localBlocks = [];
      const inner = parse(true, localBlocks);
      const idx = targetBlocks.length; targetBlocks.push({ type, title, inner, blocks: localBlocks });
      buf += `\n\nUEBLOCKTOKEN${idx}END\n\n`;
    }
    return buf;
  }
  const text = parse(false, blocks);
  return { text, blocks };
}

function expandWithBlocks(text, blocks, ctx) {
  let html = marked.parse(text, { gfm: true, breaks: false });
  const tokenHtml = blocks.map((b, idx) => renderBlock(b, idx, ctx));
  for (let idx = 0; idx < blocks.length; idx++) {
    const token = `UEBLOCKTOKEN${idx}END`;
    const replacement = tokenHtml[idx];
    html = html.replace(new RegExp(`<p>\\s*${token}\\s*</p>`, 'g'), () => replacement).replaceAll(token, () => replacement);
  }
  return html;
}

function renderRawBlocks(md, ctx) {
  const { text, blocks } = extractBlocks(md);
  return expandWithBlocks(text, blocks, ctx);
}

function renderBlock(block, idx, ctx) {
  if (block.type === 'tabs') {
    const gid = `tabs-${ctx.tabCounter++}`;
    const iconsFor = (label) => { const l = label.toLowerCase(); if (l.includes('c++') || l.includes('cpp')) return 'braces'; if (l.includes('blueprint') || l === 'bp') return 'workflow'; if (l.includes('python')) return 'file-code-2'; if (l.includes('c#')) return 'hash'; if (l.includes('console') || l.includes('command')) return 'terminal'; return 'file-text'; };
    const buttons = block.tabs.map((t, k) => `<button class="tab-btn" type="button" role="tab" id="${gid}-tab-${k}" aria-controls="${gid}-panel-${k}" aria-selected="${k === 0}" data-tab-btn>${T.icon(iconsFor(t.label), 'icon tab-ico')}${esc(t.label)}</button>`).join('');
    const panels = block.tabs.map((t, k) => `<div class="tab-panel" role="tabpanel" id="${gid}-panel-${k}" aria-labelledby="${gid}-tab-${k}" data-tab-panel${k === 0 ? '' : ' hidden'}>\n${expandWithBlocks(t.inner, t.blocks || [], ctx)}\n</div>`).join('\n');
    return `<div class="tabs" data-tabs="${gid}"><div class="tab-list" role="tablist" aria-label="Choose a workflow">${buttons}</div>${panels}</div>`;
  }
  if (block.type === 'steps') {
    const inner = expandWithBlocks(block.inner, block.blocks || [], ctx);
    return inner.replace(/<(ol|ul)>/, '<$1 class="steps-list">').replace(/<(ol|ul) /, '<$1 class="steps-list" ');
  }
  const key = CALLOUT_ALIASES[block.type] || block.type;
  const cls = CALLOUT_TITLES[key] ? key : 'note';
  const title = block.title || CALLOUT_TITLES[cls] || 'Note';
  const inner = expandWithBlocks(block.inner, block.blocks || [], ctx);
  return `<div class="callout ${cls}" role="note"><span class="callout-title">${esc(title)}</span>\n${inner}\n</div>`;
}

// ---------- post-processing ----------
const LANG_MAP = {
  cpp: 'cpp', 'c++': 'cpp', cxx: 'cpp', h: 'cpp', hpp: 'cpp', hlsl: 'cpp', usf: 'cpp', ush: 'cpp', shader: 'cpp', glsl: 'cpp',
  blueprint: 'plaintext', bp: 'plaintext', text: 'plaintext', txt: 'plaintext', console: 'plaintext', log: 'plaintext', output: 'plaintext', plaintext: 'plaintext',
  python: 'python', py: 'python', bash: 'bash', sh: 'bash', shell: 'bash', powershell: 'powershell', ps1: 'powershell', ini: 'ini', config: 'ini', cfg: 'ini',
  json: 'json', xml: 'xml', html: 'xml', svg: 'xml', yaml: 'yaml', yml: 'yaml', csharp: 'csharp', cs: 'csharp', javascript: 'javascript', js: 'javascript', css: 'css', sql: 'sql', markdown: 'markdown', md: 'markdown',
};
const LANG_LABEL = { cpp: 'C++', plaintext: 'Text', python: 'Python', bash: 'Shell', powershell: 'PowerShell', ini: 'INI', json: 'JSON', xml: 'XML', yaml: 'YAML', csharp: 'C#', javascript: 'JavaScript', css: 'CSS', sql: 'SQL', markdown: 'Markdown' };

function highlightCode(text, rawLang) {
  const raw = (rawLang || 'text').toLowerCase();
  const lang = LANG_MAP[raw] || '';
  let label;
  if (raw === 'bp' || raw === 'blueprint') label = 'Blueprint';
  else if (raw === 'hlsl' || raw === 'usf' || raw === 'ush' || raw === 'shader') label = 'HLSL';
  else if (raw === 'glsl') label = 'GLSL';
  else if (raw === 'console' || raw === 'output' || raw === 'log') label = 'Console';
  else label = LANG_LABEL[lang] || (raw ? raw.toUpperCase() : 'Text');
  let out;
  if (lang && lang !== 'plaintext' && hljs.getLanguage(lang)) {
    try { out = hljs.highlight(text, { language: lang, ignoreIllegals: true }).value; } catch { out = esc(text); }
  } else out = esc(text);
  return { html: out, label, langClass: lang || 'plaintext' };
}

function postprocessHtml(html, ctx) {
  const $ = cheerio.load(`<div id="__root">${html}</div>`, null, false);
  const root = $('#__root');

  // code blocks
  root.find('pre > code').each((_, el) => {
    const $code = $(el);
    const cls = $code.attr('class') || '';
    const lang = cls.replace(/^language-/, '').trim();
    const text = $code.text().replace(/\n$/, '');
    // Blueprint graph diagrams: ```blueprint fences containing a JSON graph spec render to an Unreal-style SVG.
    if ((lang === 'blueprint' || lang === 'bp') && text.trim().startsWith('{')) {
      let spec;
      try { spec = JSON.parse(text); } catch (e) { throw new Error(`Blueprint diagram JSON error in ${ctx.slug || 'page'}: ${e.message}`); }
      ctx.bpCounter = (ctx.bpCounter || 0) + 1;
      const base = (ctx.slug || 'page').replace(/[^a-z0-9]+/gi, '-');
      const fileName = `${base}-${String(spec.id || ctx.bpCounter).replace(/[^a-z0-9-]+/gi, '-').toLowerCase()}.svg`;
      if (BLUEPRINT_SVGS.has(fileName)) throw new Error(`Duplicate Blueprint diagram file name ${fileName}`);
      const { svg, width, height, warnings } = renderBlueprintSvg(spec, { name: fileName });
      BLUEPRINT_WARNINGS.push(...warnings);
      BLUEPRINT_SVGS.set(fileName, svg);
      const alt = spec.title || spec.caption || 'Unreal Engine Blueprint graph';
      const cap = spec.caption ? `<figcaption>${esc(spec.caption)}</figcaption>` : '';
      $code.parent('pre').replaceWith(`<figure class="figure bp-figure" data-graph="${esc(spec.graph || 'Blueprint Graph')}"><img class="bp-diagram" src="${ctx.prefix}assets/blueprints/${fileName}" alt="${esc(alt)}" width="${width}" height="${height}" loading="lazy" decoding="async">${cap}</figure>`);
      return;
    }
    const { html: inner, label, langClass } = highlightCode(text, lang);
    const $pre = $code.parent('pre');
    const block = `<div class="code-block"><div class="cb-head"><span class="cb-lang">${esc(label)}</span><button class="copy-btn" type="button" data-copy aria-label="Copy code"><svg class="icon icon-sm" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg><span>Copy</span></button></div><pre><code class="hljs language-${esc(langClass)}">${inner}</code></pre></div>`;
    $pre.replaceWith(block);
  });

  // links
  root.find('a[href]').each((_, el) => {
    const $a = $(el);
    let href = $a.attr('href') || '';
    if (href.startsWith('doc:') || href.startsWith('doc/')) {
      let target = href.slice(4).replace(/^\/+/, '');
      let anchor = '';
      const hi = target.indexOf('#');
      if (hi >= 0) { anchor = target.slice(hi); target = target.slice(0, hi); }
      if (target.endsWith('/')) target += 'index.html';
      else if (!/\.[a-z0-9]+$/i.test(target)) target += '/index.html';
      href = `${ctx.prefix}docs/${target}${anchor}`;
    } else if (href.startsWith('media/')) {
      href = ctx.prefix + resolveMedia(href);
    } else if (/^https?:\/\//i.test(href)) {
      $a.attr('target', '_blank').attr('rel', 'noopener noreferrer');
    }
    $a.attr('href', href);
  });

  // images -> figures
  root.find('img').each((_, el) => {
    const $img = $(el);
    let src = $img.attr('src') || '';
    if (src.startsWith('media/')) src = ctx.prefix + resolveMedia(src);
    $img.attr('src', src);
    const alt = $img.attr('alt') || '';
    const title = $img.attr('title') || '';
    const caption = title || alt;
    $img.attr('loading', 'lazy').attr('decoding', 'async').removeAttr('title');
    const $p = $img.parent('p');
    if ($p.length && $p.children().length === 1 && $p.text().trim() === '') {
      const capHtml = caption ? `<figcaption>${esc(caption)}</figcaption>` : '';
      $p.replaceWith(`<figure class="figure">${$.html($img)}${capHtml}</figure>`);
    } else if (!$img.parent('figure').length) {
      $img.wrap('<figure class="figure" style="margin:0"></figure>');
    }
  });

  // tables
  root.find('table').each((_, el) => { $(el).wrap('<div class="table-wrap"></div>'); });

  // headings + TOC
  const used = new Map(); const toc = [];
  root.find('h2, h3').each((_, el) => {
    const $h = $(el);
    const text = $h.text().replace(/\s+/g, ' ').trim();
    let id = $h.attr('id') || slugify(text);
    if (used.has(id)) { const n = used.get(id) + 1; used.set(id, n); id = `${id}-${n}`; } else used.set(id, 1);
    $h.attr('id', id);
    $h.prepend(`<a class="heading-anchor" href="#${id}" aria-label="Link to ${esc(text)}">#</a>`);
    toc.push({ level: el.tagName.toLowerCase(), id, text });
  });
  // task list checkboxes
  root.find('input[type="checkbox"]').not('.chk-box, .lp-box').attr('disabled', 'disabled').addClass('task-check');
  return { html: root.html(), toc };
}

function renderMarkdown(md, ctx) {
  const raw = renderRawBlocks(md, ctx);
  const { html, toc } = postprocessHtml(raw, ctx);
  const $text = cheerio.load(`<div id="r">${html}</div>`); // strip for text
  const text = $text('#r').text().replace(/[ \t]+/g, ' ').replace(/\n\s*\n\s*\n+/g, '\n\n').trim();
  return { html, toc, text };
}

// ---------- load content ----------
async function walkDir(dir) {
  const out = [];
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...await walkDir(p));
    else if (e.name.endsWith('.md')) out.push(p);
  }
  return out;
}

async function loadPages() {
  const pages = [];
  let files = [];
  try { files = await walkDir(CONTENT); } catch { files = []; }
  for (const file of files.sort()) {
    const raw = await fs.readFile(file, 'utf8');
    const parsed = matter(raw);
    const fm = parsed.data || {};
    const rel = path.relative(CONTENT, file).replaceAll('\\', '/');
    const section = fm.section || rel.split('/')[0];
    const fileSlug = path.basename(file, '.md');
    if (!SECTION_BY_ID[section]) { console.warn(`WARN: ${rel} has unknown section "${section}", skipping`); continue; }
    const page = {
      title: fm.title || fileSlug, description: fm.description || '', section, fileSlug, slug: `${section}/${fileSlug}`,
      order: Number.isFinite(fm.order) ? fm.order : 999, tags: fm.tags || [], level: fm.level || '', updated: fm.updated || TODAY,
      badge: fm.badge || '', navTitle: fm.navTitle || '', icon: fm.icon || '', featured: !!fm.featured, draft: !!fm.draft,
      official: fm.official || [], body: parsed.content,
    };
    if (page.draft) continue;
    pages.push(page);
  }
  pages.sort((a, b) => (SECTION_BY_ID[a.section].order - SECTION_BY_ID[b.section].order) || (a.order - b.order) || a.title.localeCompare(b.title));
  return pages;
}

// ---------- API data ----------
async function buildApiData() {
  let api = [];
  try { api = JSON.parse(await fs.readFile('research/api-index.json', 'utf8')); } catch { console.warn('WARN: research/api-index.json missing'); }
  const areaCode = { Runtime: 'R', Editor: 'E', Developer: 'D', Plugins: 'P' };
  const compact = api.map(e => [e.n, e.k === 'class' ? (e.n.startsWith('A') ? 'a' : e.n.startsWith('U') ? 'u' : 'c') : e.k === 'struct' ? 's' : e.k === 'enum' ? 'e' : 'i', areaCode[e.a] || 'P', e.mod, e.sub || '']);
  const curNames = new Set(CURATED_API.map(c => c.name));
  const byName = new Map();
  for (const e of api) {
    const cur = byName.get(e.n);
    const rank = (e.a === 'Plugins' ? 5 : 0) + (e.sub ? 1 : 0);
    if (!cur || rank < cur._rank) byName.set(e.n, { ...e, _rank: rank });
  }
  const curated = CURATED_API.map(c => {
    const e = byName.get(c.name);
    return { ...c, url: e?.u || `https://dev.epicgames.com/documentation/en-us/unreal-engine/API?application_version=5.9`, header: e?.h || '', module: e?.mod || '', groupPath: e?.grp || '', sub: e?.sub || '', kind: e?.k || 'class', area: e?.a || '' };
  });
  // top API list for palette: curated + engine area U/A classes with UCLASS-like prefixes, capped
  const topNames = new Set(curated.map(c => c.name));
  const top = curated.map(c => [c.name, 'class', c.module || '', c.group || 'Curated']);
  const priorityAreas = new Set(['Runtime', 'Editor', 'Developer']);
  for (const e of api) {
    if (top.length >= 2200) break;
    if (topNames.has(e.n)) continue;
    if (priorityAreas.has(e.a) && /^[UAFE]/.test(e.n) && e.n.length > 3 && (e.a === 'Runtime' || e.mod === 'UMG' || e.mod === 'EnhancedInput' || e.mod === 'Slate')) {
      topNames.add(e.n); top.push([e.n, e.k === 'struct' ? 'struct' : e.k === 'enum' ? 'enum' : e.k === 'interface' ? 'interface' : 'class', e.mod, e.a]);
    }
  }
  await write('assets/data/api-index.js', `window.__API_FULL__=${JSON.stringify(compact)};\nwindow.__API_CURATED__=${JSON.stringify(curated)};\n`);
  return { count: api.length, top, curated };
}

// ---------- build ----------
await fs.rm(DIST, { recursive: true, force: true });
await ensureDir(DIST);

// copy static
await fs.cp('public', DIST, { recursive: true });
await ensureDir(path.join(DIST, 'assets/css')); await ensureDir(path.join(DIST, 'assets/js'));
await fs.copyFile('src/styles.css', path.join(DIST, 'assets/css/site.css'));
await fs.copyFile('src/client.js', path.join(DIST, 'assets/js/site.js'));
if (fss.existsSync('src/api.js')) await fs.copyFile('src/api.js', path.join(DIST, 'assets/js/api.js'));

const pages = await loadPages();
const pagesBySection = Object.fromEntries(SECTIONS.map(s => [s.id, []]));
for (const p of pages) pagesBySection[p.section].push(p);
for (const sec of SECTIONS) {
  const firstSlug = pagesBySection[sec.id][0]?.slug || sec.id;
  for (const p of pagesBySection[sec.id]) p.sectionHref = firstSlug;
}

// render markdown pages
const rendered = new Map();
for (const page of pages) {
  const ctx = { prefix: '../../../', tabCounter: 0, slug: page.slug, bpCounter: 0 };
  const { html, toc, text } = renderMarkdown(page.body, ctx);
  const words = text.split(/\s+/).filter(Boolean).length;
  page.wordCount = words; page.readingTime = Math.max(1, Math.round(words / 215));
  page.text = text; page.toc = toc; page.contentHtml = html;
  rendered.set(page.slug, page);
}

// Blueprint diagrams
for (const [fileName, svg] of BLUEPRINT_SVGS) await write(path.join('assets/blueprints', fileName), svg);
if (BLUEPRINT_WARNINGS.length) { console.warn(`Blueprint diagram layout warnings (${BLUEPRINT_WARNINGS.length}):`); for (const w of BLUEPRINT_WARNINGS) console.warn('  - ' + w); }

// docs pages
for (let i = 0; i < pages.length; i++) {
  const page = pages[i];
  const sec = SECTION_BY_ID[page.section];
  const prev = pages[i - 1] || null; const next = pages[i + 1] || null;
  const prefix = '../../../';
  const sidebarHtml = T.sidebar({ prefix, pagesBySection, currentSlug: page.slug, openSection: page.section });
  const tocHtml = page.toc.length ? `<ul class="toc-list">${page.toc.map(h => `<li class="toc-${h.level}"><a href="#${h.id}" data-toc-link="${h.id}">${esc(h.text)}</a></li>`).join('')}</ul>` : '<p style="font-size:12.5px;color:var(--muted);margin:0">No sections on this page.</p>';
  const navHtml = `<nav class="prev-next" aria-label="Previous and next guide">
    ${prev ? `<a class="pn-card prev" href="${prefix}docs/${prev.slug}/"><span class="pn-label">${T.icon('arrow-left', 'icon')} Previous</span><strong>${esc(prev.title)}</strong></a>` : `<span></span>`}
    ${next ? `<a class="pn-card next" href="${prefix}docs/${next.slug}/"><span class="pn-label">Next ${T.icon('arrow-right', 'icon')}</span><strong>${esc(next.title)}</strong></a>` : `<a class="pn-card next" href="${prefix}api/"><span class="pn-label">Next ${T.icon('arrow-right', 'icon')}</span><strong>Explore the API Explorer</strong></a>`}
  </nav>`;
  const html = T.docPage({ page, contentHtml: page.contentHtml, tocHtml, sidebarHtml, footerHtml: T.footer({ prefix }), navHtml, paletteHtml: T.paletteAndLightbox({ prefix }), prefix, prev, next, section: sec, relatedSources: page.official });
  await write(path.join('docs', page.section, page.fileSlug, 'index.html'), fileifyLinks(html));
}

// history data (update log, driven by content/history.json) — also feeds the front-page Latest News rail
let historyEntries = [];
try { historyEntries = JSON.parse(await fs.readFile('content/history.json', 'utf8')); } catch (e) { console.warn(`WARN: content/history.json missing or invalid (${e.message})`); }
if (!Array.isArray(historyEntries)) historyEntries = [];
historyEntries = historyEntries.filter(e => e && e.date).sort((a, b) => String(b.date).localeCompare(String(a.date)));
const HISTORY_ACCENTS = ['fuchsia', 'cyan', 'violet', 'amber', 'emerald', 'blue', 'pink', 'orange', 'teal', 'lime'];
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const formatHistoryDate = (d) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d));
  if (!m) return String(d);
  return `${MONTH_NAMES[Number(m[2]) - 1]} ${Number(m[3])}, ${m[1]}`;
};
const formatShortDate = (d) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d));
  if (!m) return String(d);
  return `${MONTH_SHORT[Number(m[2]) - 1]} ${Number(m[3])}, ${m[1]}`;
};
const monthKeyOf = (d) => { const m = /^(\d{4})-(\d{2})/.exec(String(d)); return m ? `${m[1]}-${m[2]}` : 'undated'; };
const monthLabelOf = (key) => { const m = /^(\d{4})-(\d{2})$/.exec(key); return m ? `${MONTH_NAMES[Number(m[2]) - 1]} ${m[1]}` : 'Undated'; };
const monthShortOf = (key) => { const m = /^(\d{4})-(\d{2})$/.exec(key); return m ? `${MONTH_SHORT[Number(m[2]) - 1]} ${m[1]}` : 'Undated'; };
const normSlug = (s) => String(s || '').replace(/^\/?(?:dist\/)?docs\//, '').replace(/\/index\.html$/, '').replace(/\/$/, '');
const pageTitleBySlug = new Map(pages.map(p => [p.slug, p.navTitle || p.title]));
const guideTitle = (slug) => pageTitleBySlug.get(slug) || slug.split('/').pop().replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
// News change items may be a plain string, { slug, label } (a docs guide), or { href, title, label } (any site path under dist/, e.g. api/classes/).
const newsChangeText = (c) => typeof c === 'string' ? c : ((c && (c.label || c.text || c.title)) || '');
const normSiteHref = (h) => {
  let v = String(h || '').trim();
  if (!v || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(v)) return '';
  v = v.replace(/^(?:\.\.\/)+/, '').replace(/^\/+/, '').replace(/^dist\//, '');
  const [p] = v.split(/[?#]/);
  if (p && !p.endsWith('/') && !/\.[a-z0-9]+$/i.test(p)) v = p + '/' + v.slice(p.length);
  return v;
};
const siteHrefTitle = (href) => {
  const clean = href.replace(/index\.html$/, '');
  if (/^docs\//.test(clean)) { const slug = normSlug(clean); if (pageTitleBySlug.has(slug)) return guideTitle(slug); }
  if (/^api\/classes\/?$/.test(clean)) return 'Class & Module Reference';
  if (/^api\/?$/.test(clean)) return 'C++ API Explorer';
  const m = /^api\/classes\/([^/]+)\/?$/.exec(clean);
  if (m) return m[1];
  if (/^learn\/?$/.test(clean)) return 'Learning Paths';
  return clean.replace(/\/$/, '').split('/').pop().replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) || 'Open';
};
// Returns { path, title } (path relative to dist/) for a change item that links somewhere, else null.
const newsChangeLink = (c) => {
  if (!c || typeof c === 'string') return null;
  if (c.slug) {
    const slug = normSlug(c.slug);
    if (pageTitleBySlug.has(slug)) return { path: `docs/${slug}/`, title: guideTitle(slug) };
  }
  if (c.href) {
    const href = normSiteHref(c.href);
    if (href) return { path: href, title: c.title || siteHrefTitle(href) };
  }
  return null;
};
// All link targets for a news entry: linked changes first, then optional e.links [{ label, href }].
const newsEntryLinks = (e, changes) => {
  const out = [];
  const seen = new Set();
  const add = (l) => { if (l && l.path && !seen.has(l.path)) { seen.add(l.path); out.push(l); } };
  for (const c of changes) add(newsChangeLink(c));
  for (const l of Array.isArray(e.links) ? e.links : []) {
    if (!l || typeof l !== 'object') continue;
    if (l.slug) { const slug = normSlug(l.slug); if (pageTitleBySlug.has(slug)) { add({ path: `docs/${slug}/`, title: l.label || guideTitle(slug) }); continue; } }
    const href = normSiteHref(l.href);
    if (href) add({ path: href, title: l.label || l.title || siteHrefTitle(href) });
  }
  return out;
};
// Anchors keep the original update-<date> scheme so existing links to history cards keep working.
const newsItems = historyEntries.map((e, idx) => ({
  e, idx,
  anchor: `update-${e.date}${historyEntries.slice(0, idx).some(x => x.date === e.date) ? `-${idx}` : ''}`,
  month: monthKeyOf(e.date),
  changes: Array.isArray(e.changes) ? e.changes : [],
  sources: Array.isArray(e.sources) ? e.sources : [],
}));
const newsMonths = [];
for (const it of newsItems) {
  let m = newsMonths.find(x => x.key === it.month);
  if (!m) { m = { key: it.month, label: monthLabelOf(it.month), count: 0 }; newsMonths.push(m); }
  m.count++;
}
const latestMonth = newsMonths[0] || null;
const cardsWord = (n) => `${n} card${n === 1 ? '' : 's'}`;

// Front-page Latest News rail: the 5 most recent history entries as compact cards.
function buildNewsRail() {
  if (!newsItems.length || !latestMonth) return '';
  const cards = newsItems.slice(0, 5).map(({ e, idx, anchor, month, changes }) => {
    const accent = HISTORY_ACCENTS[idx % HISTORY_ACCENTS.length];
    const links = newsEntryLinks(e, changes);
    const headingHref = links.length ? links[0].path : `history/#${anchor}`;
    const CHIP_LIMIT = 4;
    const chips = links.slice(0, CHIP_LIMIT).map(l => `<a class="news-chip" href="${esc(l.path)}" title="${esc(l.title)}">${esc(l.title)}</a>`);
    if (links.length > CHIP_LIMIT) chips.push(`<a class="news-chip news-chip-more" href="history/#${anchor}">+${links.length - CHIP_LIMIT} more</a>`);
    return `<article class="news-card news-card-compact accent-${accent}" data-month="${esc(month)}">
      <div class="news-card-top"><a class="news-date" href="history/#${anchor}">${T.icon('calendar', 'icon icon-sm')} <time datetime="${esc(e.date)}">${esc(formatShortDate(e.date))}</time></a>${idx === 0 ? '<span class="news-new">New</span>' : ''}</div>
      <h3 class="news-card-title"><a href="${esc(headingHref)}">${esc(e.title || 'Update')}</a></h3>
      ${e.summary ? `<p class="news-card-summary">${esc(e.summary)}</p>` : ''}
      ${chips.length ? `<div class="news-chips">${chips.join('')}</div>` : ''}
    </article>`;
  }).join('\n');
  return `<aside class="home-news-rail" aria-labelledby="latest-news-title">
  <div class="home-news-inner">
    <div class="news-rail-head">
      <h2 id="latest-news-title">${T.icon('newspaper', 'icon')} Latest News</h2>
      <span class="news-month-badge">${esc(monthShortOf(latestMonth.key))}</span>
      <a class="rss-pill" href="feed.xml" title="Subscribe to Unreal 5.9 Docs News RSS feed">${T.icon('rss', 'icon icon-sm')} RSS</a>
      <a class="news-rail-all" href="history/">Archive ${T.icon('arrow-right', 'icon icon-sm')}</a>
    </div>
    <p class="news-rail-sub">New guides and verified Unreal Engine 5.9 updates, newest first.</p>
    <div class="news-rail-list">
${cards}
    </div>
    <a class="news-rail-cta" href="history/?month=${esc(latestMonth.key)}">View all ${esc(latestMonth.label)} updates (${latestMonth.count}) ${T.icon('arrow-right', 'icon icon-sm')}</a>
  </div>
</aside>`;
}
const newsRailHtml = buildNewsRail();

// home
const homeHtml = T.homePage({ pagesBySection, pageCount: pages.length, newsRailHtml, classCount: CLASSES.length, moduleCount: MODULES.length }).replaceAll('media/release-04.png', resolveMedia('media/release-04.png'));
await write('index.html', fileifyLinks(homeHtml));

// API data + page
const apiData = await buildApiData();
const apiPageHtml = `<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>C++ API Explorer — ${SITE.name}</title>
<meta name="description" content="Search 64,000+ Unreal Engine 5.9 C++ classes, structs, enums, and interfaces parsed from the installed engine headers, with curated tours of core classes.">
<meta name="theme-color" content="#060916">
${T.seoTags({ title: 'C++ API Explorer', description: 'Search 64,000+ Unreal Engine 5.9 C++ classes, structs, enums, and interfaces parsed from the installed engine headers, with curated tours of core classes.', canonical: 'dist/api/', prefix: '../' })}
<link rel="icon" type="image/svg+xml" href="../assets/favicon.svg">
<link rel="alternate" type="application/rss+xml" title="Unreal Engine 5.9 Docs — News &amp; Updates" href="/unreal-5-9-docs/feed.xml">
<script>try{var t=localStorage.getItem('ue59-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t;}catch(e){}</script>
<link rel="stylesheet" href="../assets/css/site.css">
</head>
<body data-page="api" data-root="../" class="no-sidebar">
<a class="skip-link" href="#main">Skip to content</a>
${T.topbar({ prefix: '../', active: 'api', page: 'api' })}
<div class="page-shell" style="padding-top:0">
<main id="main" class="main">
<section class="page-hero">
  <div class="page-hero-inner">
    <div class="eyebrow">${T.icon('braces', 'icon icon-sm')} C++ API Explorer · Unreal Engine 5.9.0</div>
    <h1>64,000+ engine symbols, instantly searchable.</h1>
    <p>Every class, struct, enum, and interface parsed from the UE 5.9 headers installed on this machine. Start with a curated class tour, or search the full engine and plugin index.</p>
    <div class="hero-stats">
      <div class="hero-stat"><b>${apiData.count.toLocaleString()}</b><span>indexed C++ symbols</span></div>
      <div class="hero-stat"><b>${apiData.curated.length}</b><span>curated class tours</span></div>
      <div class="hero-stat"><b>5.9.0</b><span>local headers · CL 61469031</span></div>
      <div class="hero-stat"><b>961</b><span>plugins scanned</span></div>
    </div>
  </div>
</section>
<div class="page-wrap">
  <div class="api-cref-banner">
    <div class="api-cref-banner-text">
      <strong>Friendly Class &amp; Module Reference (${CLASSES.length} Core UE 5.9 Classes)</strong>
      <span>Plain-English overviews, verified <code>#include</code> paths, Blueprint equivalents, and game-style C++ snippets — plus a guide to all 64,355 engine symbols.</span>
    </div>
    <div class="api-cref-banner-actions">
      <a class="btn btn-primary btn-sm" href="classes/">${T.icon('book-open', 'icon icon-sm')} Browse Class &amp; Module Reference (${CLASSES.length})</a>
      <a class="btn btn-outline btn-sm" href="../docs/reference/understanding-engine-symbols/">${T.icon('layers', 'icon icon-sm')} 64k Symbols Explained</a>
    </div>
  </div>
  <div class="api-toolbar">
    <div class="api-search-wrap">${T.icon('search')}<input class="api-search" id="api-search" type="search" placeholder="Search AActor, UGameplayStatics, FVector, EnhancedInput…" autocomplete="off" spellcheck="false" aria-label="Search C++ API"></div>
    <select class="api-select" id="api-area" aria-label="Filter by area">
      <option value="all">All areas</option><option value="R">Runtime</option><option value="E">Editor</option><option value="D">Developer</option><option value="P">Plugins</option>
    </select>
    <select class="api-select" id="api-kind" aria-label="Filter by kind">
      <option value="all">All kinds</option><option value="u">UObject classes</option><option value="a">AActor classes</option><option value="c">Other classes</option><option value="s">Structs</option><option value="e">Enums</option><option value="i">Interfaces</option>
    </select>
    <select class="api-select" id="api-module" aria-label="Filter by module"><option value="all">All modules</option></select>
    <label class="api-toggle"><input type="checkbox" id="api-cref-only"> Has Class Reference (${CLASSES.length})</label>
    <label class="api-toggle"><input type="checkbox" id="api-curated-only"> Curated only</label>
  </div>
  <div class="api-quick" id="api-quick"><span class="label">Quick jump</span></div>
  <div class="api-layout">
    <aside class="api-side" aria-label="API filters">
      <div class="api-side-card"><h4>Area</h4><div id="api-area-facets"></div></div>
      <div class="api-side-card"><h4>Symbol kind</h4><div id="api-kind-facets"></div></div>
      <div class="api-side-card" style="font-size:12.5px;color:var(--muted);line-height:1.6">
        <h4>How this index works</h4>
        Parsed from <code style="font-family:var(--font-mono);font-size:11.5px">Engine/Source</code> and <code style="font-family:var(--font-mono);font-size:11.5px">Engine/Plugins</code> on the local UE 5.9 install. Official per-member signatures live on Epic’s API reference — each drawer links out.
      </div>
    </aside>
    <div class="api-main">
      <div class="api-summary"><span id="api-summary">Loading index…</span><span id="api-loaded"></span></div>
      <div class="api-table-wrap">
        <table class="api-table" aria-label="C++ API symbols">
          <thead><tr><th>Symbol</th><th>Kind</th><th>Module</th><th>Header path</th></tr></thead>
          <tbody id="api-tbody"></tbody>
        </table>
        <div class="api-empty" id="api-empty" hidden><strong>No symbols match that search.</strong>Try a shorter name, clear the filters, or switch the area to All.</div>
        <div class="api-more" id="api-more" hidden><button class="btn btn-outline btn-sm" type="button" id="api-load-more">Load more</button><span id="api-shown" style="font-size:12px;color:var(--muted)"></span></div>
      </div>
      <p class="api-note">Tip: press <kbd>Ctrl K</kbd> anywhere to search guides and top API symbols together. Open any row for its module, header path, official Epic link, and a curated summary when available.</p>
    </div>
  </div>
</div>
${T.footer({ prefix: '../' })}
</div>
<div class="api-drawer-overlay" id="api-drawer-overlay"></div>
<aside class="api-drawer" id="api-drawer" aria-label="Symbol details" aria-hidden="true"></aside>
${T.paletteAndLightbox({ prefix: '../' })}
<script defer src="../assets/data/api-index.js"></script>
<script defer src="../assets/js/site.js"></script>
<script>window.__CLASS_REF_NAMES__=${JSON.stringify(CLASSES.map(c => c.name))};</script>
<script defer src="../assets/js/api.js"></script>
</body>
</html>`;
await write('api/index.html', fileifyLinks(apiPageHtml));

// Class & Module Reference (dist/api/classes/)
function renderClassCode(code, lang = 'cpp', title = 'C++') {
  const highlighted = hljs.highlight(code, { language: lang }).value;
  return `<div class="code-block"><div class="code-head"><span class="code-lang">${esc(title)}</span><button class="copy-btn" type="button" data-copy>${T.icon('copy', 'icon icon-sm')} Copy</button></div><pre><code class="hljs language-${esc(lang)}">${highlighted}</code></pre></div>`;
}
function classToMarkdown(cls) {
  const lines = [
    `# ${cls.name} — Unreal Engine 5.9 Class Reference`,
    '',
    `> ${cls.oneLiner}`,
    '',
    `- **Module:** \`${cls.module}\` (\`PublicDependencyModuleNames.Add("${cls.buildCs}");\`)`,
    `- **Include:** \`#include "${cls.include}"\``,
    `- **Category:** ${cls.category}`,
    `- **Canonical URL:** ${SITE.siteUrl}/dist/api/classes/${cls.name}/`,
    '',
    '## Overview',
    '',
    cls.overview,
    '',
    `**When to use:** ${cls.whenToUse}`,
    '',
  ];
  if (cls.properties?.length) {
    lines.push('## Key Properties', '');
    for (const p of cls.properties) lines.push(`- \`${p.name}\` (\`${p.type}\`): ${p.desc}`);
    lines.push('');
  }
  if (cls.lifecycle?.length) {
    lines.push('## Key Lifecycle Events', '');
    for (const ev of cls.lifecycle) lines.push(`- \`${ev.name}\`: ${ev.desc}`);
    lines.push('');
  }
  lines.push('## Core Functions', '');
  for (const fn of cls.functions) {
    lines.push(`### ${fn.name}`, '', `\`\`\`cpp
${fn.signature}
\`\`\``, '', fn.summary, '');
    if (fn.params?.length) {
      for (const [pn, pd] of fn.params) lines.push(`- \`${pn}\`: ${pd}`);
      lines.push('');
    }
    if (fn.blueprint) lines.push(`**Blueprint node:** ${fn.blueprint}`, '');
    if (fn.gotcha) lines.push(`**Gotcha:** ${fn.gotcha}`, '');
    lines.push(`\`\`\`cpp
${fn.snippet}
\`\`\``, '');
  }
  return lines.join('\n');
}

const classRefIndexHtml = T.classRefIndexPage({ classes: CLASSES, modules: MODULES, categories: CLASS_CATEGORIES });
await write('api/classes/index.html', fileifyLinks(classRefIndexHtml));
for (const cls of CLASSES) {
  const detailHtml = T.classRefDetailPage({ cls, classByName: CLASS_BY_NAME, renderCode: renderClassCode });
  await write(`api/classes/${cls.name}/index.html`, fileifyLinks(detailHtml));
  await write(`raw/classes/${cls.name}.md`, classToMarkdown(cls));
}

// learn page
const learnCards = LEARNING_PATHS.map(p => `<section class="learn-card accent-${p.accent}" id="${p.id}" data-path="${p.id}">
  <div class="learn-head">
    <span class="lh-icon">${T.icon(p.icon, 'icon icon-xl')}</span>
    <div><h2>${esc(p.title)}</h2><p>${esc(p.description)}</p></div>
    <div class="lh-meta">
      <span class="lh-duration">${T.icon('clock', 'icon icon-sm')} ${esc(p.duration)}</span>
      <div class="learn-progress"><div class="bar"><i data-path-bar="${p.id}"></i></div><span class="pct" data-path-pct="${p.id}">0%</span></div>
    </div>
  </div>
  <ol class="learn-steps">${p.steps.map((s, k) => `<li class="learn-step" data-step="${p.id}:${k}"><button class="step-check" type="button" aria-label="Mark step complete" data-step-check>${T.icon('check', 'icon')}</button><span class="step-num">${String(k + 1).padStart(2, '0')}</span><a class="step-link" href="../${s.href}">${esc(s.label)}</a><a class="step-go" href="../${s.href}" aria-label="Open guide">${T.icon('arrow-up-right', 'icon icon-sm')}</a></li>`).join('')}</ol>
</section>`).join('\n');
const learnHtml = `${T.head({ title: 'Learning Paths', description: 'Role-based learning paths for Unreal Engine 5.9: newcomer, C++ programmer, rendering and environments, animation/audio/UI.', prefix: '../', page: 'learn', canonical: 'dist/learn/' })}
${T.topbar({ prefix: '../', active: 'learn', page: 'learn' })}
<div class="page-shell" style="padding-top:0">
<main id="main" class="main">
<section class="page-hero"><div class="page-hero-inner">
  <div class="eyebrow">${T.icon('route', 'icon icon-sm')} Learning paths</div>
  <h1>Pick a route. Track every step.</h1>
  <p>${LEARNING_PATHS.length} guided sequences through the manual—including the hands-on Tetris tutorial. Check off steps as you finish them — progress is stored locally in this browser.</p>
  <div class="hero-stats"><div class="hero-stat"><b>${LEARNING_PATHS.length}</b><span>learning paths</span></div><div class="hero-stat"><b>${LEARNING_PATHS.reduce((n, p) => n + p.steps.length, 0)}</b><span>curated steps</span></div><div class="hero-stat"><b>2–4 wks</b><span>typical pace per path</span></div></div>
</div></section>
<div class="page-wrap"><div class="learn-grid">${learnCards}</div></div>
${T.footer({ prefix: '../' })}
</div>
${T.paletteAndLightbox({ prefix: '../' })}
<script defer src="../assets/js/site.js"></script>
</body></html>`;
await write('learn/index.html', fileifyLinks(learnHtml));

// News & Archive page (kept at history/ so existing links and bookmarks keep working)
const historyDays = new Set(historyEntries.map(e => e.date)).size;
const historyChangeCount = historyEntries.reduce((n, e) => n + (Array.isArray(e.changes) ? e.changes.length : 0), 0);
const historyLast = historyEntries[0]?.date || SITE.updated;
const newsArchiveCards = [];
let lastMonthShown = null;
for (const { e, idx, anchor, month, changes, sources } of newsItems) {
  const accent = HISTORY_ACCENTS[idx % HISTORY_ACCENTS.length];
  if (month !== lastMonthShown) {
    const mc = newsMonths.find(x => x.key === month);
    newsArchiveCards.push(`<h2 class="news-month-heading" data-month-heading="${esc(month)}"><span>${esc(monthLabelOf(month))}</span><span class="news-month-count">${cardsWord(mc.count)}</span></h2>`);
    lastMonthShown = month;
  }
  const entryLinks = newsEntryLinks(e, changes);
  const titleHtml = entryLinks.length
    ? `<a href="../${esc(entryLinks[0].path)}">${esc(e.title || 'Update')}</a>`
    : esc(e.title || 'Update');
  const shownPaths = new Set();
  const changeItems = changes.map(c => {
    const label = esc(newsChangeText(c));
    const link = newsChangeLink(c);
    if (link) shownPaths.add(link.path);
    if (!label && !link) return '';
    return link
      ? `<li>${T.icon('file-pen-line', 'icon icon-sm')}<div><a class="news-change-link" href="../${esc(link.path)}">${esc(link.title)}</a>${label ? `<span class="news-change-text">${label}</span>` : ''}</div></li>`
      : `<li>${T.icon('circle-check', 'icon icon-sm')}<div><span class="news-change-text">${label}</span></div></li>`;
  }).filter(Boolean).join('\n        ');
  // Same chip bar as the Home Page Latest News rail: every unique linked page for this entry,
  // shown right under the summary. Cap at 8; the full list stays in "New & updated sections".
  const ARCHIVE_CHIP_LIMIT = 8;
  const archiveChips = entryLinks.slice(0, ARCHIVE_CHIP_LIMIT).map(l => `<a class="news-chip" href="../${esc(l.path)}" title="${esc(l.title)}">${esc(l.title)}</a>`);
  if (entryLinks.length > ARCHIVE_CHIP_LIMIT) archiveChips.push(`<span class="news-chip news-chip-more">+${entryLinks.length - ARCHIVE_CHIP_LIMIT} more</span>`);
  const extraChips = archiveChips.length ? `<div class="news-chips">${archiveChips.join('')}</div>` : '';
  const validSources = sources.filter(src => src && src.url);
  const sourceItems = validSources.map(src => `<li><a href="${esc(src.url)}" target="_blank" rel="noopener">${T.icon('external-link', 'icon icon-sm')}${esc(src.title || src.url)}</a></li>`).join('\n        ');
  newsArchiveCards.push(`<article class="news-card news-archive-card accent-${accent}" id="${anchor}" data-month="${esc(month)}">
  <div class="news-card-top">
    <a class="news-date" href="#${anchor}">${T.icon('calendar', 'icon icon-sm')} <time datetime="${esc(e.date)}">${esc(formatHistoryDate(e.date))}</time></a>
    ${idx === 0 ? '<span class="news-new">Latest</span>' : ''}
  </div>
  <h3 class="news-card-title">${titleHtml}</h3>
  ${e.summary ? `<p class="news-card-summary">${esc(e.summary)}</p>` : ''}
  ${extraChips}
  ${changeItems ? `<div class="news-archive-changes"><h4 class="history-sub">${T.icon('list-checks', 'icon icon-sm')} New &amp; updated sections</h4>\n    <ul class="history-changes news-change-list">\n        ${changeItems}\n    </ul></div>` : ''}
  ${sourceItems ? `<details class="news-sources"><summary>${T.icon('book-open', 'icon icon-sm')} Official sources (${validSources.length})</summary>\n    <ul class="history-sources">\n        ${sourceItems}\n    </ul></details>` : ''}
</article>`);
}
const monthOptions = newsMonths.map((m, i) => `<option value="${esc(m.key)}"${i === 0 ? ' selected' : ''}>${esc(m.label)} (${cardsWord(m.count)})</option>`).join('')
  + `<option value="all">All months (${cardsWord(newsItems.length)})</option>`;
const initialPill = latestMonth ? `Showing ${latestMonth.count} update${latestMonth.count === 1 ? '' : 's'} in ${latestMonth.label}` : 'No updates yet';
const historyHtml = `${T.head({ title: 'News & Update Archive', description: 'News and monthly archive of every update to the Unreal 5.9 Docs site: new guides, corrections, and newly verified Unreal Engine 5.9 information.', prefix: '../', page: 'history', canonical: 'dist/history/' })}
${T.topbar({ prefix: '../', active: 'history', page: 'history' })}
<div class="page-shell" style="padding-top:0">
<main id="main" class="main">
<section class="page-hero"><div class="page-hero-inner">
  <div class="eyebrow">${T.icon('newspaper', 'icon icon-sm')} News &amp; update archive</div>
  <h1>News &amp; Update Archive</h1>
  <p>Every new guide and verified Unreal Engine 5.9 update to this manual, newest first. Daily updates appear here automatically as news cards, and the month archive lets you browse everything added in any month.</p>
  <div class="hero-stats"><div class="hero-stat"><b>${historyEntries.length}</b><span>news card${historyEntries.length === 1 ? '' : 's'}</span></div><div class="hero-stat"><b>${newsMonths.length}</b><span>month${newsMonths.length === 1 ? '' : 's'} archived</span></div><div class="hero-stat"><b>${historyChangeCount}</b><span>recorded changes</span></div><div class="hero-stat"><b>${esc(historyLast)}</b><span>last updated</span></div></div>
</div></section>
<div class="page-wrap news-archive-wrap">
${newsMonths.length ? `<div class="news-archive-bar" id="news-archive-bar">
    <label class="news-month-label" for="news-month-select">${T.icon('calendar-days', 'icon icon-sm')} Month archive</label>
    <div class="news-select-wrap"><select id="news-month-select" aria-controls="news-archive-list">${monthOptions}</select>${T.icon('chevron-down', 'icon icon-sm')}</div>
    <span class="news-count-pill" id="news-count-pill" aria-live="polite">${esc(initialPill)}</span>
    <a class="rss-pill" href="../feed.xml" title="Subscribe to RSS 2.0 feed">${T.icon('rss', 'icon icon-sm')} RSS Feed</a>
    <noscript><span class="news-noscript">Enable JavaScript to filter by month. All updates are listed below.</span></noscript>
  </div>` : ''}
  <div class="news-archive-list" id="news-archive-list">${newsArchiveCards.join('\n') || '<p>No updates have been logged yet.</p>'}</div>
  <p class="news-empty" id="news-empty" hidden>No news cards for this month.</p>
</div>
${T.footer({ prefix: '../' })}
</div>
${T.paletteAndLightbox({ prefix: '../' })}
<script defer src="../assets/js/site.js"></script>
</body></html>`;
await write('history/index.html', fileifyLinks(historyHtml));

// search page
const searchHtml = `${T.head({ title: 'Search', description: 'Search all Unreal Engine 5.9 guides, headings, and API symbols.', prefix: '../', page: 'search', canonical: 'dist/search/' })}
${T.topbar({ prefix: '../', active: '', page: 'search' })}
<div class="page-shell" style="padding-top:0">
<main id="main" class="main">
<section class="page-hero"><div class="page-hero-inner">
  <div class="eyebrow">${T.icon('search', 'icon icon-sm')} Search</div>
  <h1>Search the whole manual.</h1>
  <p>Guides, section headings, and top C++ symbols. Press <kbd>Ctrl K</kbd> anywhere to search without leaving a page.</p>
</div></section>
<div class="page-wrap" style="max-width:980px">
  <form class="search-page-form" id="search-page-form" role="search"><input id="search-page-input" type="search" placeholder="Try “Enhanced Input”, “UCLASS”, “Lumen”, “save game”…" aria-label="Search all guides" autocomplete="off"><button class="btn btn-primary" type="submit">${T.icon('search', 'icon')} Search</button></form>
  <div class="pill-row" id="search-suggestions"><span class="label" style="font-size:11px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:var(--faint);align-self:center">Try</span><button class="api-chip" type="button" data-search-suggest="Enhanced Input">Enhanced Input</button><button class="api-chip" type="button" data-search-suggest="UCLASS">UCLASS</button><button class="api-chip" type="button" data-search-suggest="Lumen">Lumen</button><button class="api-chip" type="button" data-search-suggest="save game">save game</button><button class="api-chip" type="button" data-search-suggest="Gaussian Splats">Gaussian Splats</button></div>
  <p id="search-page-summary" style="font-size:13px;color:var(--muted);margin:6px 0 14px"></p>
  <div class="search-results" id="search-page-results"></div>
</div>
${T.footer({ prefix: '../' })}
</div>
${T.paletteAndLightbox({ prefix: '../' })}
<script defer src="../assets/js/site.js"></script>
</body></html>`;
await write('search/index.html', fileifyLinks(searchHtml));

// 404
const notFoundHtml = `${T.head({ title: 'Page not found', description: 'The requested page could not be found.', prefix: './', page: '404', canonical: '404.html', noindex: true })}
${T.topbar({ prefix: './', active: '', page: '404' })}
<div class="page-shell" style="padding-top:0">
<main id="main" class="main">
<div class="notfound"><div class="nf-code">404</div><h1>That page slipped out of the level.</h1><p>The guide you requested does not exist or has moved. Search the manual or head back to the start.</p>
<div class="hero-actions" style="justify-content:center"><a class="btn btn-primary" href="./docs/start/overview/">Start here</a><button class="btn btn-outline" type="button" data-search-open>${T.icon('search', 'icon')} Search docs</button></div></div>
</main>
${T.footer({ prefix: './' })}
</div>
${T.paletteAndLightbox({ prefix: './' })}
<script defer src="./assets/js/site.js"></script>
</body></html>`;
await write('404.html', fileifyLinks(notFoundHtml));

// search index JS
const searchPages = pages.map(p => ({
  t: p.title, p: p.slug, s: p.section, st: SECTION_BY_ID[p.section].title, a: SECTION_BY_ID[p.section].accent, i: SECTION_BY_ID[p.section].icon,
  d: p.description, tags: p.tags, level: p.level, h: p.toc.map(x => ({ l: x.level === 'h2' ? 2 : 3, i: x.id, t: x.text })), x: p.text.slice(0, 12000),
}));
searchPages.push({
  t: 'News & Update Archive', p: 'history', u: 'history/index.html', s: 'history', st: 'Site', a: 'fuchsia', i: 'history',
  d: 'News cards and monthly archive of every update to the Unreal 5.9 Docs site, with links to changed guides and sources.', tags: ['news', 'history', 'archive', 'changelog', 'updates', 'update log'], level: '',
  h: historyEntries.map(e => ({ l: 2, i: `update-${e.date}`, t: `${e.date} · ${e.title || 'Update'}` })),
  x: historyEntries.map(e => [e.date, e.title, e.summary, ...(e.changes || []).map(c => typeof c === 'string' ? c : ((c && (c.label || c.text)) || '')), ...(e.links || []).map(l => (l && l.label) || '')].filter(Boolean).join(' ')).join(' ').slice(0, 12000),
});
searchPages.push({
  t: 'UE 5.9 Class & Module Reference', p: 'api/classes', u: 'api/classes/index.html', s: 'reference', st: 'Class Reference', a: 'cyan', i: 'braces',
  d: `Unity/Godot-style plain-English guides for ${CLASSES.length} core Unreal Engine 5.9 classes and ${MODULES.length} major modules with game-style C++ snippets.`,
  tags: ['classes', 'api', 'modules', 'c++', 'reference', 'snippets'], level: 'Beginner',
  h: CLASSES.map(c => ({ l: 2, i: c.name, t: `${c.name} (${c.module})` })),
  x: CLASSES.map(c => `${c.name} ${c.module} ${c.oneLiner}`).join(' ').slice(0, 12000),
});
for (const cls of CLASSES) {
  searchPages.push({
    t: `${cls.name} — Class Reference`, p: `api/classes/${cls.name}`, u: `api/classes/${cls.name}/index.html`, s: 'reference', st: `Class · ${cls.module}`, a: cls.accent, i: 'braces',
    d: cls.oneLiner,
    tags: [cls.name, cls.module, cls.category, 'class', 'c++', 'api'],
    level: 'Reference',
    h: cls.functions.map(fn => ({ l: 2, i: 'fn-' + fn.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''), t: fn.name })),
    x: [cls.name, cls.module, cls.include, cls.oneLiner, cls.overview, cls.whenToUse, ...cls.functions.map(f => `${f.name} ${f.summary} ${f.blueprint || ''}`)].join(' ').slice(0, 12000),
  });
}
const searchIndex = JSON.stringify({ pages: searchPages, api: apiData.top });
await write('assets/js/search-index.js', `window.__SEARCH_INDEX__=${searchIndex};\n`);

// favicon svg
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset=".5" stop-color="#6d5cff"/><stop offset="1" stop-color="#f055a5"/></linearGradient></defs><rect width="64" height="64" rx="17" fill="url(#g)"/><path d="M17 15v19c0 9 6.5 16 15 16s15-7 15-16V15" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="48" cy="15" r="4" fill="#fff"/></svg>`;
await write('assets/favicon.svg', favicon);


// ---------- Raw Markdown, llms.txt, llms-full.txt ----------
const SITE_URL = SITE.siteUrl || 'https://toddriggins.github.io/unreal-5-9-docs';
function cleanRawMarkdown(page) {
  let body = page.body.trim();
  // Convert doc:sec/slug links to canonical URLs
  body = body.replace(/\]\(doc:([a-z0-9-]+\/[a-z0-9-]+)(#[^)]+)?\)/g, (_, s, hash = '') => `](${SITE_URL}/dist/docs/${s}/${hash})`);
  body = body.replace(/\]\((?:\.\.\/)+api\/classes\/([A-Za-z0-9_]+)\/(?:index\.html)?(#[^)]+)?\)/g, (_, c, hash = '') => `](${SITE_URL}/dist/api/classes/${c}/${hash})`);
  const header = `# ${page.title}\n\n${page.description ? `> ${page.description}\n\n` : ''}Canonical URL: ${SITE_URL}/dist/docs/${page.slug}/\nSection: ${SECTION_BY_ID[page.section]?.title || page.section}\nUpdated: ${page.updated}\n\n`;
  return header + body + '\n';
}

const llmsIndexLines = [
  '# Unreal 5.9 Docs',
  '',
  '> Standalone Unreal Engine 5.9 community documentation covering the Editor, Blueprints, C++, Gameplay Systems, Rendering & VFX, Animation, Audio & UI, World Building, Build & Ship, Release Notes, and Reference guides. Excludes UEFN, Fortnite Creative, and UE6/Verse.',
  '',
  `- Full single-file dump: [${SITE_URL}/llms-full.txt](${SITE_URL}/llms-full.txt)`,
  `- News & Updates RSS feed: [${SITE_URL}/feed.xml](${SITE_URL}/feed.xml)`,
  `- Live documentation: [${SITE_URL}/](${SITE_URL}/)`,
  '',
];

const llmsFullChunks = [
  '# Unreal 5.9 Docs — Complete Documentation',
  '',
  `> Generated ${TODAY} from ${pages.length} verified Unreal Engine 5.9 guides. Canonical site: ${SITE_URL}/`,
  '',
];

for (const sec of SECTIONS) {
  const secPages = pagesBySection[sec.id] || [];
  if (!secPages.length) continue;
  llmsIndexLines.push(`## ${sec.title}`, '');
  llmsFullChunks.push(`---\n\n# Section: ${sec.title}\n`);
  for (const page of secPages) {
    const rawMd = cleanRawMarkdown(page);
    await write(path.join('raw', page.section, `${page.fileSlug}.md`), rawMd);
    llmsIndexLines.push(`- [${page.title}](${SITE_URL}/dist/raw/${page.section}/${page.fileSlug}.md): ${page.description}`);
    llmsFullChunks.push(rawMd, '');
  }
  llmsIndexLines.push('');
}

llmsIndexLines.push('## Class & Module Reference', '');
llmsIndexLines.push(`- [Class & Module Reference Index](${SITE_URL}/dist/api/classes/): ${CLASSES.length} core UE 5.9 classes with plain-English overviews and game-style C++ snippets`);
for (const cls of CLASSES) {
  llmsIndexLines.push(`- [${cls.name}](${SITE_URL}/dist/raw/classes/${cls.name}.md): ${cls.oneLiner}`);
}
llmsIndexLines.push('');
const llmsTxt = llmsIndexLines.join('\n');
const llmsFullTxt = llmsFullChunks.join('\n');
await write('llms.txt', llmsTxt);
await write('llms-full.txt', llmsFullTxt);
await fs.writeFile('llms.txt', llmsTxt);
await fs.writeFile('llms-full.txt', llmsFullTxt);

// ---------- RSS 2.0 feed.xml from content/history.json ----------
const escXml = (s = '') => String(s)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&apos;');

const toRfc822 = (dateStr) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr));
  if (!m) return new Date().toUTCString();
  const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0));
  return dt.toUTCString();
};

const rssItems = newsItems.map(({ e, anchor, changes }) => {
  const link = `${SITE_URL}/dist/history/#${anchor}`;
  const bullets = changes
    .map(c => {
      const text = newsChangeText(c);
      const link = newsChangeLink(c);
      return link
        ? `- ${link.title}${text && text !== link.title ? `: ${text}` : ''}`
        : (text ? `- ${text}` : '');
    })
    .filter(Boolean)
    .join('\n');
  const desc = [e.summary || '', bullets].filter(Boolean).join('\n\n');
  return `    <item>
      <title>${escXml(e.title || 'Unreal 5.9 Docs Update')}</title>
      <link>${escXml(link)}</link>
      <guid isPermaLink="true">${escXml(link)}</guid>
      <pubDate>${escXml(toRfc822(e.date))}</pubDate>
      <description>${escXml(desc)}</description>
    </item>`;
}).join('\n');

const lastBuildDate = historyEntries[0]?.date ? toRfc822(historyEntries[0].date) : new Date().toUTCString();
const feedXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Unreal Engine 5.9 Docs — News &amp; Updates</title>
    <link>${escXml(SITE_URL + '/')}</link>
    <description>Daily verified Unreal Engine 5.9 documentation updates, new guides, and engine release notes.</description>
    <language>en-us</language>
    <lastBuildDate>${escXml(lastBuildDate)}</lastBuildDate>
    <atom:link href="${escXml(SITE_URL + '/feed.xml')}" rel="self" type="application/rss+xml" />
${rssItems}
  </channel>
</rss>
`;
await write('feed.xml', feedXml);
await fs.writeFile('feed.xml', feedXml);


// ---------- SEO: sitemap.xml + robots.txt; PWA: manifest.webmanifest + sw.js ----------
const latestUpdated = [SITE.updated, ...pages.map(p => p.updated), ...historyEntries.map(e => e.date)].filter(d => /^\d{4}-\d{2}-\d{2}$/.test(String(d))).sort().pop() || SITE.updated;
const sitemapEntries = [
  { loc: `${SITE_URL}/`, lastmod: latestUpdated },
  { loc: `${SITE_URL}/dist/history/`, lastmod: historyEntries[0]?.date || latestUpdated },
  { loc: `${SITE_URL}/dist/api/`, lastmod: latestUpdated },
  { loc: `${SITE_URL}/dist/api/classes/`, lastmod: latestUpdated },
  ...CLASSES.map(c => ({ loc: `${SITE_URL}/dist/api/classes/${c.name}/`, lastmod: latestUpdated })),
  { loc: `${SITE_URL}/dist/search/`, lastmod: latestUpdated },
  { loc: `${SITE_URL}/dist/learn/`, lastmod: latestUpdated },
  ...SECTIONS.flatMap(sec => (pagesBySection[sec.id] || []).map(p => ({ loc: `${SITE_URL}/dist/docs/${p.slug}/`, lastmod: /^\d{4}-\d{2}-\d{2}$/.test(String(p.updated)) ? p.updated : latestUpdated }))),
];
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries.map(e => `  <url>\n    <loc>${escXml(e.loc)}</loc>\n    <lastmod>${escXml(e.lastmod)}</lastmod>\n  </url>`).join('\n')}
</urlset>
`;
await fs.writeFile('sitemap.xml', sitemapXml);
const robotsTxt = `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
await fs.writeFile('robots.txt', robotsTxt);

const basePath = SITE.basePath || '/unreal-5-9-docs/';
const manifest = {
  name: 'Unreal Engine 5.9 Docs',
  short_name: 'UE 5.9 Docs',
  description: SITE.description,
  start_url: basePath,
  scope: basePath,
  display: 'standalone',
  theme_color: '#060916',
  background_color: '#060916',
  lang: 'en',
  icons: [
    { src: `${basePath}dist/assets/img/icon-192.png`, sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
    { src: `${basePath}dist/assets/img/icon-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
  ],
};
await fs.writeFile('manifest.webmanifest', JSON.stringify(manifest, null, 2) + '\n');

// Service worker version = hash of the built shell assets, so each deploy gets a fresh cache name.
const swHash = crypto.createHash('sha256')
  .update(await fs.readFile(path.join(DIST, 'assets/css/site.css')))
  .update(await fs.readFile(path.join(DIST, 'assets/js/site.js')))
  .update(await fs.readFile(path.join(DIST, 'index.html')))
  .update(sitemapXml)
  .digest('hex').slice(0, 10);
const swJs = `// Unreal Engine 5.9 Docs service worker (generated by scripts/build.mjs).
// Strategy: network-first with cache fallback, so online visitors always get fresh pages,
// styles, and scripts, while offline visitors get the last cached copy.
const CACHE_NAME = 'ue59-docs-${swHash}';
const CACHE_PREFIX = 'ue59-docs-';
const PRECACHE = [
  '${basePath}',
  '${basePath}dist/assets/img/icon-192.png',
  '${basePath}dist/assets/img/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(PRECACHE.map((u) => cache.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith('${basePath}')) return;
  if (url.pathname.endsWith('/sw.js')) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const fresh = await fetch(req);
      if (fresh && fresh.ok && fresh.type === 'basic') {
        event.waitUntil(cache.put(req, fresh.clone()).catch(() => {}));
      }
      return fresh;
    } catch (err) {
      const cached = await cache.match(req);
      if (cached) return cached;
      // Ignore ?v= cache-busting query when falling back (e.g. a page cached with an older asset hash).
      const loose = await cache.match(req, { ignoreSearch: true });
      if (loose) return loose;
      if (req.mode === 'navigate') {
        const home = (await cache.match('${basePath}')) || (await cache.match('${basePath}index.html'));
        if (home) return home;
      }
      return new Response('Offline and this page is not cached yet.', { status: 503, statusText: 'Offline', headers: { 'content-type': 'text/plain; charset=utf-8' } });
    }
  })());
});
`;
await fs.writeFile('sw.js', swJs);
console.log(`SEO & PWA outputs: sitemap.xml (${sitemapEntries.length} URLs), robots.txt, manifest.webmanifest, sw.js (cache ue59-docs-${swHash})`);

// Root launcher page: a copy of the home page whose relative URLs point into dist/,
// so double-clicking index.html in the project root opens the full site from disk.
let rootIndex = await fs.readFile(path.join(DIST, 'index.html'), 'utf8');
rootIndex = rootIndex.replace(/\b(href|src)="([^"]+)"/g, (m, attr, val) => {
  if (/^(?:[a-z][a-z0-9+.-]*:|\/|#)/i.test(val)) return m;
  const clean = val.replace(/^\.\//, '');
  if (clean.startsWith('dist/')) return m;
  return `${attr}="dist/${clean}"`;
});
rootIndex = rootIndex.replace('data-root="./"', 'data-root="dist/"');
await fs.writeFile('index.html', rootIndex);

// Root 404 page: GitHub Pages serves /404.html for any missing URL, so rewrite its relative
// URLs into dist/ (like the root index.html) and add a <base> pointing at the site root, so
// links and assets still resolve when the missing URL is nested (e.g. /docs/old-page/).
const toDistUrls = (html) => html.replace(/\b(href|src)="([^"]+)"/g, (m, attr, val) => {
  if (/^(?:[a-z][a-z0-9+.-]*:|\/|#)/i.test(val)) return m;
  const clean = val.replace(/^\.\//, '');
  if (clean.startsWith('dist/')) return m;
  return `${attr}="dist/${clean}"`;
});
let root404 = await fs.readFile(path.join(DIST, '404.html'), 'utf8');
root404 = toDistUrls(root404).replace('data-root="./"', 'data-root="dist/"');
root404 = root404.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<base href="${SITE.basePath || '/unreal-5-9-docs/'}">`);
await fs.writeFile('404.html', root404);


// Content-hash cache busting so browsers that cached the previous site.css/site.js
// (GitHub Pages sends max-age=600) fetch the new widget styles instead of rendering
// native light button chrome with inherited light text.
const shortHash = async (file) => crypto.createHash('sha256').update(await fs.readFile(file)).digest('hex').slice(0, 8);
const cssV = await shortHash(path.join(DIST, 'assets/css/site.css'));
const jsV = await shortHash(path.join(DIST, 'assets/js/site.js'));
const searchV = await shortHash(path.join(DIST, 'assets/js/search-index.js'));
const apiJsV = fss.existsSync(path.join(DIST, 'assets/js/api.js')) ? await shortHash(path.join(DIST, 'assets/js/api.js')) : '';
const apiDataV = fss.existsSync(path.join(DIST, 'assets/data/api-index.js')) ? await shortHash(path.join(DIST, 'assets/data/api-index.js')) : '';

function bustAssetUrls(html) {
  html = html.replace(/(href|src)="([^"]*assets\/css\/site\.css)(?:\?[^"]*)?"/g, `$1="$2?v=${cssV}"`);
  html = html.replace(/(href|src)="([^"]*assets\/js\/site\.js)(?:\?[^"]*)?"/g, `$1="$2?v=${jsV}"`);
  if (apiJsV) html = html.replace(/(href|src)="([^"]*assets\/js\/api\.js)(?:\?[^"]*)?"/g, `$1="$2?v=${apiJsV}"`);
  if (apiDataV) html = html.replace(/(href|src)="([^"]*assets\/data\/api-index\.js)(?:\?[^"]*)?"/g, `$1="$2?v=${apiDataV}"`);
  if (!html.includes('data-search-v=')) html = html.replace(/<body\b/, `<body data-search-v="${searchV}"`);
  else html = html.replace(/data-search-v="[^"]*"/, `data-search-v="${searchV}"`);
  return html;
}

async function bustTree(dir) {
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) await bustTree(p);
    else if (e.name.endsWith('.html')) {
      const html = await fs.readFile(p, 'utf8');
      await fs.writeFile(p, bustAssetUrls(html));
    }
  }
}
await bustTree(DIST);
for (const rootHtml of ['index.html', '404.html']) {
  if (!fss.existsSync(rootHtml)) continue;
  await fs.writeFile(rootHtml, bustAssetUrls(await fs.readFile(rootHtml, 'utf8')));
}
console.log(`Cache-busting assets: site.css?v=${cssV}, site.js?v=${jsV}, search-index.js?v=${searchV}`);

// report
const totalWords = pages.reduce((n, p) => n + p.wordCount, 0);
console.log(`Built ${pages.length} docs pages, ${SECTIONS.length} sections, ${totalWords.toLocaleString()} words.`);
for (const sec of SECTIONS) console.log(`  ${sec.id.padEnd(11)} ${String(pagesBySection[sec.id].length).padStart(2)} pages`);
console.log(`Blueprint diagrams: ${BLUEPRINT_SVGS.size} SVGs in dist/assets/blueprints/`);
console.log(`API index: ${apiData.count} symbols, ${apiData.curated.length} curated; palette top ${apiData.top.length}`);
console.log(`Search index size: ${(fss.statSync(path.join(DIST, 'assets/js/search-index.js')).size / 1024).toFixed(0)} KB; API data: ${(fss.statSync(path.join(DIST, 'assets/data/api-index.js')).size / 1024).toFixed(0)} KB`);
console.log('Root 404: 404.html → styled not-found page using dist/ assets');
console.log(`AI & RSS outputs: llms.txt (${(llmsTxt.length/1024).toFixed(1)} KB), llms-full.txt (${(llmsFullTxt.length/1024).toFixed(0)} KB), ${pages.length} raw .md files, feed.xml (${newsItems.length} items)`);
console.log('Root launcher: index.html → loads the full site from dist/ (works when opened directly from disk)');

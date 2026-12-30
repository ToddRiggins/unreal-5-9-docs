import fs from 'node:fs/promises';
import fss from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import * as cheerio from 'cheerio';

const EXPECTED = {
  start: ['overview','install-setup','editor-tour','first-project','end-to-end-mini-game','learning-paths'],
  tutorials: ['build-tetris-cpp-umg'],
  release: ['whats-new-5-9','release-notes','migration-5-8-to-5-9','upgrade-5-8-to-5-9'],
  editor: ['content-browser-assets','actors-levels-outliner','play-in-editor','python-scripting','unreal-assistant-mcp','unreal-canvas','lore-version-control','asset-import-modeling'],
  blueprints: ['overview','language-fundamentals','advanced-patterns','hands-on-hud','hands-on-interaction'],
  cpp: ['getting-started','reflection-and-macros','architecture-and-lifecycle','strings-containers-memory','delegates-interfaces','cookbook','build-debugging','performance-style','cpp-and-blueprints-together','plugins-modules-architecture','async-loading-multithreading','garbage-collection-crash-prevention'],
  gameplay: ['framework','enhanced-input','ability-system','save-load','networking','epic-online-services','physics-collision','ai-navigation','state-tree-mass','data-assets-tables','cameras-cine-camera','blueprint-cpp-cookbook','chaos-vehicles-destruction','mover'],
  rendering: ['overview','lumen','nanite','materials','lighting-postprocess','niagara','gaussian-splats','web-rendering','chaos-cloth-groom','procedural-mesh-geometry-script'],
  animation: ['overview','animation-blueprints','sequencer','control-rig-metahuman','skeletal-mesh'],
  'audio-ui': ['audio','metasounds','umg-slate','viewmodel-commonui','umg-gui-mastery'],
  world: ['world-partition','landscape-foliage','pcg','instancing-large-worlds','virtual-production'],
  build: ['packaging','web-export','automation-testing','profiling-insights','debugging-troubleshooting','mobile-xr','localization','troubleshooting-matrix','how-cpp-and-blueprints-compile','cpp-error-decoder','linux-development'],
  reference: ['api-guide','understanding-engine-symbols','shortcuts','console-commands-cvars','cvar-console-finder','specifier-finder','glossary','sources-and-gaps','blueprint-node-reference','when-to-use-what'],
};
const errors = [], warnings = [];
const mediaExists = (rel) => { if (fss.existsSync(`public/${rel}`)) return true; const ext = path.extname(rel); return ['.png', '.jpg', '.jpeg'].includes(ext.toLowerCase()) && fss.existsSync(`public/${rel.slice(0, -ext.length)}.webp`); };
const allSlugs = new Set(); for (const [s, arr] of Object.entries(EXPECTED)) for (const f of arr) allSlugs.add(`${s}/${f}`);
const CONTENT = 'content/docs';
const files = [];
async function walk(d) { for (const e of await fs.readdir(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) await walk(p); else if (e.name.endsWith('.md')) files.push(p); } }
await walk(CONTENT);
let totalWords = 0; const pageStats = [];
const mediaRefs = new Map();
for (const file of files.sort()) {
  const rel = path.relative(CONTENT, file).replaceAll('\\', '/');
  const slug = rel.replace(/\.md$/, '');
  if (!allSlugs.has(slug)) errors.push(`Unexpected page: ${slug}`);
  const raw = await fs.readFile(file, 'utf8');
  let fm, body;
  try { const p = matter(raw); fm = p.data; body = p.content; } catch (e) { errors.push(`${slug}: bad frontmatter (${e.message})`); continue; }
  const [sec, fileSlug] = slug.split('/');
  if (fm.section !== sec) errors.push(`${slug}: frontmatter section "${fm.section}" != folder "${sec}"`);
  if (!fm.title) errors.push(`${slug}: missing title`);
  if (!fm.description) errors.push(`${slug}: missing description`); else if (fm.description.length > 220) warnings.push(`${slug}: description is ${fm.description.length} chars`);
  if (!Number.isFinite(fm.order)) errors.push(`${slug}: missing numeric order`);
  if (!Array.isArray(fm.tags) || !fm.tags.length) warnings.push(`${slug}: no tags`);
  if (!fm.official || !fm.official.length) warnings.push(`${slug}: no official sources listed`);
  else for (const o of fm.official) { if (!o.url || !/^https:\/\//.test(o.url)) errors.push(`${slug}: bad official url ${JSON.stringify(o)}`); }
  // link & media checks
  for (const m of body.matchAll(/\]\(doc:([a-z0-9-]+\/[a-z0-9-]+)(?:#[^)]+)?\)/g)) { if (!allSlugs.has(m[1])) errors.push(`${slug}: doc link to missing page ${m[1]}`); }
  for (const m of body.matchAll(/\]\((media\/[^)\s]+)(?:\s+"[^"]*")?\)/g)) { if (!mediaExists(m[1])) errors.push(`${slug}: missing media ${m[1]}`); if (!mediaRefs.has(m[1])) mediaRefs.set(m[1], []); mediaRefs.get(m[1]).push(slug); }
  for (const m of body.matchAll(/<img[^>]+src="(media\/[^"]+)"/g)) { if (!mediaExists(m[1])) errors.push(`${slug}: missing media ${m[1]}`); }
  // fences and container balance (line-based)
  const lines = body.split(/\r?\n/); let inFence = false, fenceMark = '', fenceStart = 0; let containerDepth = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]; const t = line.trim();
    const fm2 = line.match(/^\s*(```+|~~~+)/);
    if (fm2) {
      if (!inFence) { inFence = true; fenceMark = fm2[1][0].repeat(3); fenceStart = i + 1; }
      else if (line.trim().startsWith(fenceMark) && /^(`{3,}|~{3,})\s*$/.test(t)) { inFence = false; }
      continue;
    }
    if (inFence) continue;
    if (/^:::(tabs|tab|note|tip|important|warning|danger|experimental|missing|five-nine|steps|info|caution)\b/.test(line)) containerDepth++;
    else if (t === ':::') containerDepth--;
    else if (/^:::[a-zA-Z]/.test(t)) errors.push(`${slug}:${i + 1}: unknown container ${line.slice(0, 40)}`);
    if (containerDepth < 0) { errors.push(`${slug}:${i + 1}: extra ::: closer`); containerDepth = 0; }
  }
  if (inFence) errors.push(`${slug}: unclosed code fence starting line ${fenceStart}`);
  if (containerDepth !== 0) errors.push(`${slug}: unbalanced ::: containers (depth ${containerDepth} at EOF)`);
  const words = body.replace(/```[\s\S]*?```/g, ' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  totalWords += words; pageStats.push({ slug, words, title: fm.title, order: fm.order });
  if (words < 650) warnings.push(`${slug}: only ${words} words`);
}
for (const slug of allSlugs) if (!files.some(f => f.replaceAll('\\','/').endsWith(slug + '.md'))) errors.push(`Missing page: ${slug}`);

// built site local link check
if (fss.existsSync('dist/index.html')) {
  const htmlFiles = [];
  async function walkHtml(d) { for (const e of await fs.readdir(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) await walkHtml(p); else if (e.name.endsWith('.html')) htmlFiles.push(p); } }
  await walkHtml('dist');
  let linksChecked = 0;
  for (const hf of htmlFiles) {
    const $ = cheerio.load(await fs.readFile(hf, 'utf8'));
    const dir = path.dirname(hf);
    for (const el of $('a[href], link[href], script[src], img[src], source[src]').toArray()) {
      const attr = el.tagName === 'a' || el.tagName === 'link' ? 'href' : 'src';
      const v = $(el).attr(attr); if (!v) continue;
      if (/^(https?:|mailto:|data:|javascript:)/.test(v)) continue;
      if (v.startsWith('#')) continue;
      const clean = v.split('#')[0].split('?')[0]; if (!clean) continue;
      let target = clean.startsWith('/unreal-5-9-docs/') ? path.resolve('.' + clean.slice('/unreal-5-9-docs'.length)) : (clean.startsWith('/') ? path.join('dist', clean) : path.resolve(dir, clean));
      linksChecked++;
      const isFile = fss.existsSync(target) && fss.statSync(target).isFile();
      if (!isFile) errors.push(`Broken or non-file:// local ${attr} in ${path.relative('dist', hf)}: ${v}${fss.existsSync(target) && fss.statSync(target).isDirectory() ? ' (points to a directory, not index.html)' : ''}`);
    }
    const html = await fs.readFile(hf, 'utf8');
    if (html.includes('UEBLOCKTOKEN')) errors.push(`Unresolved block token in ${path.relative('dist', hf)}`);
  }

  // AI llms.txt, llms-full.txt, raw markdown, and RSS feed.xml checks
  for (const f of ['llms.txt', 'llms-full.txt', 'feed.xml', 'dist/llms.txt', 'dist/llms-full.txt', 'dist/feed.xml']) {
    if (!fss.existsSync(f) || fss.statSync(f).size < 100) errors.push(`Missing or empty generated artifact: ${f}`);
  }
  if (fss.existsSync('feed.xml')) {
    const xml = await fs.readFile('feed.xml', 'utf8');
    if (!xml.includes('<rss version="2.0"') || !xml.includes('</rss>')) errors.push('feed.xml: missing valid <rss version="2.0"> wrapper');
    const itemCount = (xml.match(/<item>/g) || []).length;
    if (itemCount === 0) errors.push('feed.xml: contains 0 <item> entries');
  }
  let rawMdChecked = 0;
  for (const slug of allSlugs) {
    const rawPath = path.join('dist/raw', slug + '.md');
    if (!fss.existsSync(rawPath) || fss.statSync(rawPath).size < 50) errors.push(`Missing or empty raw markdown: ${rawPath}`);
    else rawMdChecked++;
  }
  console.log(`Checked llms.txt, llms-full.txt, feed.xml, and ${rawMdChecked} raw markdown files.`);

  // Root launcher check: index.html at project root must work when opened directly from disk.
  if (!fss.existsSync('index.html')) errors.push('Missing root index.html launcher');
  else {
    const rootHtml = await fs.readFile('index.html', 'utf8');
    if (!rootHtml.includes('data-root="dist/"')) errors.push('Root index.html is missing data-root="dist/"');
    const $ = cheerio.load(rootHtml);
    let rootLinks = 0;
    for (const el of $('a[href], link[href], script[src], img[src]').toArray()) {
      const attr = el.tagName === 'a' || el.tagName === 'link' ? 'href' : 'src';
      const v = $(el).attr(attr); if (!v || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(v)) continue;
      rootLinks++;
      const clean = v.split('#')[0].split('?')[0];
      const target = clean.startsWith('/unreal-5-9-docs/') ? path.resolve('.' + clean.slice('/unreal-5-9-docs'.length)) : path.resolve('.', clean);
      if (!fss.existsSync(target) || !fss.statSync(target).isFile()) errors.push(`Root index.html has broken/non-file link: ${v}`);
    }
    console.log(`Root index.html: present, ${rootLinks} local file links verified`);
  }
  const searchJs = fss.readFileSync('dist/assets/js/search-index.js', 'utf8');
  const m = searchJs.match(/window\.__SEARCH_INDEX__=(\{.*\});/s);
  if (m) { const idx = JSON.parse(m[1]); if (idx.pages.filter(p => !p.u).length !== files.length) warnings.push(`Search index pages ${idx.pages.length} != md files ${files.length}`); }
  console.log(`Built site: ${htmlFiles.length} HTML files, ${linksChecked} local links/assets checked`);
}


  // SEO, social cards, PWA, report modal, and new interactive guides
  {
    const pngSize = async (f) => { const b = await fs.readFile(f); if (b.readUInt32BE(0) !== 0x89504e47 && b.toString('latin1', 1, 4) !== 'PNG') return null; return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
    for (const f of ['sitemap.xml', 'robots.txt', 'manifest.webmanifest', 'sw.js', 'dist/assets/img/og-card.png', 'dist/assets/img/icon-192.png', 'dist/assets/img/icon-512.png', '.github/ISSUE_TEMPLATE/report-outdated.yml', '.github/ISSUE_TEMPLATE/suggest-edit.yml']) {
      if (!fss.existsSync(f) || fss.statSync(f).size < 50) errors.push(`Missing or empty generated artifact: ${f}`);
    }
    if (fss.existsSync('sitemap.xml')) {
      const xml = await fs.readFile('sitemap.xml', 'utf8');
      if (!xml.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">') || !xml.includes('</urlset>')) errors.push('sitemap.xml: missing urlset wrapper');
      const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
      const mods = [...xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(m => m[1]);
      const { CLASSES: _smClasses } = await import('../content/classes/index.mjs');
      if (locs.length !== allSlugs.size + 6 + _smClasses.length) errors.push(`sitemap.xml: ${locs.length} URLs, expected ${allSlugs.size + 6 + _smClasses.length}`);
      if (mods.length !== locs.length || mods.some(d => !/^\d{4}-\d{2}-\d{2}$/.test(d))) errors.push('sitemap.xml: missing or invalid <lastmod> entries');
      for (const slug of allSlugs) if (!locs.includes(`https://toddriggins.github.io/unreal-5-9-docs/dist/docs/${slug}/`)) errors.push(`sitemap.xml: missing guide ${slug}`);
      for (const u of ['https://toddriggins.github.io/unreal-5-9-docs/', 'https://toddriggins.github.io/unreal-5-9-docs/dist/history/', 'https://toddriggins.github.io/unreal-5-9-docs/dist/api/', 'https://toddriggins.github.io/unreal-5-9-docs/dist/search/', 'https://toddriggins.github.io/unreal-5-9-docs/dist/learn/']) if (!locs.includes(u)) errors.push(`sitemap.xml: missing ${u}`);
    }
    if (fss.existsSync('robots.txt') && !(await fs.readFile('robots.txt', 'utf8')).includes('Sitemap: https://toddriggins.github.io/unreal-5-9-docs/sitemap.xml')) errors.push('robots.txt: missing Sitemap line');
    if (fss.existsSync('manifest.webmanifest')) {
      try {
        const m = JSON.parse(await fs.readFile('manifest.webmanifest', 'utf8'));
        for (const [k, v] of Object.entries({ name: 'Unreal Engine 5.9 Docs', short_name: 'UE 5.9 Docs', start_url: '/unreal-5-9-docs/', scope: '/unreal-5-9-docs/', display: 'standalone' })) if (m[k] !== v) errors.push(`manifest.webmanifest: ${k} is ${JSON.stringify(m[k])}`);
        if (!m.theme_color || !m.background_color) errors.push('manifest.webmanifest: missing theme_color/background_color');
        if (!Array.isArray(m.icons) || m.icons.length < 2) errors.push('manifest.webmanifest: missing icons');
        else for (const ic of m.icons) { const f = ic.src.replace('/unreal-5-9-docs/', ''); if (!fss.existsSync(f)) errors.push(`manifest.webmanifest: icon not found ${ic.src}`); }
      } catch (e) { errors.push(`manifest.webmanifest: invalid JSON (${e.message})`); }
    }
    if (fss.existsSync('sw.js')) {
      const sw = await fs.readFile('sw.js', 'utf8');
      if (!/const CACHE_NAME = 'ue59-docs-[0-9a-f]{6,}'/.test(sw)) errors.push('sw.js: missing versioned CACHE_NAME');
      if (!sw.includes('await fetch(req)') || !sw.includes('cache.match(req')) errors.push('sw.js: not network-first with cache fallback');
    }
    for (const [f, wh] of [['dist/assets/img/og-card.png', [1200, 630]], ['dist/assets/img/icon-192.png', [192, 192]], ['dist/assets/img/icon-512.png', [512, 512]]]) {
      if (!fss.existsSync(f)) continue;
      const size = await pngSize(f);
      if (!size || size[0] !== wh[0] || size[1] !== wh[1]) errors.push(`${f}: expected ${wh.join('x')} PNG, got ${size ? size.join('x') : 'not a PNG'}`);
    }
    // every HTML page: canonical, OG/Twitter tags, manifest, cache-busted assets
    const distHtml = [];
    async function walkDist(d) { for (const e of await fs.readdir(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) await walkDist(p); else if (e.name.endsWith('.html')) distHtml.push(p); } }
    await walkDist('dist');
    const allHtml = [...distHtml, 'index.html', '404.html'].filter(f => fss.existsSync(f));
    let seoOk = 0, reportOk = 0, docCount = 0;
    for (const hf of allHtml) {
      const html = await fs.readFile(hf, 'utf8');
      const need = ['<link rel="canonical"', 'property="og:type"', 'property="og:site_name"', 'property="og:title"', 'property="og:description"', 'property="og:url"', 'property="og:image"', 'name="twitter:card"', 'name="twitter:title"', 'name="twitter:description"', 'name="twitter:image"', 'rel="manifest"', 'name="theme-color"'];
      const missing = need.filter(n => !html.includes(n));
      if (missing.length) errors.push(`${hf}: missing SEO/PWA tags ${missing.join(', ')}`); else seoOk++;
      if (!/assets\/css\/site\.css\?v=[0-9a-f]{8}/.test(html) || !/assets\/js\/site\.js\?v=[0-9a-f]{8}/.test(html)) errors.push(`${hf}: missing ?v= cache-busting on site.css/site.js`);
      if (/^dist\/docs\/[^/]+\/[^/]+\/index\.html$/.test(hf.replaceAll('\\', '/'))) {
        docCount++;
        if (html.includes('data-report-open') && html.includes('id="report-overlay"') && html.includes('data-copy-md')) reportOk++;
        else errors.push(`${hf}: missing Report / Suggest button or modal`);
      }
    }
    const ts = 'dist/docs/build/troubleshooting-matrix/index.html';
    if (fss.existsSync(ts)) {
      const html = await fs.readFile(ts, 'utf8');
      const n = (html.match(/class="ts-card"/g) || []).length;
      if (n < 24) errors.push(`troubleshooting matrix has ${n} entries, expected 24+`);
      if (!html.includes('data-ts-search')) errors.push('troubleshooting matrix: missing search input');
      for (const c of ['All', 'Rendering &amp; Lumen', 'Nanite', 'Shaders &amp; PSO', 'Packaging &amp; Builds', 'Networking &amp; Replication', 'Physics &amp; Chaos', 'Blueprints &amp; C++', 'Editor &amp; Assets']) if (!html.includes(`data-ts-filter="${c}"`)) errors.push(`troubleshooting matrix: missing category pill ${c}`);
    }
    const llms = fss.existsSync('llms.txt') ? await fs.readFile('llms.txt', 'utf8') : '';
    for (const slug of ['build/troubleshooting-matrix', 'reference/when-to-use-what', 'reference/specifier-finder', 'build/cpp-error-decoder']) if (!llms.includes(`/dist/raw/${slug}.md`)) errors.push(`llms.txt: missing ${slug}`);
    const searchJs2 = fss.readFileSync('dist/assets/js/search-index.js', 'utf8');
    for (const slug of ['build/troubleshooting-matrix', 'reference/when-to-use-what', 'reference/specifier-finder', 'build/cpp-error-decoder']) if (!searchJs2.includes(`"p":"${slug}"`)) errors.push(`search index: missing ${slug}`);
    if (files.length !== 96) errors.push(`Expected 96 guides, found ${files.length}`);
    // Class & Module Reference validation
    const { CLASSES: refClasses } = await import('../content/classes/index.mjs');
    if (!fss.existsSync('dist/api/classes/index.html')) errors.push('Missing dist/api/classes/index.html');
    else {
      const idxHtml = await fs.readFile('dist/api/classes/index.html', 'utf8');
      if (!idxHtml.includes('data-cref-search') || !idxHtml.includes('data-cref-cat="all"')) errors.push('Class Reference index missing search/filter controls');
    }
    let classPagesOk = 0;
    for (const c of refClasses) {
      const cp = `dist/api/classes/${c.name}/index.html`;
      const rp = `dist/raw/classes/${c.name}.md`;
      if (!fss.existsSync(cp)) errors.push(`Missing class page: ${cp}`);
      else classPagesOk++;
      if (!fss.existsSync(rp) || fss.statSync(rp).size < 100) errors.push(`Missing raw class markdown: ${rp}`);
    }
    console.log(`Class Reference: ${classPagesOk}/${refClasses.length} class pages + index + raw markdown verified`);
    console.log(`SEO/PWA: ${seoOk}/${allHtml.length} pages have canonical, OG/X, manifest tags; Report / Suggest on ${reportOk}/${docCount} guides; sitemap, robots, manifest, sw.js, icons checked`);
  }

console.log(`Content: ${files.length}/${allSlugs.size} expected pages, ~${totalWords.toLocaleString()} body words, ${mediaRefs.size} distinct images referenced`);
for (const [sec, arr] of Object.entries(EXPECTED)) console.log(`  ${sec.padEnd(11)} ${arr.filter(f => files.some(x => x.replaceAll('\\','/').endsWith(`${sec}/${f}.md`))).length}/${arr.length}`);
if (warnings.length) { console.log(`\nWarnings (${warnings.length}):`); for (const w of warnings.slice(0, 60)) console.log('  - ' + w); }
if (errors.length) { console.log(`\nERRORS (${errors.length}):`); for (const e of errors.slice(0, 100)) console.log('  ✗ ' + e); process.exit(1); }
console.log('\nValidation passed.');

import fs from 'node:fs/promises';
import path from 'node:path';
import * as cheerio from 'cheerio';

const SLUGS = `
unreal-engine-5-9-release-notes
whats-new
unreal-engine-5-9-documentation
install-unreal-engine
create-your-first-project-in-unreal-engine
unreal-editor-interface
editor-viewports-in-unreal-engine
content-browser-in-unreal-engine
outliner-in-unreal-engine
levels-in-unreal-engine
placing-actors-in-unreal-engine
transforming-actors-in-unreal-engine
ineditor-testing-play-and-simulate-in-unreal-engine
unreal-engine-actor-lifecycle
unreal-engine-actors-reference
gameplay-framework-in-unreal-engine
programming-in-the-unreal-engine-architecture
programming-with-cplusplus-in-unreal-engine
coding-in-unreal-engine-blueprint-vs-cplusplus
overview-of-blueprints-visual-scripting-in-unreal-engine
types-of-blueprints-in-unreal-engine
basic-scripting-with-blueprints-in-unreal-engine
blueprint-workflows-in-unreal-engine
technical-guide-for-blueprints-visual-scripting-in-unreal-engine
class-creation-basics-in-unreal-engine
interfaces-in-unreal-engine
delegates-and-lambda-functions-in-unreal-engine
event-dispatchers-and-delegates-quick-start-guide-in-unreal-engine
gameplay-ability-system-for-unreal-engine
enhanced-input-in-unreal-engine
input-overview-in-unreal-engine
setting-up-input-on-an-actor-in-unreal-engine
setting-up-user-inputs-in-unreal-engine
saving-and-loading-your-game-in-unreal-engine
multiplayer-programming-quick-start-for-unreal-engine
detailed-actor-replication-flow-in-unreal-engine
understanding-networked-movement-in-the-character-movement-component-for-unreal-engine
creating-user-interfaces-with-umg-and-slate-in-unreal-engine
umg-ui-designer-quick-start-guide-in-unreal-engine
umg-viewmodel-for-unreal-engine
using-the-invalidation-box-for-umg-in-unreal-engine
programming-tools-for-the-unreal-editor-with-slate-ui-in-cplusplus
scripting-the-unreal-editor-using-python
unreal-mcp-in-unreal-editor
model-context-protocol-mcp
run-external-ai-agents-in-the-unreal-assistant-panel-in-unreal-engine
unreal-canvas-in-unreal-engine
getting-started-with-unreal-canvas-in-unreal-engine
lore-version-control-in-unreal-engine
packaging-your-project-for-webassembly
packaging-and-shipping-in-unreal-engine
packaging-your-project
build-configuration-for-unreal-engine
unreal-build-tool-in-unreal-engine
unreal-engine-build-tool-target-reference
automation-test-framework-in-unreal-engine
create-automation-tests-in-unreal-engine
unreal-insights-in-unreal-engine
memory-insights-in-unreal-engine
introduction-to-performance-profiling-and-configuration-in-unreal-engine
unreal-engine-materials
essential-unreal-engine-material-concepts
physically-based-materials-in-unreal-engine
material-blend-modes-in-unreal-engine
overview-of-substrate-materials-in-unreal-engine
post-process-materials-in-unreal-engine
texture-asset-editor-in-unreal-engine
lumen-global-illumination-and-reflections-in-unreal-engine
lumen-technical-details-in-unreal-engine
nanite-in-unreal-engine
nanite-virtualized-geometry-in-unreal-engine
gaussian-splats-in-unreal-engine
gaussian-splats-technical-reference-in-unreal-engine
dynamic-wind-for-nanite-foliage-in-unreal-engine
lighting-the-environment-in-unreal-engine
light-types-and-their-mobility-in-unreal-engine
sky-atmosphere-component-in-unreal-engine
volumetric-fog-in-unreal-engine
add-post-process-volumes
overview-of-niagara-effects-for-unreal-engine
quick-start-for-niagara-effects-for-unreal-engine
creating-visual-effects-in-niagara-for-unreal-engine
metasounds-in-unreal-engine
audio-in-unreal-engine
audio-modulation-reference-guide-in-unreal-engine
animation-editors-in-unreal-engine
animation-sequence-editor-in-unreal-engine
skeletal-mesh-editor-in-unreal-engine
control-rig-in-unreal-engine
modular-control-rigs-in-unreal-engine
ik-rig-in-unreal-engine
sequencer-cinematic-editor-unreal-engine
physics-in-unreal-engine
collision-in-unreal-engine
collision-overview-in-unreal-engine
navigation-system-in-unreal-engine
behavior-trees-in-unreal-engine
state-tree-in-unreal-engine
overview-of-mass-gameplay-in-unreal-engine
world-partition-in-unreal-engine
level-streaming-in-unreal-engine
landscape-overview
procedural-content-generation-overview-for-unreal-engine
foliage-mode-in-unreal-engine
instanced-static-mesh-component-in-unreal-engine
large-world-coordinates-rendering-in-unreal-engine-5
virtual-cameras-in-unreal-engine
incamera-vfx-in-unreal-engine
neural-network-engine-in-unreal-engine
gameplay-ability-system-for-unreal-engine
dynamic-binding-in-sequencer
environment-light-mixer-in-unreal-engine
sky-lights-in-unreal-engine
exponential-height-fog-in-unreal-engine
static-mesh-editor-ui-in-unreal-engine
creating-landscapes-in-unreal-engine
pcg-editor-mode-in-unreal-engine
world-partition-data-layers-in-unreal-engine
`.trim().split(/\s+/);

const VERSION_QUERY = 'application_version=5.9';
const outDir = 'research/pages';
const rawDir = 'research/raw';
await fs.mkdir(outDir, { recursive: true });
await fs.mkdir(rawDir, { recursive: true });

const cleanTitle = (t) => (t || '').replace(/\s*\|\s*Unreal Engine 5\.9 Documentation.*$/i, '').replace(/\s*\|\s*Epic Developer Community.*$/i, '').trim();

async function fetchOne(slug, attempt = 0) {
  const url = `https://dev.epicgames.com/documentation/en-us/unreal-engine/${slug}?${VERSION_QUERY}`;
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) UnrealDocsResearch/1.0' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    const $ = cheerio.load(html);
    const title = cleanTitle($('title').first().text());
    const article = $('article').first();
    if (!title || !article.length || /Page Not Found|404/i.test(title)) {
      return { slug, ok: false, reason: 'not found', url };
    }
    await fs.writeFile(path.join(rawDir, `${slug}.html`), html);
    // clean article
    article.find('script,style,noscript,svg,button,iframe').remove();
    article.find('*').contents().filter((_, n) => n.type === 'comment').remove();
    // convert lazy images
    const images = [];
    article.find('img').each((_, el) => {
      const $el = $(el);
      const src = $el.attr('src') || $el.attr('data-src') || '';
      if (!src) { $el.remove(); return; }
      $el.attr('src', src);
      $el.removeAttr('srcset');
      images.push({ src, alt: $el.attr('alt') || '', caption: $el.attr('data-caption') || '', width: $el.attr('width') || '', height: $el.attr('height') || '' });
      ['loading','decoding','class','style','data-caption','ngh'].forEach(a => $el.removeAttr(a));
    });
    const videos = [];
    article.find('video, source').each((_, el) => {
      const src = $(el).attr('src');
      if (src) videos.push(src);
    });
    const headings = [];
    article.find('h1,h2,h3').each((_, el) => {
      const $el = $(el);
      headings.push({ tag: el.tagName.toLowerCase(), id: $el.attr('id') || '', text: $el.text().replace(/\s+/g, ' ').trim() });
    });
    const codeBlocks = [];
    article.find('pre').each((_, el) => { const t = $(el).text().trim(); if (t) codeBlocks.push(t); });
    const tables = [];
    article.find('table').each((_, el) => {
      const rows = [];
      $(el).find('tr').each((_, tr) => rows.push($(tr).find('th,td').map((_, c) => $(c).text().replace(/\s+/g, ' ').trim()).get()));
      if (rows.length) tables.push(rows);
    });
    const bodyClass = $('article').attr('class') || '';
    const text = article.text().replace(/[ \t]+/g, ' ').replace(/\n\s*\n\s*\n+/g, '\n\n').trim();
    const links = [];
    $('a[href*="/documentation/en-us/unreal-engine/"]').each((_, el) => {
      const href = $(el).attr('href') || '';
      const m = href.match(/\/documentation\/en-us\/unreal-engine\/([^/?#"]+)/);
      if (m && m[1] && m[1] !== slug && !links.includes(m[1])) links.push(m[1]);
    });
    const result = {
      slug, ok: true, url, title,
      description: $('meta[name=description]').attr('content') || $('meta[property="og:description"]').attr('content') || '',
      image: $('meta[property="og:image"]').attr('content') || '',
      headings, codeBlocks, tables, images, videos, links,
      bodyClass,
      html: article.html(),
      text,
      textLength: text.length,
      fetchedAt: new Date().toISOString(),
    };
    await fs.writeFile(path.join(outDir, `${slug}.json`), JSON.stringify(result));
    return { slug, ok: true, title, textLength: text.length, images: images.length, code: codeBlocks.length, tables: tables.length, headings: headings.length };
  } catch (e) {
    if (attempt < 2) { await new Promise(r => setTimeout(r, 1200 * (attempt + 1))); return fetchOne(slug, attempt + 1); }
    return { slug, ok: false, reason: String(e), url };
  }
}

const only = process.argv.slice(2);
const list = only.length ? only : SLUGS;
let idx = 0; const results = [];
async function worker() {
  while (idx < list.length) {
    const slug = list[idx++];
    const r = await fetchOne(slug);
    results.push(r);
    console.log(r.ok ? `OK   ${r.slug} | ${r.title} | ${r.textLength} chars, ${r.headings} headings, ${r.images} imgs, ${r.code} code, ${r.tables} tables` : `FAIL ${r.slug} | ${r.reason}`);
  }
}
await Promise.all(Array.from({ length: 8 }, worker));
results.sort((a, b) => a.slug.localeCompare(b.slug));
await fs.writeFile('research/pages-index.json', JSON.stringify(results, null, 2));
console.log(`Done: ${results.filter(r => r.ok).length}/${results.length} pages`);

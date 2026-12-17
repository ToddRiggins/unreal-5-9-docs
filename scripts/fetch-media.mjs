import fs from 'node:fs/promises';
import path from 'node:path';
const PAGE = 'research/pages';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const sets = [
  ['unreal-editor-interface', 'editor', [0,1,2,3,4,5,6,7,8,9,10,11,12,13]],
  ['overview-of-blueprints-visual-scripting-in-unreal-engine', 'blueprint', [1,2,3,5,6,7,8,9,11,13,14]],
  ['unreal-engine-5-9-release-notes', 'release', [0,1,2,3,4,5,6]],
  ['world-partition-in-unreal-engine', 'world-partition', [0,1,2,3,4,5]],
  ['nanite-virtualized-geometry-in-unreal-engine', 'nanite', [0,1,2,3,10,11,12]],
  ['lumen-global-illumination-and-reflections-in-unreal-engine', 'lumen', [0,1,2,3,4,10,11,12,13]],
  ['foliage-mode-in-unreal-engine', 'foliage', [0,1,5]],
  ['add-post-process-volumes', 'post-process', [0,1,2,17,18,23,24,25]],
  ['sky-lights-in-unreal-engine', 'sky', [2,3,5,6,8,12,13]],
  ['packaging-your-project', 'packaging', [1,2,19,21,28]],
  ['multiplayer-programming-quick-start-for-unreal-engine', 'multiplayer', [0,8,9]],
  ['skeletal-mesh-editor-in-unreal-engine', 'skeletal', [0,1,2]],
  ['umg-ui-designer-quick-start-guide-in-unreal-engine', 'umg', [0,3,8,33,34,35,36]],
  ['enhanced-input-in-unreal-engine', 'ei', [0,1,2,3,4,5,6,7,8,9,10,11,12,13,17]],
];
await fs.mkdir('public/media', { recursive: true });
const jobs = [];
for (const [slug, name, idxs] of sets) {
  let page;
  try { page = JSON.parse(await fs.readFile(path.join(PAGE, slug + '.json'), 'utf8')); } catch { console.log('missing page', slug); continue; }
  for (const i of idxs) {
    const im = page.images[i]; if (!im) continue;
    const url = im.src.replace('&amp;', '&') + (im.src.includes('width=') ? '' : '&width=1600');
    jobs.push({ slug, name, i, url, caption: im.caption || im.alt || '' });
  }
}
console.log('jobs', jobs.length);
let pos = 0; const meta = [];
async function worker() {
  while (pos < jobs.length) {
    const j = jobs[pos++];
    const base = `public/media/${j.name}-${String(j.i).padStart(2,'0')}`;
    let done = false;
    for (let attempt = 0; attempt < 4 && !done; attempt++) {
      try {
        const res = await fetch(j.url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'Accept': 'image/avif,image/webp,image/png,image/jpeg,*/*;q=0.8' }, signal: AbortSignal.timeout(40000) });
        const ct = res.headers.get('content-type') || '';
        if (!res.ok || !ct.startsWith('image/')) throw new Error(`HTTP ${res.status} ${ct}`);
        const buf = Buffer.from(await res.arrayBuffer());
        const ext = ct.includes('gif') ? 'gif' : ct.includes('webp') ? 'webp' : ct.includes('jpeg') ? 'jpg' : 'png';
        await fs.writeFile(`${base}.${ext}`, buf);
        meta.push({ ...j, file: `media/${j.name}-${String(j.i).padStart(2,'0')}.${ext}`, ext, bytes: buf.length, ct });
        done = true;
        console.log(`OK ${j.name}-${j.i} ${ext} ${(buf.length/1024).toFixed(0)}KB`);
      } catch (e) {
        if (attempt === 3) console.log(`FAIL ${j.name}-${j.i}: ${e.message}`);
        else await sleep(1200 * (attempt + 1) + Math.random() * 500);
      }
    }
    await sleep(350);
  }
}
await Promise.all([worker(), worker()]);
await fs.writeFile('research/media-downloaded.json', JSON.stringify(meta, null, 2));
console.log('done', meta.length, '/', jobs.length);

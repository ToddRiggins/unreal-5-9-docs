import fs from 'node:fs/promises';
const sm = await fs.readFile('research/docs-sitemap.xml', 'utf8');
const urls = [...sm.matchAll(/<loc>([^<]+)/g)].map(m => m[1]).filter(u => u.includes('/unreal_engine/ue_cpp_api_external/'));
console.log('cpp sitemap shards:', urls.length);
const dir = 'research/sitemaps/cpp';
await fs.mkdir(dir, { recursive: true });
let pos = 0, ok = 0, fail = 0;
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function worker(id) {
  while (pos < urls.length) {
    const i = pos++;
    const num = urls[i].match(/sitemap_(\d+)\.xml/)?.[1] || String(i + 1);
    const out = `${dir}/sitemap_${num}.xml`;
    try {
      const existing = await fs.stat(out);
      if (existing.size > 100) { ok++; continue; }
    } catch {}
    let done = false;
    for (let attempt = 0; attempt < 4 && !done; attempt++) {
      try {
        const res = await fetch(urls[i], { headers: { 'User-Agent': 'Mozilla/5.0 UnrealDocsResearch/1.0' }, signal: AbortSignal.timeout(45000) });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const text = await res.text();
        if (!text.includes('<urlset')) throw new Error('bad body ' + text.length);
        await fs.writeFile(out, text);
        ok++; done = true;
        if (ok % 20 === 0) console.log(`progress ${ok + fail}/${urls.length}`);
      } catch (e) {
        if (attempt === 3) { fail++; console.log(`FAIL ${num}: ${e.message}`); }
        else await sleep(1500 * (attempt + 1));
      }
    }
  }
}
await Promise.all(Array.from({ length: 10 }, (_, i) => worker(i)));
console.log(`Finished ok=${ok} fail=${fail}`);

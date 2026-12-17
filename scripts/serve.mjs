import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
const ROOT = path.resolve('dist');
const PORT = Number(process.env.PORT || 4173);
const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json; charset=utf-8', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.gif':'image/gif', '.woff2':'font/woff2', '.ico':'image/x-icon', '.txt':'text/plain; charset=utf-8', '.xml':'application/xml' };
const server = http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://localhost');
    let p = decodeURIComponent(u.pathname);
    if (p.endsWith('/')) p += 'index.html';
    let file = path.join(ROOT, p);
    if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end('Forbidden'); }
    let stat; try { stat = await fsp.stat(file); } catch { stat = null; }
    if (stat && stat.isDirectory()) { file = path.join(file, 'index.html'); try { stat = await fsp.stat(file); } catch { stat = null; } }
    if (!stat) {
      // clean URL without trailing slash
      try { const s2 = await fsp.stat(file + '.html'); if (s2.isFile()) { file += '.html'; stat = s2; } } catch {}
    }
    if (!stat) {
      const nf = path.join(ROOT, '404.html');
      res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' }); return res.end(await fsp.readFile(nf));
    }
    res.writeHead(200, { 'content-type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-cache' });
    fs.createReadStream(file).pipe(res);
  } catch (e) { res.writeHead(500); res.end(String(e)); }
});
server.listen(PORT, () => console.log(`Unreal 5.9 Docs running at http://localhost:${PORT}`));

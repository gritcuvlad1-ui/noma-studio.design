/* ═══════════════════════════════════════════════════════════════
   Server local care imită Vercel pe dist/: `npm run serve` (port 4173)
   - /servicii → dist/servicii/index.html; /servicii/ → redirect 308 fără slash
   - adresă inexistentă → dist/404.html cu status 404 (ca 404-ul real de pe Vercel)
   - compresie brotli/gzip: fără ea Lighthouse local raportează text necomprimat
     și note mai mici decât pe live
   `vite preview` nu e bun aici: răspunde 200 cu index.html la orice adresă (soft 404).
   Rebuild ⇒ repornește serverul (altfel poate servi pagini vechi din memorie: nu ține cache).
═══════════════════════════════════════════════════════════════ */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = path.resolve(process.argv[2] || 'dist');
const PORT = Number(process.env.PORT || 4173);
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.avif': 'image/avif', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json',
};
const COMPRESSIBLE = /\.(html|js|css|json|xml|txt|svg)$/;

const file = (p) => {
  try {
    return fs.statSync(p).isFile() ? p : null;
  } catch {
    return null;
  }
};

function resolve(urlPath) {
  const safe = path.normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, '');
  const base = path.join(ROOT, safe);
  if (!base.startsWith(ROOT)) return null;
  return file(base) || file(path.join(base, 'index.html')) || file(base + '.html');
}

http
  .createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    if (url.pathname.length > 1 && url.pathname.endsWith('/')) {
      res.writeHead(308, { Location: url.pathname.slice(0, -1) + url.search });
      return res.end();
    }
    let status = 200;
    let p = resolve(url.pathname);
    if (!p) {
      status = 404;
      p = path.join(ROOT, '404.html');
    }
    const ext = path.extname(p);
    const headers = { 'Content-Type': TYPES[ext] || 'application/octet-stream', Vary: 'Accept-Encoding' };
    if (/\/(assets|fonts)\//.test(url.pathname)) headers['Cache-Control'] = 'public, max-age=31536000, immutable';
    else headers['Cache-Control'] = ext === '.html' ? 'no-cache' : 'public, max-age=86400';
    let body = fs.readFileSync(p);
    const ae = req.headers['accept-encoding'] || '';
    if (COMPRESSIBLE.test(p)) {
      if (ae.includes('br')) {
        body = zlib.brotliCompressSync(body);
        headers['Content-Encoding'] = 'br';
      } else if (ae.includes('gzip')) {
        body = zlib.gzipSync(body);
        headers['Content-Encoding'] = 'gzip';
      }
    }
    headers['Content-Length'] = body.length;
    res.writeHead(status, headers);
    res.end(req.method === 'HEAD' ? undefined : body);
  })
  .listen(PORT, () => console.log(`dist/ servit pe http://localhost:${PORT} (Ctrl+C oprește)`));

// Serves this sample and the koi sample beside it, and nothing else. node tools/serve.mjs [port]
import http from 'node:http'; import { createReadStream, existsSync, statSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), root = path.dirname(here), folders = [path.basename(here), 'koi-release'];
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
export const serve = (port = 0) => new Promise(done => { const s = http.createServer((q, r) => {
  const url = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (url === '/') { r.writeHead(302, { location: `/${folders[0]}/` }); return r.end(); }
  let f = path.normalize(path.join(root, url)); if (!folders.some(d => f.startsWith(path.join(root, d) + path.sep))) { r.writeHead(404); return r.end(); }
  if (existsSync(f) && statSync(f).isDirectory()) f = path.join(f, 'index.html'); if (!existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); createReadStream(f).pipe(r);
}).listen(port, '127.0.0.1', () => done(s)); });
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { const s = await serve(Number(process.argv[2]) || 4185); console.log(`Open http://127.0.0.1:${s.address().port}/`); }

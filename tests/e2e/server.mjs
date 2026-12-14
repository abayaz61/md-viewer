// Serves tests/e2e/docs on port 41793. Markdown goes out as text/plain, except html-page.md (text/html).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const dir = path.resolve(import.meta.dirname, 'docs');
http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/health') return res.end('ok');
  const file = path.join(dir, path.basename(decodeURIComponent(url.pathname)));
  // Only regular files: a request for '/' would otherwise try to stream the directory and crash the server.
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); return res.end(); }
  const type = file.endsWith('html-page.md') ? 'text/html; charset=utf-8'
    : file.endsWith('.png') ? 'image/png' : 'text/plain; charset=utf-8';
  res.writeHead(200, { 'content-type': type });
  fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
}).listen(41793);

// Local dev server: `npm run dev`, then open http://localhost:8787
// Uses the same request handler as the Cloudflare Worker.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { handle } from './src/api.js';
import { MemoryKV } from './src/memkv.js';

// Local stand-ins: clicks are kept in memory, and the owner dashboard
// (/admin.html) uses the token "dev" unless ADMIN_TOKEN is set.
const CLICKS = new MemoryKV();
const ENV = { ADMIN_TOKEN: 'dev', ...process.env, ALLOW_TIME_TRAVEL: '1', CLICKS };

const PORT = Number(process.env.PORT) || 8787;
const PUBLIC = new URL('./public/', import.meta.url).pathname;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };

createServer(async (req, res) => {
  const url = `http://localhost:${PORT}${req.url}`;
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const request = new Request(url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) });
  const out = await handle(request, ENV);
  if (out) {
    res.writeHead(out.status, Object.fromEntries(out.headers));
    res.end(Buffer.from(await out.arrayBuffer()));
    return;
  }
  let path = normalize(decodeURIComponent(new URL(url).pathname)).replace(/^(\.\.[/\\])+/, '');
  if (path.endsWith('/')) path += 'index.html';
  try {
    const file = await readFile(join(PUBLIC, path));
    res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' });
    res.end(file);
  } catch {
    res.writeHead(404).end('Not found');
  }
}).listen(PORT, () => console.log(`Gift app running at http://localhost:${PORT}`));

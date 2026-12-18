// Server minimale (nessuna dipendenza): serve l'app da ./public
// e offre /api/fetch?url=... per scaricare libri da link esterni
// (i siti come Gutenberg non permettono il download diretto dal browser).
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import dns from 'node:dns/promises';
import net from 'node:net';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), 'docs');
const PORT = Number(process.env.PORT) || 5173;
const MAX_BYTES = 80 * 1024 * 1024; // 80 MB

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon'
};

function isPrivate(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127);
  }
  const v = ip.toLowerCase();
  return v === '::1' || v === '::' || v.startsWith('fc') || v.startsWith('fd') || v.startsWith('fe80') ||
    (v.startsWith('::ffff:') && isPrivate(v.slice(7)));
}

async function assertPublic(u) {
  if (!/^https?:$/.test(u.protocol)) throw new Error('Solo link http/https');
  const addrs = await dns.lookup(u.hostname, { all: true });
  if (!addrs.length || addrs.some((a) => isPrivate(a.address))) throw new Error('Indirizzo non consentito');
}

async function proxy(req, res, target) {
  let url;
  try { url = new URL(target); } catch { return send(res, 400, 'Link non valido'); }
  try {
    // segue i redirect a mano, controllando ogni destinazione
    let r;
    for (let hop = 0; hop < 6; hop++) {
      await assertPublic(url);
      r = await fetch(url, {
        redirect: 'manual',
        headers: { 'user-agent': 'LibreriaPersonale/1.0 (+uso personale)', accept: '*/*' },
        signal: AbortSignal.timeout(60000)
      });
      if (r.status >= 300 && r.status < 400 && r.headers.get('location')) {
        url = new URL(r.headers.get('location'), url);
        continue;
      }
      break;
    }
    if (!r.ok) return send(res, 502, `Il sito ha risposto ${r.status}`);
    const len = Number(r.headers.get('content-length') || 0);
    if (len > MAX_BYTES) return send(res, 413, 'File troppo grande');
    const chunks = []; let total = 0;
    for await (const c of r.body) {
      total += c.length;
      if (total > MAX_BYTES) return send(res, 413, 'File troppo grande');
      chunks.push(c);
    }
    res.writeHead(200, {
      'content-type': r.headers.get('content-type') || 'application/octet-stream',
      'x-final-url': url.href,
      'cache-control': 'no-store'
    });
    res.end(Buffer.concat(chunks));
  } catch (e) {
    send(res, 502, 'Download non riuscito: ' + (e.message || e));
  }
}

function send(res, code, msg) {
  if (res.headersSent) return res.end();
  res.writeHead(code, { 'content-type': 'text/plain; charset=utf-8' });
  res.end(msg);
}

http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/api/fetch') return proxy(req, res, u.searchParams.get('url') || '');
  let p = normalize(decodeURIComponent(u.pathname)).replace(/^([/\\])+/, '');
  if (!p || p.endsWith('/') || p.endsWith('\\')) p += 'index.html';
  const file = join(ROOT, p);
  if (!file.startsWith(ROOT)) return send(res, 403, 'No');
  try {
    const s = await stat(file);
    if (!s.isFile()) throw new Error();
    const headers = {
      'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache',
      // isolamento: permette al modello di usare più core della CPU
      'cross-origin-opener-policy': 'same-origin', 'cross-origin-embedder-policy': 'credentialless'
    };
    if (p === 'sw.js') headers['service-worker-allowed'] = '/';
    res.writeHead(200, headers);
    res.end(await readFile(file));
  } catch {
    // app a pagina singola: qualsiasi altro percorso apre l'app
    res.writeHead(200, { 'content-type': TYPES['.html'], 'cross-origin-opener-policy': 'same-origin', 'cross-origin-embedder-policy': 'credentialless' });
    res.end(await readFile(join(ROOT, 'index.html')));
  }
}).listen(PORT, () => console.log(`Libreria pronta su http://localhost:${PORT}`));

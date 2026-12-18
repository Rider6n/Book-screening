// Ricerca su tutta la libreria: per parole (con varianti) e per significato.
// La "sensibilità" (0–100) sposta il peso dalla corrispondenza letterale a quella concettuale.
import { dotQ } from './embedder.js';

const STOPWORDS = new Set((
  'il lo la i gli le un uno una di da in con su per tra fra a e ed o che non è e\' del della dei delle al alla ai alle nel nella sono come ma se mi ti si ci vi ' +
  'the a an of and to in that is are was be for it with as on at by or not this from ' +
  'le la les un une des de du et est que qui en dans pour pas au aux ce ' +
  'el la los las un una unos unas de del y en que es por con para al lo se ' +
  'der die das ein eine und ist zu den mit von dem des ' +
  'et in est non ad cum quod qui quae sed ut'
).split(/\s+/));

// abbassa le maiuscole e toglie gli accenti mantenendo la stessa lunghezza del testo
export function fold(s) {
  let o = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    const code = c.charCodeAt(0);
    if (code < 128) { o += c.toLowerCase(); continue; }
    if (code >= 0xd800 && code <= 0xdfff) { o += c; continue; }
    const f = c.normalize('NFD')[0].toLowerCase();
    o += f.length === 1 ? f : c;
  }
  return o;
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const B = '(?<![\\p{L}\\p{N}])';
const E = '(?![\\p{L}\\p{N}])';

export function parseQuery(q, sens) {
  const words = fold(q).match(/[\p{L}\p{N}]+/gu) || [];
  let terms = words.filter((w) => !STOPWORDS.has(w));
  if (!terms.length) terms = words;
  terms = [...new Set(terms)];
  const literal = sens < 15;
  const termRes = terms.map((t) => {
    if (literal || t.length <= 4) return new RegExp(B + esc(t) + E, 'gu');
    const stem = t.slice(0, Math.max(4, t.length - 2)); // bella → bell (bello, belle, bellezza)
    return new RegExp(B + esc(stem) + '[\\p{L}]*', 'gu');
  });
  const phraseRe = words.length > 1 ? new RegExp(B + words.map(esc).join('[^\\p{L}\\p{N}]+') + E, 'gu') : null;
  return { words, terms, termRes, phraseRe, literal };
}

/**
 * chunks: [{ bookId, i, text, f (testo "piegato"), vec? }]
 * opts: { sens, max, filter(chunk) → bool, qvec? }
 */
export function search(query, chunks, opts) {
  const sens = opts.sens;
  const s = sens / 100;
  const pq = parseQuery(query, sens);
  if (!pq.words.length) return { items: [], total: 0, pq };
  const pool = opts.filter ? chunks.filter(opts.filter) : chunks;
  const items = [];

  if (pq.literal) {
    const re = pq.phraseRe || pq.termRes[0];
    for (const c of pool) {
      re.lastIndex = 0;
      if (re.test(c.f)) items.push({ c, score: 1, kw: 1, sem: null });
    }
  } else {
    const n = pq.termRes.length;
    const masks = new Uint32Array(pool.length);
    const df = new Array(n).fill(0);
    pool.forEach((c, k) => {
      let m = 0;
      for (let t = 0; t < n && t < 32; t++) {
        const re = pq.termRes[t];
        re.lastIndex = 0;
        if (re.test(c.f)) { m |= 1 << t; df[t]++; }
      }
      masks[k] = m;
    });
    const N = pool.length || 1;
    const idf = df.map((d) => Math.log(1 + N / (1 + d)));
    const idfSum = idf.reduce((a, b) => a + b, 0) || 1;
    const qvec = opts.qvec;
    const threshold = 0.1 + 0.6 * (1 - s); // più sensibile = soglia più bassa
    pool.forEach((c, k) => {
      let kw = 0;
      for (let t = 0; t < n; t++) if (masks[k] & (1 << t)) kw += idf[t];
      kw /= idfSum;
      if (pq.phraseRe) { pq.phraseRe.lastIndex = 0; if (pq.phraseRe.test(c.f)) kw = 1; }
      let sem = null;
      let score = kw;
      if (qvec && c.vec) {
        const cos = dotQ(c.vec, qvec);
        sem = Math.min(1, Math.max(0, (cos - 0.76) / 0.12));
        score = (1 - s) * kw + s * sem;
      }
      if (score >= threshold && (kw > 0 || (sem ?? 0) > 0)) items.push({ c, score, kw, sem });
    });
    items.sort((a, b) => b.score - a.score);
  }
  return { items: items.slice(0, opts.max), total: items.length, pq };
}

// Restituisce HTML del passaggio con le parole trovate evidenziate (testo già sicuro)
export function highlight(text, pq, maxLen = 0) {
  const f = fold(text);
  const ranges = [];
  const add = (re) => {
    if (!re) return;
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(f))) { ranges.push([m.index, m.index + m[0].length]); if (!m[0].length) re.lastIndex++; }
  };
  add(pq.phraseRe);
  pq.termRes.forEach(add);
  ranges.sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]); else merged.push([...r]);
  }
  let start = 0, end = text.length;
  if (maxLen && text.length > maxLen) {
    const first = merged[0]?.[0] ?? 0;
    start = Math.max(0, Math.min(first - Math.floor(maxLen / 3), text.length - maxLen));
    const sp = text.lastIndexOf(' ', start);
    if (start > 0 && sp > start - 30) start = sp + 1;
    end = Math.min(text.length, start + maxLen);
  }
  let out = start > 0 ? '…' : '';
  let pos = start;
  for (const [a, b] of merged) {
    if (b <= start || a >= end) continue;
    const s1 = Math.max(a, start), e1 = Math.min(b, end);
    out += escapeHtml(text.slice(pos, s1)) + '<mark>' + escapeHtml(text.slice(s1, e1)) + '</mark>';
    pos = e1;
  }
  out += escapeHtml(text.slice(pos, end)) + (end < text.length ? '…' : '');
  return out;
}

export function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

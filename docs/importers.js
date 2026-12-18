// Importazione: da link o da file → { meta, sections:[{text, loc}], blob, fileName }
const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs';
const PDFJS_WORKER = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';
const JSZIP = 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm';
import { t } from './i18n.js';

export const LANGS = {
  it: 'Italiano', en: 'English', fr: 'Français', es: 'Español', de: 'Deutsch',
  pt: 'Português', la: 'Latina', el: 'Ελληνικά', ru: 'Русский', nl: 'Nederlands', other: 'Altra'
};
const ISO3 = { ita: 'it', eng: 'en', fre: 'fr', fra: 'fr', spa: 'es', ger: 'de', deu: 'de', por: 'pt', lat: 'la', gre: 'el', ell: 'el', grc: 'el', rus: 'ru', dut: 'nl', nld: 'nl' };

// ---------- da link ----------
// C'è il server dell'app (npm start) con il suo scaricatore? Su GitHub Pages no.
let proxyP;
export function hasProxy() {
  proxyP ||= fetch('api/fetch').then((r) => r.status === 400 && /text\/plain/.test(r.headers.get('content-type') || '')).catch(() => false);
  return proxyP;
}

async function viaProxy(url) {
  // 1) direttamente, per i siti che lo permettono (es. Internet Archive)
  try {
    const r = await fetch(url);
    if (r.ok) return { blob: await r.blob(), type: r.headers.get('content-type') || '', finalUrl: r.url || url };
  } catch { /* il sito non permette il download da un'altra pagina */ }
  // 2) attraverso il server dell'app, se c'è
  if (!(await hasProxy())) throw new Error(t('imp.blocked'));
  const r = await fetch('api/fetch?url=' + encodeURIComponent(url));
  if (!r.ok) throw new Error(t('imp.failed') + (r.status ? ` (${r.status})` : '') + ': ' + ((await r.text()) || ''));
  return { blob: await r.blob(), type: r.headers.get('content-type') || '', finalUrl: r.headers.get('x-final-url') || url };
}

export async function importFromLink(raw, onStep = () => {}) {
  const url = raw.trim();
  if (!/^https?:\/\//i.test(url)) throw new Error(t('imp.badLink'));

  // Project Gutenberg
  const g = url.match(/gutenberg\.org\/(?:ebooks|files|cache\/epub)\/(\d+)/i);
  if (g) {
    const id = g[1];
    onStep(t('imp.gutenberg'));
    const { blob } = await viaProxy(`https://www.gutenberg.org/cache/epub/${id}/pg${id}.txt`);
    const full = await decodeText(blob);
    const meta = { source: url, sourceName: 'Project Gutenberg', ...gutenbergHeader(full) };
    const text = stripGutenberg(full);
    const res = fromPlainText(text, meta);
    res.blob = blob; res.fileName = `pg${id}.txt`;
    return finish(res, text);
  }

  // Internet Archive
  const ia = url.match(/archive\.org\/(?:details|download)\/([^/?#]+)/i);
  if (ia) {
    const id = ia[1];
    onStep(t('imp.ia'));
    const j = JSON.parse(await (await viaProxy(`https://archive.org/metadata/${id}`)).blob.text());
    const m = j.metadata || {};
    const first = (v) => (Array.isArray(v) ? v[0] : v);
    const files = j.files || [];
    const pick = files.find((f) => /_djvu\.txt$/i.test(f.name)) || files.find((f) => /\.epub$/i.test(f.name)) ||
      files.find((f) => /\.txt$/i.test(f.name)) || files.find((f) => /\.pdf$/i.test(f.name));
    if (!pick) throw new Error(t('imp.iaNoFile'));
    onStep(t('imp.downloadingFile', { name: pick.name }));
    const { blob } = await viaProxy(`https://archive.org/download/${id}/${encodeURIComponent(pick.name)}`);
    const res = await fromBlob(blob, pick.name);
    res.meta = {
      ...res.meta, source: url, sourceName: 'Internet Archive',
      title: first(m.title) || res.meta.title, author: first(m.creator) || res.meta.author,
      lang: normLang(first(m.language)) || res.meta.lang, year: yearOf(first(m.date) || first(m.year)) || res.meta.year
    };
    return res;
  }

  onStep(t('imp.downloading'));
  const { blob, type, finalUrl } = await viaProxy(url);
  const name = decodeURIComponent(new URL(finalUrl).pathname.split('/').pop() || 'documento');
  const head = new Uint8Array(await blob.slice(0, 5).arrayBuffer());
  const isHtml = /html/i.test(type) && !(head[0] === 0x25 && head[1] === 0x50) && !(head[0] === 0x50 && head[1] === 0x4b);
  if (isHtml) {
    const html = await decodeText(blob);
    const doc = new DOMParser().parseFromString(html, 'text/html');
    // pagine di download (es. Liber Liber): segue il link all'EPUB o al PDF
    const sections = htmlSections(doc);
    const textLen = sections.reduce((n, s) => n + s.text.length, 0);
    const links = [...doc.querySelectorAll('a[href]')].map((a) => new URL(a.getAttribute('href'), finalUrl).href);
    const book = links.find((h) => /\.epub(\?|$)/i.test(h)) || links.find((h) => /\.pdf(\?|$)/i.test(h));
    if (book && (textLen < 6000 || /liberliber/i.test(finalUrl))) {
      onStep(t('imp.found'));
      const f = await viaProxy(book);
      const res = await fromBlob(f.blob, decodeURIComponent(book.split('/').pop().split('?')[0]));
      res.meta = { ...res.meta, source: url, sourceName: new URL(url).hostname.replace(/^www\./, '') };
      if (!res.meta.title) res.meta.title = cleanTitle(doc.title);
      return res;
    }
    const text = sections.map((s) => s.text).join('\n\n');
    const meta = {
      title: cleanTitle(doc.querySelector('#firstHeading')?.textContent || doc.querySelector('h1')?.textContent || doc.title),
      author: doc.querySelector('meta[name="author"]')?.content || '',
      lang: normLang(doc.documentElement.lang) || detectLang(text),
      source: url, sourceName: new URL(url).hostname.replace(/^www\./, '')
    };
    return finish({ meta, sections, blob: new Blob([html], { type: 'text/html' }), fileName: name + '.html' }, text);
  }
  const res = await fromBlob(blob, name);
  res.meta = { ...res.meta, source: url, sourceName: new URL(url).hostname.replace(/^www\./, '') };
  return res;
}

// ---------- da file ----------
export async function fromBlob(blob, fileName = '') {
  const head = new Uint8Array(await blob.slice(0, 5).arrayBuffer());
  const ext = (fileName.split('.').pop() || '').toLowerCase();
  let res;
  if (head[0] === 0x25 && head[1] === 0x50 && head[2] === 0x44 && head[3] === 0x46) res = await fromPdf(blob);
  else if (head[0] === 0x50 && head[1] === 0x4b) res = await fromEpub(blob);
  else if (ext === 'html' || ext === 'htm' || ext === 'xhtml') {
    const doc = new DOMParser().parseFromString(await decodeText(blob), 'text/html');
    const sections = htmlSections(doc);
    res = { meta: { title: cleanTitle(doc.title) }, sections };
  } else {
    let text = await decodeText(blob);
    let meta = {};
    if (/\*\*\* ?START OF/i.test(text)) { meta = gutenbergHeader(text); text = stripGutenberg(text); }
    res = fromPlainText(text, meta);
  }
  if (!res.meta.title) res.meta.title = fileName.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
  res.blob = blob; res.fileName = fileName;
  return finish(res, res.sections.slice(0, 40).map((s) => s.text).join('\n'));
}

function finish(res, sample) {
  res.meta.lang = res.meta.lang || detectLang(sample);
  res.meta.author = (res.meta.author || '').trim();
  res.meta.title = (res.meta.title || t('untitled')).trim();
  if (!res.sections.some((s) => s.text.trim())) {
    throw new Error(t('imp.noText'));
  }
  return res;
}

let pdfjsP;
async function fromPdf(blob) {
  pdfjsP ||= import(PDFJS).then((m) => { m.GlobalWorkerOptions.workerSrc = PDFJS_WORKER; return m; });
  const pdfjs = await pdfjsP;
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) }).promise;
  const sections = [];
  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const tc = await page.getTextContent();
    let out = ''; let lastY = null; let lastH = 10;
    for (const it of tc.items) {
      if (!('str' in it)) continue;
      const y = it.transform[5]; const h = it.height || lastH;
      if (lastY !== null && Math.abs(y - lastY) > 1) {
        out += Math.abs(y - lastY) > Math.max(h, lastH) * 1.7 ? '\n\n' : '\n';
      }
      out += it.str;
      if (it.hasEOL) { out += '\n'; lastY = null; } else { lastY = y; }
      lastH = h || lastH;
    }
    sections.push({ text: out, loc: `p. ${p}`, page: p });
    page.cleanup();
  }
  const info = (await pdf.getMetadata().catch(() => null))?.info || {};
  return { meta: { title: info.Title || '', author: info.Author || '' }, sections };
}

let zipP;
async function fromEpub(blob) {
  zipP ||= import(JSZIP).then((m) => m.default || m);
  const JSZip = await zipP;
  const zip = await JSZip.loadAsync(blob);
  const xml = (s) => new DOMParser().parseFromString(s, 'application/xml');
  const container = xml(await zip.file('META-INF/container.xml').async('string'));
  const opfPath = container.querySelector('rootfile').getAttribute('full-path');
  const base = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/') + 1) : '';
  const opf = xml(await zip.file(opfPath).async('string'));
  const dc = (tag) => opf.getElementsByTagNameNS('http://purl.org/dc/elements/1.1/', tag)[0]?.textContent?.trim() || '';
  const manifest = {};
  for (const it of opf.getElementsByTagName('item')) manifest[it.getAttribute('id')] = it.getAttribute('href');
  const sections = [];
  let n = 0;
  for (const ref of opf.getElementsByTagName('itemref')) {
    const href = manifest[ref.getAttribute('idref')];
    if (!href) continue;
    const path = resolvePath(base, decodeURIComponent(href.split('#')[0]));
    const f = zip.file(path);
    if (!f) continue;
    const doc = new DOMParser().parseFromString(await f.async('string'), 'text/html');
    n++;
    const heading = doc.querySelector('h1,h2,h3')?.textContent?.trim();
    const loc = heading ? heading.slice(0, 60) : `§ ${n}`;
    for (const s of htmlSections(doc)) sections.push({ text: s.text, loc });
  }
  // negli EPUB di Gutenberg la data è quella dell'edizione digitale, non della pubblicazione
  const digital = /gutenberg/i.test(dc('publisher') + dc('source') + dc('rights') + dc('identifier'));
  return { meta: { title: dc('title'), author: dc('creator'), lang: normLang(dc('language')), year: digital ? null : yearOf(dc('date')) }, sections };
}

function resolvePath(base, rel) {
  const parts = (base + rel).split('/');
  const out = [];
  for (const p of parts) { if (p === '..') out.pop(); else if (p !== '.') out.push(p); }
  return out.join('/');
}

function htmlSections(doc) {
  doc.querySelectorAll('script,style,noscript,nav,header,footer,aside,form,sup.reference,.mw-editsection,.noprint').forEach((e) => e.remove());
  const root = doc.querySelector('#mw-content-text .mw-parser-output') || doc.querySelector('article') || doc.querySelector('main') || doc.body;
  if (!root) return [];
  const blocks = [...root.querySelectorAll('p,h1,h2,h3,h4,li,blockquote,pre,div.poem,dd')]
    .filter((el) => !el.querySelector('p,li,blockquote,div.poem'));
  const text = (blocks.length ? blocks.map((b) => b.innerText ?? b.textContent) : [root.textContent]).map((t) => (t || '').trim()).filter(Boolean).join('\n\n');
  return [{ text, loc: '' }];
}

function fromPlainText(text, meta) {
  return { meta: { ...meta }, sections: [{ text, loc: '' }] };
}

// L'intestazione dei testi Gutenberg contiene Title:, Author:, Language: e spesso Original publication:
const LANG_NAMES = { english: 'en', italian: 'it', french: 'fr', spanish: 'es', german: 'de', portuguese: 'pt', latin: 'la', greek: 'el', russian: 'ru', dutch: 'nl' };
function gutenbergHeader(t) {
  const end = t.search(/\*\*\* ?START OF/i);
  const head = t.slice(0, end > 0 ? end : 6000);
  const field = (name) => (head.match(new RegExp('^' + name + ':[ \\t]*(.+(?:\\n[ \\t]+.+)*)', 'im'))?.[1] || '').replace(/\s+/g, ' ').trim();
  const lang = LANG_NAMES[field('Language').toLowerCase().split(/[ ,;]/)[0]] || '';
  const pub = field('Original publication');
  const years = pub.match(/\b(1[0-9]{3}|20[0-9]{2})\b/g);
  return { title: field('Title'), author: field('Author'), lang, year: years ? Number(years[years.length - 1]) : null };
}

function stripGutenberg(t) {
  const s = t.search(/\*\*\* ?START OF (THE|THIS) PROJECT GUTENBERG[^\n]*\n/i);
  if (s >= 0) t = t.slice(t.indexOf('\n', s) + 1);
  const e = t.search(/\*\*\* ?END OF (THE|THIS) PROJECT GUTENBERG/i);
  if (e >= 0) t = t.slice(0, e);
  return t;
}

async function decodeText(blob) {
  const buf = await blob.arrayBuffer();
  const utf = new TextDecoder('utf-8').decode(buf);
  const bad = (utf.match(/�/g) || []).length;
  return bad > utf.length / 2000 ? new TextDecoder('windows-1252').decode(buf) : utf;
}

function cleanTitle(t) { return (t || '').replace(/\s*[-|–—]\s*(Wikisource|Liber Liber|Project Gutenberg).*$/i, '').trim(); }
export function yearOf(v) { const m = String(v || '').match(/-?\d{1,4}/); return m ? Number(m[0]) : null; }
function normLang(v) {
  if (!v) return '';
  const s = String(v).toLowerCase().split(/[-_]/)[0];
  if (LANGS[s]) return s;
  return ISO3[s] || '';
}

const STOP = {
  it: 'il lo la gli le di che e non per una un del della con sono ma come nel alla anche più questo',
  en: 'the of and to in that is was he for it with as his on be at by had not but which',
  fr: 'le la les de des et est que une un du dans pour pas qui sur au avec ce il',
  es: 'el la los las de que y en un una por con para es se del al lo como pero',
  de: 'der die das und ist nicht ein eine zu den mit sich des auf für von dem auch',
  pt: 'o a os as de que e do da em um uma para com não se na no por mais',
  la: 'et in est non ad cum quod qui quae sed ut esse sunt enim autem atque ac nec'
};
export function detectLang(text) {
  const words = (text || '').slice(0, 30000).toLowerCase().match(/\p{L}+/gu) || [];
  if (words.length < 20) return '';
  let best = '', score = 0;
  for (const [l, list] of Object.entries(STOP)) {
    const set = new Set(list.split(' '));
    const n = words.reduce((k, w) => k + (set.has(w) ? 1 : 0), 0);
    if (n > score) { score = n; best = l; }
  }
  return score / words.length > 0.04 ? best : '';
}

// ---------- paragrafi ----------
// Divide il testo in passaggi di ~1–3 paragrafi (circa 300–1200 caratteri).
export function chunkSections(sections) {
  const out = [];
  for (const s of sections) {
    let text = s.text.replace(/\r\n?/g, '\n').replace(/[ \t ]+/g, ' ').replace(/(\p{L})-\n(\p{Ll})/gu, '$1$2');
    let paras = text.split(/\n\s*\n/);
    // testo senza righe vuote (comune nei PDF): divide dove una riga finisce con punteggiatura forte
    if (paras.length < Math.max(2, text.length / 2500)) paras = text.split(/(?<=[.!?:;»”"])\s*\n/);
    paras = paras.map((p) => p.replace(/\s*\n\s*/g, ' ').trim()).filter((p) => p.length > 1);
    let buf = '';
    const push = () => { if (buf.trim()) out.push({ text: buf.trim(), loc: s.loc || '', page: s.page }); buf = ''; };
    for (const p of paras) {
      if (p.length > 1400) {
        if (buf.length >= 200) push(); else if (buf) buf += '\n'; // un titolo breve resta attaccato al testo
        const sentences = p.match(/[^.!?]+[.!?»”"]*\s*/g) || [p];
        for (const se of sentences) { if ((buf + se).length > 1000) push(); buf += se; }
        push();
        continue;
      }
      if (buf && (buf + ' ' + p).length > 1000) push();
      buf = buf ? buf + '\n' + p : p;
      if (buf.length >= 350) push();
    }
    push();
  }
  return out;
}

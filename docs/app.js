import { db } from './db.js';
import { importFromLink, fromBlob, chunkSections, LANGS, hasProxy } from './importers.js';
import { search, highlight, escapeHtml as h, fold } from './search.js';
import { embedder, quantize } from './embedder.js';
import { t, setUiLang, uiLang, detectUiLang, UI_LANGS, num, date, centuryName, langLabel } from './i18n.js';

const LANG_COLORS = { it: '#2F6FB0', en: '#D9822B', fr: '#7A4CB0', es: '#2E8B6B', de: '#A3362B', pt: '#8A6D1E', la: '#6B6B73', el: '#1E6B8A', ru: '#8A2E5A', nl: '#C4622D', other: '#8A8A90' };
const COVERS = ['#3B3A6B', '#7A2E2E', '#2F4F3E', '#5C6B2E', '#5A4632', '#2E5A6B', '#8A5A1E', '#4D4D55', '#6B2E55', '#1F4E79', '#6B3E2E'];
const ERA_ORDER = ['pre1800', '1800', '1900', '2000', 'none'];
const eraLabel = (e) => ({ 1800: '1800–1899', 1900: '1900–1999' }[e] || t('era.' + e));
const EXAMPLES = [
  ['Walden — Thoreau (EN)', 'https://www.gutenberg.org/ebooks/205'],
  ['La Divina Commedia — Dante (IT)', 'https://www.gutenberg.org/ebooks/1012'],
  ['Leaves of Grass — Whitman (EN)', 'https://www.gutenberg.org/ebooks/1322']
];

const S = {
  books: [], chunks: [], byBook: new Map(),
  view: 'library', libMode: 'grid', libQ: '', libLang: 'all', libEra: 'all',
  q: '', sens: 60, max: 20, sLang: 'all', yFrom: '', yTo: '', sBook: null, result: null, searching: false,
  addTab: 'link', addUrl: '', addStep: '', addError: '', draft: null, busy: false,
  files: new Map(), defaultStore: 'online', proxy: true,
  semantic: true, model: { state: 'idle', loaded: 0, total: 0, error: '' }, indexing: false
};
const qvecCache = new Map();
const $ = (sel, root = document) => root.querySelector(sel);

// ---------- utilità ----------
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
const langColor = (l) => LANG_COLORS[l] || '#8A8A90';
function coverColor(id) { let x = 0; for (const c of String(id)) x = (x * 31 + c.charCodeAt(0)) >>> 0; return COVERS[x % COVERS.length]; }
function eraOf(y) { if (y == null || y === '') return 'none'; if (y < 1800) return 'pre1800'; if (y < 1900) return '1800'; if (y < 2000) return '1900'; return '2000'; }
const fmtYear = (y) => (y == null || y === '' ? '—' : y < 0 ? `${-y} ${t('bc')}` : String(y));
function roman(n) {
  const r = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let s = ''; for (const [v, x] of r) while (n >= v) { s += x; n -= v; } return s;
}
const centuryOf = (y) => (y > 0 ? Math.ceil(y / 100) : -Math.ceil(-y / 100));
const bookById = (id) => S.books.find((b) => b.id === id);
function stats(id) {
  const arr = S.byBook.get(id) || [];
  let n = 0; for (const c of arr) if (c.vec) n++;
  return { total: arr.length, indexed: n };
}
const persist = (c) => ({ bookId: c.bookId, i: c.i, text: c.text, loc: c.loc, page: c.page, vec: c.vec });
function addChunksToMemory(list) {
  for (const c of list) {
    c.f = fold(c.text);
    S.chunks.push(c);
    if (!S.byBook.has(c.bookId)) S.byBook.set(c.bookId, []);
    S.byBook.get(c.bookId).push(c);
  }
}
const langOptions = (sel) => Object.keys(LANGS).map((k) => [k, langLabel(k)])
  .sort((a, b) => (a[0] === 'other') - (b[0] === 'other') || a[1].localeCompare(b[1], uiLang()))
  .map(([k, v]) => `<option value="${k}" ${sel === k ? 'selected' : ''}>${h(v)}</option>`).join('');

const isOnline = (b) => !S.files.has(b.id);
function fmtSize(bytes) {
  if (bytes < 1024 * 1024) return num(bytes ? Math.max(1, Math.round(bytes / 1024)) : 0) + ' KB';
  return (bytes / 1048576).toLocaleString(document.documentElement.lang, { maximumFractionDigits: 1 }) + ' MB';
}
// peso stimato dell'indice (testo dei paragrafi + vettori)
const indexSize = (chunks) => chunks.reduce((n, c) => n + c.text.length * 1.1 + 400, 0);
const pdfLink = (b, page) => (page && /\.pdf(\?|#|$)/i.test(b.source) ? b.source.split('#')[0] + '#page=' + page : b.source);

let toastT;
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 3200);
}

// testi fissi della pagina (menu, titolo)
function applyStatic() {
  document.title = t('app.title');
  $('.tabs').setAttribute('aria-label', t('sections'));
  $('.tabs .brand').textContent = t('app.title');
  document.querySelectorAll('.tabs button').forEach((b) => {
    const label = t('nav.' + b.dataset.view);
    b.setAttribute('aria-label', label);
    b.querySelector('span').textContent = label;
  });
  $('.sheet-close').setAttribute('aria-label', t('close'));
}

// ---------- caricamento ----------
async function load() {
  setUiLang(await db.getSetting('uiLang', detectUiLang()));
  applyStatic();
  S.books = await db.books();
  const all = await db.allChunks();
  all.sort((a, b) => (a.bookId < b.bookId ? -1 : a.bookId > b.bookId ? 1 : a.i - b.i));
  addChunksToMemory(all);
  S.semantic = await db.getSetting('semantic', true);
  S.sens = await db.getSetting('sens', 60);
  S.max = await db.getSetting('max', 20);
  S.libMode = await db.getSetting('libMode', 'grid');
  S.defaultStore = await db.getSetting('defaultStore', 'online');
  S.proxy = await hasProxy();
  S.files = new Map((await db.fileInfo()).map((f) => [f.id, f.size]));
}

// ---------- disegno ----------
function render() {
  document.querySelectorAll('.tabs button').forEach((b) => b.setAttribute('aria-current', b.dataset.view === S.view ? 'page' : 'false'));
  const a = document.activeElement;
  const id = a && a.id && $('#main').contains(a) ? a.id : null;
  let sel = null; try { sel = id && a.selectionStart != null ? [a.selectionStart, a.selectionEnd] : null; } catch { /* */ }
  $('#main').innerHTML = { library: viewLibrary, search: viewSearch, add: viewAdd, settings: viewSettings }[S.view]();
  if (id) { const n = document.getElementById(id); if (n) { n.focus({ preventScroll: true }); try { if (sel) n.setSelectionRange(...sel); } catch { /* */ } } }
  updateLive(true);
  if (S.view === 'settings') fillStorage();
}

function go(view) { S.view = view; render(); window.scrollTo(0, 0); }

// ----- Libreria -----
function filteredBooks() {
  const q = fold(S.libQ.trim());
  return S.books.filter((b) => (S.libLang === 'all' || (b.lang || '') === S.libLang) &&
    (S.libEra === 'all' || eraOf(b.year) === S.libEra) &&
    (!q || fold(`${b.title} ${b.author}`).includes(q)));
}

const CLOUD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.1 9.6 4.2 4.2 0 0 0 7 18z"/></svg>';
function coverHtml(b, online = false) {
  return `<div class="cover" style="background:${coverColor(b.id)}"><span class="t">${h(b.title)}</span><span class="tag">${h(b.lang || '?')}</span>${online ? `<span class="cloud" title="${t('store.online')}">${CLOUD}</span>` : ''}</div>`;
}

function viewLibrary() {
  if (!S.books.length) {
    return `<div class="head"><div><h1>${t('app.title')}</h1><p class="sub">${t('lib.none')}</p></div></div>
    <div class="empty card"><h2>${t('lib.emptyTitle')}</h2>
      <p>${t(S.proxy ? 'lib.emptyText' : 'lib.emptyTextStatic')}</p>
      <div class="row" style="justify-content:center;margin-top:12px">
        <button class="btn primary" data-action="goto-add" data-tab="link">${t('lib.addLink')}</button>
        <button class="btn" data-action="goto-add" data-tab="file">${t('lib.addFile')}</button>
      </div></div>`;
  }
  const langs = {}; S.books.forEach((b) => { langs[b.lang || ''] = (langs[b.lang || ''] || 0) + 1; });
  const eras = {}; S.books.forEach((b) => { const e = eraOf(b.year); eras[e] = (eras[e] || 0) + 1; });
  const list = filteredBooks();
  const atlas = S.libMode === 'time';
  const langChips = ['all', ...Object.keys(langs).sort((a, b) => langs[b] - langs[a])].map((l) =>
    `<button class="chip" data-action="lib-lang" data-v="${h(l)}" aria-pressed="${S.libLang === l}" ${l !== 'all' ? `title="${h(langLabel(l))}"` : ''}>${atlas && l !== 'all' ? `<span class="dot" style="background:${langColor(l)}"></span>` : ''}${l === 'all' ? t('lib.allLangs') : h(l ? l.toUpperCase() : '?')}${l === 'all' ? '' : ` <span class="muted" style="color:inherit;opacity:.75">${langs[l]}</span>`}</button>`).join('');
  const eraChips = ['all', ...ERA_ORDER.filter((e) => eras[e])].map((e) =>
    `<button class="chip" data-action="lib-era" data-v="${e}" aria-pressed="${S.libEra === e}">${e === 'all' ? t('lib.allYears') : eraLabel(e)}</button>`).join('');
  const nLangs = Object.keys(langs).filter(Boolean).length;
  return `<div class="head">
      <div><h1>${t('app.title')}</h1><p class="sub">${t('n.books', { n: S.books.length })} · ${t('n.langs', { n: nLangs })}</p></div>
      <div class="row">
        <div class="seg" role="group" aria-label="${t('lib.view')}">
          <button data-action="lib-mode" data-v="grid" aria-pressed="${!atlas}">${t('lib.grid')}</button>
          <button data-action="lib-mode" data-v="time" aria-pressed="${atlas}">${t('lib.time')}</button>
        </div>
        <button class="icon-btn fill" data-action="goto-add" data-tab="link" aria-label="${t('lib.addBook')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
      </div>
    </div>
    <div class="stack">
      <label class="filterbox"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <span class="sr">${t('lib.filter')}</span><input id="libq" type="search" placeholder="${t('lib.filter')}" value="${h(S.libQ)}"></label>
      <div class="stack" style="gap:6px"><span class="label">${t('lbl.lang')}</span><div class="row">${langChips}</div></div>
      <div class="stack" style="gap:6px"><span class="label">${t('lbl.year')}</span><div class="row">${eraChips}</div></div>
      ${!list.length ? `<p class="muted">${t('lib.noMatch')}</p>` : atlas ? atlasHtml(list) : gridHtml(list)}
    </div>`;
}

function gridHtml(list) {
  const sorted = [...list].sort((a, b) => (a.year ?? 1e9) - (b.year ?? 1e9) || a.title.localeCompare(b.title));
  return `<div class="covers">${sorted.map((b) => {
    const st = stats(b.id);
    const pct = st.total ? Math.round(st.indexed / st.total * 100) : 0;
    return `<button class="book" data-action="open-book" data-id="${b.id}" aria-label="${h(b.title)}${isOnline(b) ? ' · ' + t('store.online') : ''}">${coverHtml(b, isOnline(b))}
      <span class="by">${h(b.author || t('unknownAuthor'))} · ${fmtYear(b.year)}</span>
      ${S.semantic && pct < 100 ? `<span class="idx" data-live="book-idx" data-id="${b.id}">${t('idx.book', { p: pct })}</span>` : ''}</button>`;
  }).join('')}</div>`;
}

function atlasHtml(list) {
  const dated = list.filter((b) => b.year != null && b.year !== '').sort((a, b) => a.year - b.year);
  const undated = list.filter((b) => b.year == null || b.year === '');
  const byC = new Map();
  dated.forEach((b) => { const c = centuryOf(b.year); if (!byC.has(c)) byC.set(c, []); byC.get(c).push(b); });
  const cents = [...byC.keys()].sort((a, b) => a - b);
  const maxN = Math.max(1, ...cents.map((c) => byC.get(c).length));
  const hist = cents.length ? `<div class="card stack" style="gap:8px">
      <span class="small muted" style="font-weight:600">${t('hist.title')}</span>
      <div class="hist">${cents.map((c) => {
        const arr = byC.get(c);
        const segs = {}; arr.forEach((b) => { segs[b.lang || ''] = (segs[b.lang || ''] || 0) + 1; });
        return `<div class="col"><span class="n">${arr.length}</span><div class="bar" style="height:${Math.max(6, arr.length / maxN * 84)}px">${
          Object.entries(segs).map(([l, n]) => `<div style="flex:${n};background:${langColor(l)}" title="${h(langLabel(l))}: ${n}"></div>`).join('')}</div></div>`;
      }).join('')}</div>
      <div class="hist-labels">${cents.map((c) => `<span>${roman(Math.abs(c))}${c < 0 ? ' ' + t('bc') : ''}</span>`).join('')}</div>
    </div>` : '';
  let lastC = null;
  const row = (b) => `<button class="tl" data-action="open-book" data-id="${b.id}">
      <span class="y">${fmtYear(b.year)}</span>
      <span class="rail"><span class="dot" style="background:${langColor(b.lang)}"></span><span class="ln"></span></span>
      <span class="info"><b>${h(b.title)}</b><span>${h(b.author || t('unknownAuthor'))} · ${h(langLabel(b.lang))}</span></span></button>`;
  const rows = dated.map((b) => {
    const c = centuryOf(b.year);
    const head = c !== lastC ? `<div class="decade">${h(centuryName(c, roman))}</div>` : '';
    lastC = c;
    return head + row(b);
  }).join('') + (undated.length ? `<div class="decade">${t('unknownYear')}</div>${undated.map(row).join('')}` : '');
  return hist + `<div class="timeline">${rows}</div>`;
}

// ----- Cerca -----
function sensInfo(s) {
  const k = s < 15 ? 0 : s < 45 ? 1 : s < 75 ? 2 : 3;
  return [t('sens.' + k), t('sens.h' + k)];
}

function viewSearch() {
  const [name, hint] = sensInfo(S.sens);
  const langs = [...new Set(S.books.map((b) => b.lang || ''))];
  const sb = S.sBook && bookById(S.sBook);
  const filtersOn = S.sLang !== 'all' || S.yFrom || S.yTo;
  return `<div class="head"><div><h1>${t('nav.search')}</h1><p class="sub">${t('search.sub', { books: t('n.books', { n: S.books.length }), paras: t('n.paras', { n: S.chunks.length }) })}</p></div></div>
  <div class="search-layout">
    <div class="controls stack">
      <form class="searchbox" data-form="search" role="search">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <label class="sr" for="q">${t('search.label')}</label>
        <input id="q" type="search" enterkeyhint="search" autocomplete="off" placeholder="${h(t('search.ph'))}" value="${h(S.q)}">
        <button class="icon-btn fill" aria-label="${t('search.go')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
      </form>
      <div class="card stack" style="gap:10px">
        <div class="row" style="justify-content:space-between"><label for="sens" style="font-weight:600">${t('sens')}</label><span id="sens-name" style="color:var(--accent);font-weight:600;font-size:14px">${name} · ${S.sens}</span></div>
        <input id="sens" type="range" min="0" max="100" step="5" value="${S.sens}" aria-describedby="sens-hint">
        <div class="row small muted" style="justify-content:space-between;margin-top:-6px"><span>${t('sens.0')}</span><span>${t('sens.3')}</span></div>
        <p id="sens-hint" class="small muted" style="margin:0">${hint}</p>
        <div class="row" style="justify-content:space-between;border-top:1px solid #EEEEE8;padding-top:10px">
          <span style="font-weight:600">${t('max')}</span>
          <div class="stepper"><button data-action="max" data-d="-5" aria-label="${t('less')}">−</button><output>${S.max}</output><button data-action="max" data-d="5" aria-label="${t('more')}">+</button></div>
        </div>
        <details id="filters" style="border-top:1px solid #EEEEE8;padding-top:10px" ${S.filtersOpen ?? (innerWidth >= 900 || filtersOn) ? 'open' : ''}>
        <summary style="font-weight:600;cursor:pointer;min-height:28px">${t('filters')}${filtersOn ? ' ' + t('active') : ''}</summary>
        <div class="grid2" style="margin-top:10px">
          <label class="field" style="grid-column:1 / -1">${t('lbl.lang')}
            <select id="slang"><option value="all">${t('allLangs')}</option>${langs.map((l) => `<option value="${h(l)}" ${S.sLang === l ? 'selected' : ''}>${h(langLabel(l))}</option>`).join('')}</select></label>
          <label class="field">${t('yFrom')}<input id="yfrom" type="number" inputmode="numeric" placeholder="${t('eg', { x: 1800 })}" value="${h(S.yFrom)}"></label>
          <label class="field">${t('yTo')}<input id="yto" type="number" inputmode="numeric" placeholder="${t('eg', { x: 1950 })}" value="${h(S.yTo)}"></label>
        </div>
        </details>
        ${sb ? `<div class="row"><span class="chip" aria-pressed="true">${t('onlyIn', { t: h(sb.title) })}</span><button class="btn" style="height:34px" data-action="clear-book">${t('wholeLib')}</button></div>` : ''}
      </div>
      ${S.semantic ? `<p class="small muted" style="margin:0" data-live="search-note"></p>` : `<p class="small muted" style="margin:0">${t('semOff')}</p>`}
    </div>
    <div>${resultsHtml()}</div>
  </div>`;
}

function resultsHtml() {
  if (S.searching) return `<p class="muted">${t('searching')}</p>`;
  const r = S.result;
  if (!r) {
    return S.books.length ? `<div class="empty"><h2>${t('start.title')}</h2><p>${t('start.text')}</p></div>`
      : `<div class="empty"><h2>${t('nobooks.title')}</h2><p><button class="btn primary" data-action="goto-add" data-tab="link">${t('addFirst')}</button></p></div>`;
  }
  if (!r.items.length) {
    return `<div class="empty"><h2>${t('nores.title')}</h2><p>${S.sens < 75 ? t('nores.raise') : t('nores.other')}${S.sLang !== 'all' || S.yFrom || S.yTo || S.sBook ? t('nores.filters') : ''}.</p></div>`;
  }
  const groups = new Map();
  for (const it of r.items) { if (!groups.has(it.c.bookId)) groups.set(it.c.bookId, []); groups.get(it.c.bookId).push(it); }
  const head = `<p class="small" style="margin:0 0 12px;color:var(--ink2)">${t('res.showing', { shown: num(r.items.length), total: t('n.passages', { n: r.total }), books: t('n.books', { n: groups.size }) })}</p>`;
  return head + `<div class="results">${[...groups.entries()].map(([bid, its]) => {
    const b = bookById(bid) || { title: '?', lang: '', year: null };
    return `<section class="group"><header><h3>${h(b.title)}</h3><span>${h((b.lang || '?').toUpperCase())} · ${fmtYear(b.year)}</span></header>
      ${its.map((it) => {
        const pct = Math.round(it.score * 100);
        return `<button class="passage" data-action="open-passage" data-id="${bid}" data-i="${it.c.i}">
          <p>${highlight(it.c.text, r.pq, 420)}</p>
          <span class="meta"><span>${h(b.author || '')}${it.c.loc ? ' · ' + h(it.c.loc) : ''}</span><span>${r.pq.literal ? `<b>${t('exact')}</b>` : `<span class="scorebar"><i style="width:${pct}%"></i></span><b>${pct}%</b>`}</span></span>
        </button>`;
      }).join('')}</section>`;
  }).join('')}</div>`;
}

let searchSeq = 0;
async function runSearch() {
  const q = S.q.trim();
  const my = ++searchSeq;
  if (!q) { S.result = null; render(); return; }
  let qvec = null;
  if (S.semantic && S.sens >= 15 && S.chunks.some((c) => c.vec)) {
    qvec = qvecCache.get(q);
    if (!qvec) {
      S.searching = true; render();
      try { const [v] = await embedder.embed([q], 'query'); qvec = Float32Array.from(v); qvecCache.set(q, qvec); }
      catch (e) { toast(t('semFail', { e: e.message })); }
    }
  }
  if (my !== searchSeq) return;
  const books = new Map(S.books.map((b) => [b.id, b]));
  const yf = S.yFrom === '' ? null : Number(S.yFrom), yt = S.yTo === '' ? null : Number(S.yTo);
  const filter = (c) => {
    const b = books.get(c.bookId);
    if (!b) return false;
    if (S.sBook && c.bookId !== S.sBook) return false;
    if (S.sLang !== 'all' && (b.lang || '') !== S.sLang) return false;
    if (yf != null && (b.year == null || b.year < yf)) return false;
    if (yt != null && (b.year == null || b.year > yt)) return false;
    return true;
  };
  S.result = search(q, S.chunks, { sens: S.sens, max: S.max, filter, qvec });
  S.searching = false;
  render();
}

// ----- Aggiungi -----
function viewAdd() {
  const d = S.draft;
  const dup = d && d.meta.source && S.books.find((b) => b.source === d.meta.source);
  return `<div class="head"><div><h1>${t('add.title')}</h1><p class="sub">${t('add.sub')}</p></div></div>
  <div class="stack" style="max-width:620px">
    <div class="seg" role="group" aria-label="${t('add.origin')}" style="width:100%">
      <button data-action="add-tab" data-v="link" aria-pressed="${S.addTab === 'link'}">${t('add.link')}</button>
      <button data-action="add-tab" data-v="file" aria-pressed="${S.addTab === 'file'}">${t('add.file')}</button>
    </div>
    ${S.addTab === 'link' ? `
    <form class="stack" data-form="link" style="gap:10px">
      <label class="field">${t('add.paste')}
        <input id="url" type="url" inputmode="url" autocomplete="off" placeholder="https://www.gutenberg.org/ebooks/…" value="${h(S.addUrl)}" ${S.busy ? 'disabled' : ''}></label>
      <button class="btn primary big" ${S.busy ? 'disabled' : ''}>${t('add.analyze')}</button>
    </form>
    <div class="sources"><span>PDF</span><span>EPUB</span><span>TXT</span>${S.proxy ? `<span>Project Gutenberg</span><span>Internet Archive</span><span>Liber Liber</span><span>Wikisource</span><span>${t('add.web')}</span>` : `<span>Internet Archive</span>`}</div>
    ${!S.proxy ? `<p class="small muted" style="margin:0">${t('add.noProxy')}</p>` : ''}
    ${S.proxy && !S.books.length && !d ? `<div class="stack" style="gap:4px"><span class="label">${t('add.try')}</span>${EXAMPLES.map(([x, u]) => `<button class="btn" style="justify-content:flex-start" data-action="example" data-url="${u}">${h(x)}</button>`).join('')}</div>` : ''}` : `
    <label class="btn primary big" for="file" ${S.busy ? 'aria-disabled="true"' : ''}>${t('add.choose')}</label>
    <input id="file" class="sr" type="file" multiple accept=".pdf,.epub,.txt,.md,.html,.htm,application/pdf,application/epub+zip,text/plain">
    <p class="small muted" style="margin:0">${t('add.fileHint')}</p>`}
    <p class="small" data-live="step" style="margin:0;font-weight:600;color:var(--accent)">${h(S.addStep)}</p>
    ${S.addError ? `<p class="error" role="alert">${h(S.addError)}</p>` : ''}
    ${d ? `<form class="card stack" data-form="draft">
      <div class="draft">${coverHtml({ id: d.meta.title, title: d.meta.title, lang: d.meta.lang })}
        <div class="stack" style="gap:3px">
          <span class="ok">${t('add.extracted', { paras: t('n.paras', { n: d.chunks.length }) })}</span>
          <span class="small muted">${h(d.meta.sourceName || d.fileName || '')}</span>
          ${dup ? `<span class="error small">${t('add.dup', { t: h(dup.title) })}</span>` : ''}
          <span class="small muted">${t('add.check')}</span>
        </div></div>
      <label class="field">${t('lbl.title')}<input name="title" required value="${h(d.meta.title)}"></label>
      <label class="field">${t('lbl.author')}<input name="author" value="${h(d.meta.author)}"></label>
      <div class="grid2">
        <label class="field">${t('lbl.lang')}<select name="lang">${langOptions(d.meta.lang)}</select></label>
        <label class="field">${t('lbl.year')}<input name="year" type="number" inputmode="numeric" placeholder="${t('eg', { x: 1854 })}" value="${h(d.meta.year ?? '')}"></label>
      </div>
      ${d.meta.source && d.blob ? `<fieldset class="store">
        <legend>${t('store.label')}</legend>
        <label><input type="radio" name="store" value="online" ${S.defaultStore === 'online' ? 'checked' : ''}><span><b>${t('store.online')}</b><br><span class="small muted">${t('store.onlineHint', { size: fmtSize(indexSize(d.chunks)) })}</span></span></label>
        <label><input type="radio" name="store" value="local" ${S.defaultStore === 'local' ? 'checked' : ''}><span><b>${t('store.local')}</b><br><span class="small muted">${t('store.localHint', { size: fmtSize(d.blob.size) })}</span></span></label>
      </fieldset>` : ''}
      <details class="small"><summary>${t('add.preview')}</summary><p style="font-family:var(--serif);white-space:pre-line">${h(d.chunks.slice(0, 3).map((c) => c.text).join('\n\n').slice(0, 900))}</p></details>
      <button class="btn primary big">${t('add.save')}</button>
      <button type="button" class="btn" data-action="cancel-draft">${t('cancel')}</button>
    </form>` : ''}
  </div>`;
}

function makeDraft(res) {
  const chunks = chunkSections(res.sections);
  if (!chunks.length) throw new Error(t('add.noParas'));
  S.draft = { meta: res.meta, chunks, blob: res.blob, fileName: res.fileName };
}

async function analyzeLink() {
  const url = S.addUrl.trim();
  if (!url) return;
  S.addError = ''; S.draft = null; S.busy = true; S.addStep = t('add.analyzing'); render();
  try {
    const res = await importFromLink(url, (step) => { S.addStep = step; updateLive(true); });
    S.addStep = t('add.splitting'); updateLive(true);
    makeDraft(res);
  } catch (e) { S.addError = e.message || String(e); }
  S.busy = false; S.addStep = ''; render();
}

async function saveBook(meta, chunks, blob, fileName, keepFile = true) {
  const id = newId();
  const y = meta.year === '' || meta.year == null ? null : Number(meta.year);
  const book = {
    id, title: meta.title || t('untitled'), author: meta.author || '', lang: meta.lang || '',
    year: Number.isFinite(y) ? y : null, source: meta.source || '', sourceName: meta.sourceName || '',
    fileName: fileName || '', added: Date.now()
  };
  const list = chunks.map((c, i) => ({ bookId: id, i, text: c.text, loc: c.loc, page: c.page }));
  await db.putBook(book);
  await db.putChunks(list);
  if (keepFile && blob && blob.size < 150 * 1024 * 1024) {
    try { await db.putFile(id, blob, fileName); S.files.set(id, blob.size); } catch { /* spazio esaurito: resta online */ }
  }
  S.books.push(book);
  addChunksToMemory(list);
  navigator.storage?.persist?.().catch(() => {});
  indexLoop();
  return book;
}

async function saveDraft(form) {
  const d = S.draft;
  const fd = new FormData(form);
  const meta = { ...d.meta, title: fd.get('title').trim(), author: fd.get('author').trim(), lang: fd.get('lang'), year: fd.get('year') };
  const keep = !d.meta.source || (fd.get('store') || S.defaultStore) === 'local';
  const b = await saveBook(meta, d.chunks, d.blob, d.fileName, keep);
  S.draft = null; S.addUrl = '';
  toast(t('add.added', { t: b.title }));
  S.libLang = 'all'; S.libEra = 'all';
  go('library');
}

async function importFiles(files) {
  if (!files.length) return;
  S.addError = ''; S.draft = null; S.busy = true;
  const errors = [];
  let added = 0;
  for (const [k, f] of [...files].entries()) {
    S.addStep = files.length > 1 ? t('add.readingN', { name: f.name, k: k + 1, n: files.length }) : t('add.reading', { name: f.name });
    render();
    try {
      const res = await fromBlob(f, f.name);
      if (files.length === 1) { makeDraft(res); }
      else { const ch = chunkSections(res.sections); await saveBook(res.meta, ch, f, f.name); added++; }
    } catch (e) { errors.push(`${f.name}: ${e.message || e}`); }
  }
  S.busy = false; S.addStep = '';
  if (errors.length) S.addError = errors.join(' · ');
  if (added) toast(t('add.addedN', { n: added }));
  render();
}

// ----- Impostazioni -----
function viewSettings() {
  return `<div class="head"><div><h1>${t('set.title')}</h1></div></div>
  <div class="stack" style="max-width:620px">
    <section class="card stack">
      <label class="field" for="uilang" style="font-size:15px;color:var(--ink)">${t('set.uiLang')}
        <select id="uilang">${Object.entries(UI_LANGS).map(([k, v]) => `<option value="${k}" lang="${k}" ${uiLang() === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
    </section>
    <section class="card stack">
      <label class="switch"><span><b>${t('set.sem')}</b><br><span class="small muted">${t('set.semHint')}</span></span>
        <input id="semantic" type="checkbox" ${S.semantic ? 'checked' : ''}></label>
      ${S.semantic ? `<div class="stack" style="gap:6px">
        <span class="small" data-live="model"></span>
        <div class="progress" aria-hidden="true"><div data-live="index-bar" style="width:0"></div></div>
        <span class="small muted" data-live="index"></span>
      </div>` : ''}
    </section>
    <section class="card stack">
      <h2>${t('set.space')}</h2>
      <p class="small muted" style="margin:0" id="storage">${t('n.books', { n: S.books.length })} · ${t('n.paras', { n: S.chunks.length })}</p>
      <label class="field">${t('set.defaultStore')}
        <select id="defstore"><option value="online" ${S.defaultStore === 'online' ? 'selected' : ''}>${t('store.online')}</option><option value="local" ${S.defaultStore === 'local' ? 'selected' : ''}>${t('store.local')}</option></select></label>
      <p class="small muted" style="margin:0">${t('set.filesInfo', { n: S.files.size, size: fmtSize([...S.files.values()].reduce((a, v) => a + v, 0)) })}</p>
      ${S.books.some((b) => b.source && S.files.has(b.id)) ? `<button class="btn" data-action="free-all">${t('set.freeAll')}</button>` : ''}
      <p class="small muted" style="margin:0">${t('set.backupInfo')}</p>
      <div class="row">
        <button class="btn" data-action="export">${t('set.export')}</button>
        <label class="btn" for="import">${t('set.import')}</label>
        <input id="import" class="sr" type="file" accept=".json,application/json">
      </div>
    </section>
    <section class="card stack">
      <h2>${t('set.danger')}</h2>
      <button class="btn danger" data-action="delete-all" ${S.books.length ? '' : 'disabled'}>${t('set.deleteAll')}</button>
    </section>
  </div>`;
}

async function fillStorage() {
  const el = $('#storage');
  if (!el || !navigator.storage?.estimate) return;
  const { usage } = await navigator.storage.estimate();
  if (el.isConnected) el.textContent = `${t('n.books', { n: S.books.length })} · ${t('n.paras', { n: S.chunks.length })} · ${t('set.used', { mb: num(Math.round(usage / 1048576)) })}`;
}

async function exportBackup() {
  const data = { app: 'libreria-personale', version: 1, exported: new Date().toISOString(), books: S.books, chunks: S.chunks.map((c) => ({ bookId: c.bookId, i: c.i, text: c.text, loc: c.loc, page: c.page })) };
  const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url; a.download = `library-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

async function importBackup(file) {
  try {
    const data = JSON.parse(await file.text());
    if (data.app !== 'libreria-personale') throw new Error(t('set.notBackup'));
    const have = new Set(S.books.map((b) => b.id));
    const books = data.books.filter((b) => !have.has(b.id));
    const ids = new Set(books.map((b) => b.id));
    const chunks = data.chunks.filter((c) => ids.has(c.bookId));
    for (const b of books) await db.putBook(b);
    await db.putChunks(chunks);
    S.books.push(...books);
    addChunksToMemory(chunks);
    toast(t('set.imported', { n: books.length }));
    render(); indexLoop();
  } catch (e) { toast(t('set.importFail', { e: e.message })); }
}

async function downloadBook(id, btn) {
  const b = bookById(id);
  if (!b?.source) return;
  if (btn) { btn.disabled = true; btn.textContent = t('book.downloading'); }
  try {
    const res = await importFromLink(b.source);
    await db.putFile(id, res.blob, res.fileName);
    S.files.set(id, res.blob.size);
    toast(t('book.downloaded'));
  } catch (e) { toast(t('imp.failed') + ': ' + (e.message || e)); }
  if (!$('#sheet').hidden) openBook(id);
  render();
}

// ---------- pannelli ----------
function openSheet(html) {
  $('#sheet-body').innerHTML = html;
  $('#sheet').hidden = false;
  document.body.style.overflow = 'hidden';
  $('.sheet-panel').scrollTop = 0;
  $('.sheet-close').focus();
}
function closeSheet() { $('#sheet').hidden = true; document.body.style.overflow = ''; }

function openBook(id) {
  const b = bookById(id);
  if (!b) return;
  const st = stats(id);
  openSheet(`<h2 id="sheet-title" style="margin-bottom:14px">${t('book.details')}</h2>
    <div class="stack">
      <div class="draft">${coverHtml(b)}<div class="stack" style="gap:3px">
        <span class="small muted">${t('n.paras', { n: st.total })}${S.semantic ? ' · ' + t('book.indexed', { p: st.total ? Math.round(st.indexed / st.total * 100) : 0 }) : ''}</span>
        ${b.sourceName ? `<span class="small muted">${t('book.from', { s: h(b.sourceName) })}</span>` : ''}
        <span class="small muted">${t('book.addedOn', { d: date(b.added) })}</span>
        <span class="small" style="display:flex;gap:6px;align-items:center">${isOnline(b) ? CLOUD.replace('<svg', '<svg style="width:16px;height:16px"') + t('book.isOnline', { size: fmtSize(indexSize(S.byBook.get(id) || [])) }) : t('book.isLocal', { size: fmtSize(S.files.get(id)) })}</span>
      </div></div>
      <form class="stack" data-form="book" data-id="${b.id}" style="gap:10px">
        <label class="field">${t('lbl.title')}<input name="title" required value="${h(b.title)}"></label>
        <label class="field">${t('lbl.author')}<input name="author" value="${h(b.author)}"></label>
        <div class="grid2">
          <label class="field">${t('lbl.lang')}<select name="lang">${langOptions(b.lang)}</select></label>
          <label class="field">${t('lbl.year')}<input name="year" type="number" inputmode="numeric" value="${h(b.year ?? '')}"></label>
        </div>
        <button class="btn primary">${t('book.save')}</button>
      </form>
      <div class="row">
        <button class="btn" data-action="search-in-book" data-id="${b.id}">${t('book.searchIn')}</button>
        <button class="btn" data-action="open-file" data-id="${b.id}">${isOnline(b) ? t('book.openOnline') : t('book.open')}</button>
        ${b.source && !isOnline(b) ? `<a class="btn" href="${h(b.source)}" target="_blank" rel="noopener">${t('book.source')}</a>` : ''}
      </div>
      ${b.source ? (isOnline(b) ? `<button class="btn" data-action="download-book" data-id="${b.id}">${t('book.download')}</button>`
        : `<button class="btn" data-action="free-book" data-id="${b.id}">${t('book.free')}</button>`) : ''}
      <button class="btn danger" data-action="delete-book" data-id="${b.id}">${t('book.delete')}</button>
    </div>`);
}

function openPassage(bookId, i) {
  const b = bookById(bookId);
  const arr = S.byBook.get(bookId) || [];
  const k = arr.findIndex((c) => c.i === i);
  if (!b || k < 0) return;
  const c = arr[k];
  const pq = S.result?.pq || { termRes: [], phraseRe: null };
  const prev = arr[k - 1], next = arr[k + 1];
  openSheet(`<h2 id="sheet-title" style="font:600 20px var(--serif);padding-right:40px">${h(b.title)}</h2>
    <p class="small muted" style="margin:4px 0 16px">${h(b.author)} · ${fmtYear(b.year)}${c.loc ? ' · ' + h(c.loc) : ''}</p>
    <div class="context">
      ${prev ? `<p class="dim">${h(prev.text)}</p>` : ''}
      <p>${highlight(c.text, pq)}</p>
      ${next ? `<p class="dim">${h(next.text)}</p>` : ''}
    </div>
    <div class="row">
      <button class="btn" data-action="open-passage" data-id="${bookId}" data-i="${prev ? prev.i : i}" ${prev ? '' : 'disabled'}>${t('prev')}</button>
      <button class="btn" data-action="open-passage" data-id="${bookId}" data-i="${next ? next.i : i}" ${next ? '' : 'disabled'}>${t('next')}</button>
      <button class="btn" data-action="open-file" data-id="${bookId}" data-page="${c.page || ''}">${isOnline(b) ? t('book.openOnline') : c.page ? t('book.openAt', { p: c.page }) : t('book.open')}</button>
      <button class="btn" data-action="open-book" data-id="${bookId}">${t('book.detailsBtn')}</button>
    </div>`);
}

async function openFile(id, page) {
  const b = bookById(id);
  if (!S.files.has(id)) { // libro online: apre il sito (i PDF alla pagina giusta)
    if (b?.source) window.open(pdfLink(b, page), '_blank', 'noopener'); else toast(t('book.noFile'));
    return;
  }
  const w = window.open('', '_blank');
  const f = await db.file(id);
  if (!f) { w?.close(); toast(t('book.noFile')); return; }
  const url = URL.createObjectURL(f.blob) + (page ? `#page=${page}` : '');
  if (w) w.location.href = url; else location.href = url;
}

// ---------- indicizzazione per concetti (in background) ----------
let lastLive = 0;
function updateLive(force) {
  const now = Date.now();
  if (!force && now - lastLive < 400) { clearTimeout(updateLive.t); updateLive.t = setTimeout(() => updateLive(true), 450); return; }
  lastLive = now;
  const tot = S.chunks.length;
  let idx = 0; for (const c of S.chunks) if (c.vec) idx++;
  const pct = tot ? Math.round(idx / tot * 100) : 0;
  const m = S.model;
  const dl = m.total ? Math.round(m.loaded / m.total * 100) : 0;
  const modelText = !S.semantic ? '' : m.state === 'error' ? t('model.error', { e: m.error }) :
    m.state === 'loading' ? t('model.loading', { p: dl }) : m.state === 'ready' ? t('model.ready') : t('model.idle');
  document.querySelectorAll('[data-live="model"]').forEach((e) => { e.textContent = modelText; });
  document.querySelectorAll('[data-live="index"]').forEach((e) => { e.textContent = tot ? t('idx.status', { idx: num(idx), tot: num(tot), p: pct }) + (S.indexing ? t('idx.running') : '') : t('idx.none'); });
  document.querySelectorAll('[data-live="index-bar"]').forEach((e) => { e.style.width = pct + '%'; });
  document.querySelectorAll('[data-live="search-note"]').forEach((e) => {
    e.textContent = !tot ? '' : m.state === 'loading' ? t('note.loading', { p: dl }) : pct < 100 ? t('note.partial', { p: pct }) : t('note.full');
  });
  document.querySelectorAll('[data-live="book-idx"]').forEach((e) => {
    const st = stats(e.dataset.id); const p = st.total ? Math.round(st.indexed / st.total * 100) : 0;
    e.textContent = p >= 100 ? t('idx.ready') : t('idx.book', { p });
  });
  document.querySelectorAll('[data-live="step"]').forEach((e) => { e.textContent = S.addStep; });
}

const loads = {};
embedder.onStatus((m) => {
  if (m.type === 'progress') {
    S.model.state = 'loading';
    loads[m.file] = [m.loaded, m.total];
    S.model.loaded = Object.values(loads).reduce((a, v) => a + v[0], 0);
    S.model.total = Object.values(loads).reduce((a, v) => a + v[1], 0);
  } else if (m.type === 'ready') S.model.state = 'ready';
  updateLive();
});

async function indexLoop() {
  if (S.indexing || !S.semantic) return;
  if (!S.chunks.some((c) => !c.vec)) return;
  S.indexing = true; updateLive(true);
  let p = 0;
  try {
    while (S.semantic) {
      const batch = [];
      while (p < S.chunks.length && batch.length < 8) { const c = S.chunks[p++]; if (!c.vec) batch.push(c); }
      if (!batch.length) break;
      const vecs = await embedder.embed(batch.map((c) => c.text.slice(0, 1200)), 'passage');
      batch.forEach((c, k) => { c.vec = quantize(vecs[k]); });
      const alive = batch.filter((c) => S.byBook.has(c.bookId));
      if (alive.length) await db.putChunks(alive.map(persist));
      S.model.state = 'ready';
      updateLive();
    }
  } catch (e) {
    S.model.state = 'error'; S.model.error = e.message || String(e);
  }
  S.indexing = false;
  updateLive(true);
}

// ---------- eventi ----------
document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-view],[data-action]');
  if (!el || el.disabled) return;
  if (el.dataset.view) { closeSheet(); go(el.dataset.view); return; }
  const a = el.dataset.action, id = el.dataset.id;
  switch (a) {
    case 'close-sheet': closeSheet(); break;
    case 'goto-add': S.addTab = el.dataset.tab || 'link'; go('add'); break;
    case 'lib-mode': S.libMode = el.dataset.v; db.setSetting('libMode', S.libMode); render(); break;
    case 'lib-lang': S.libLang = el.dataset.v; render(); break;
    case 'lib-era': S.libEra = el.dataset.v; render(); break;
    case 'open-book': openBook(id); break;
    case 'open-passage': openPassage(id, Number(el.dataset.i)); break;
    case 'open-file': openFile(id, el.dataset.page); break;
    case 'add-tab': S.addTab = el.dataset.v; S.addError = ''; render(); break;
    case 'example': S.addUrl = el.dataset.url; analyzeLink(); break;
    case 'cancel-draft': S.draft = null; render(); break;
    case 'max': S.max = Math.min(200, Math.max(5, S.max + Number(el.dataset.d))); db.setSetting('max', S.max); if (S.q.trim()) runSearch(); else render(); break;
    case 'clear-book': S.sBook = null; runSearch(); break;
    case 'search-in-book': S.sBook = id; closeSheet(); go('search'); if (S.q.trim()) runSearch(); break;
    case 'export': exportBackup(); break;
    case 'download-book': downloadBook(id, el); break;
    case 'free-book': await db.deleteFile(id); S.files.delete(id); toast(t('book.freed')); openBook(id); render(); break;
    case 'free-all': {
      const ids = S.books.filter((b) => b.source && S.files.has(b.id)).map((b) => b.id);
      for (const x of ids) { await db.deleteFile(x); S.files.delete(x); }
      toast(t('set.freedAll', { n: ids.length })); render();
      break;
    }
    case 'delete-book': {
      const b = bookById(id);
      if (!b || !confirm(t('book.confirmDelete', { t: b.title }))) return;
      await db.deleteBook(id);
      S.books = S.books.filter((x) => x.id !== id);
      S.chunks = S.chunks.filter((c) => c.bookId !== id);
      S.byBook.delete(id); S.files.delete(id);
      if (S.sBook === id) S.sBook = null;
      S.result = null;
      closeSheet(); toast(t('book.deleted')); render();
      break;
    }
    case 'delete-all':
      if (!confirm(t('all.confirm'))) return;
      await db.clearAll();
      S.books = []; S.chunks = []; S.byBook = new Map(); S.files = new Map(); S.result = null; S.sBook = null;
      toast(t('all.cleared')); render();
      break;
  }
});

document.addEventListener('submit', async (e) => {
  const f = e.target.closest('[data-form]');
  if (!f) return;
  e.preventDefault();
  const kind = f.dataset.form;
  if (kind === 'search') { $('#q')?.blur(); runSearch(); }
  if (kind === 'link') { S.addUrl = $('#url').value; analyzeLink(); }
  if (kind === 'draft') saveDraft(f);
  if (kind === 'book') {
    const b = bookById(f.dataset.id);
    const fd = new FormData(f);
    const y = fd.get('year') === '' ? null : Number(fd.get('year'));
    Object.assign(b, { title: fd.get('title').trim() || b.title, author: fd.get('author').trim(), lang: fd.get('lang'), year: Number.isFinite(y) ? y : null });
    await db.putBook(b);
    closeSheet(); toast(t('book.saved')); render();
  }
});

let libT;
document.addEventListener('input', (e) => {
  const el = e.target;
  if (el.id === 'libq') { S.libQ = el.value; clearTimeout(libT); libT = setTimeout(render, 150); }
  if (el.id === 'q') S.q = el.value;
  if (el.id === 'url') S.addUrl = el.value;
  if (el.id === 'yfrom') S.yFrom = el.value;
  if (el.id === 'yto') S.yTo = el.value;
  if (el.id === 'sens') {
    S.sens = Number(el.value);
    const [n, hint] = sensInfo(S.sens);
    $('#sens-name').textContent = `${n} · ${S.sens}`;
    $('#sens-hint').textContent = hint;
  }
});

document.addEventListener('change', async (e) => {
  const el = e.target;
  if (el.id === 'uilang') {
    setUiLang(el.value); db.setSetting('uiLang', el.value);
    applyStatic(); render();
    $('#uilang')?.focus();
  }
  if (el.id === 'defstore') { S.defaultStore = el.value; db.setSetting('defaultStore', el.value); }
  if (el.id === 'sens') { db.setSetting('sens', S.sens); if (S.q.trim()) runSearch(); }
  if (el.id === 'slang') { S.sLang = el.value; if (S.q.trim()) runSearch(); }
  if ((el.id === 'yfrom' || el.id === 'yto') && S.q.trim()) runSearch();
  if (el.id === 'file') importFiles(el.files);
  if (el.id === 'import' && el.files[0]) importBackup(el.files[0]);
  if (el.id === 'semantic') {
    S.semantic = el.checked; db.setSetting('semantic', S.semantic);
    qvecCache.clear(); render();
    if (S.semantic) indexLoop();
  }
});

document.addEventListener('toggle', (e) => { if (e.target.id === 'filters') S.filtersOpen = e.target.open; }, true);

document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#sheet').hidden) closeSheet(); });

// ---------- avvio ----------
(async function start() {
  await load();
  // condivisione da altre app (Android): "Condividi → Libreria"
  const p = new URLSearchParams(location.search);
  const shared = [p.get('url'), p.get('text'), p.get('title')].filter(Boolean).join(' ').match(/https?:\/\/\S+/);
  if (shared) { history.replaceState(null, '', location.pathname); S.view = 'add'; S.addTab = 'link'; S.addUrl = shared[0]; analyzeLink(); }
  else render();
  indexLoop();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
    // Alla prima visita (es. su GitHub Pages) la pagina non è ancora "isolata": la ricarico una volta
    // appena il service worker la controlla, così il modello può usare più core.
    if (!self.crossOriginIsolated && !sessionStorage.getItem('coi-reload')) {
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (S.busy) return; // non interrompere un'importazione (l'indicizzazione riprende da sola)
        sessionStorage.setItem('coi-reload', '1');
        location.reload();
      }, { once: true });
      if (navigator.serviceWorker.controller) { sessionStorage.setItem('coi-reload', '1'); if (!S.busy) location.reload(); }
    }
  }
})();

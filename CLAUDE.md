# Book screening — La mia libreria

PWA (Android + iPhone) per una libreria personale di libri con ricerca su tutta la collezione per
**parole e per concetti**. L'utente scrive in italiano: rispondi in italiano.

- Sito: https://rider6n.github.io/Book-screening/ (GitHub Pages, branch `main`, cartella `/docs`;
  ogni push su `main` va online in ~1 minuto).
- Repository pubblico: github.com/Rider6n/Book-screening.

## Lavoro su due computer

L'utente lavora da due PC (privato e lavoro). All'inizio di una sessione fai `git pull`; alla fine,
se ci sono modifiche, proponi commit + push. Non lasciare modifiche solo in locale.

## Struttura

Vanilla JS, moduli ES, **nessun build step e nessuna dipendenza npm**.

- `docs/` — il sito. `app.js` (UI, stato `S`, viste library/search/add/settings, scheda libro),
  `i18n.js` (it/en/es/fr/de; ogni testo visibile passa da `t(key)`: aggiungi la chiave in tutte e
  5 le lingue), `importers.js` (link → testo: Gutenberg, Internet Archive, Liber Liber, Wikisource,
  HTML; file PDF con pdf.js, EPUB con JSZip, TXT; `chunkSections` divide in paragrafi),
  `search.js` (fold accenti, stemming per prefisso, IDF, frase esatta, coseno),
  `embed-worker.js` + `embedder.js` (transformers.js, `Xenova/multilingual-e5-small` q8, prefissi
  `query:`/`passage:`, vettori Int8), `db.js` (IndexedDB: books, chunks, files, settings),
  `sw.js` (cache offline + intestazioni COOP/COEP), `manifest.webmanifest`.
- `server.js` — server locale Node 20+ (`npm start`, porta 5173): serve `docs/` e offre
  `/api/fetch?url=` per scaricare libri dai siti che bloccano CORS (blocca IP privati, max 80 MB).

## Vincoli importanti

- **GitHub Pages non ha server**: `importers.js` prova il download diretto, poi `api/fetch` solo se
  `hasProxy()` è vero. Su Pages Gutenberg/Liber Liber/Wikisource non funzionano (l'app lo dice:
  `imp.blocked`, `add.noProxy`); Internet Archive sì.
- **Percorsi relativi** ovunque (`sw.js`, `icon.svg`, `api/fetch`): il sito vive in `/Book-screening/`.
- **Indicizzazione veloce** = WASM multithread = pagina cross-origin isolated. Su Pages lo fa il
  service worker (aggiunge COOP/COEP) + un solo reload (`coi-reload` in sessionStorage).
  Se cambi file in `docs/`, aumenta `CACHE` in `sw.js` (es. `libreria-v5`).
- I dati stanno solo nel browser (IndexedDB) di ogni dispositivo; backup JSON da Impostazioni.
- Libri «online»: si tiene solo l'indice (testo dei paragrafi + vettori), il file no.
- Ricerca: `score = (1-s)*kw + s*sem`, sem = `(cos-0.76)/0.12`; sensibilità < 15 = frase esatta.

## Verifica

Non ci sono test automatici. Prova nel browser: `npm start` → http://localhost:5173. Per simulare
Pages servi `docs/` statico sotto `/Book-screening/` senza `/api`. Nel pannello browser di Claude i
service worker non si registrano su siti remoti (limite del pannello, non del sito).

## Diritti d'autore

Aggiungi o suggerisci solo libri liberi (pubblico dominio / licenze aperte) o file dell'utente.

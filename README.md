# Book screening — La mia libreria

Libreria personale di libri (PDF, EPUB, TXT, pagine web) con ricerca su tutta la collezione,
**per parole e per concetti**. Si apre nel browser e si installa come app su Android e iPhone (PWA).
Interfaccia in italiano, inglese, spagnolo, francese e tedesco.

**Sito:** <https://rider6n.github.io/Book-screening/>

## Due modi di usarla

| | GitHub Pages (il sito) | Server locale (`npm start`) |
|---|---|---|
| Ricerca per parole e per concetti | ✓ | ✓ |
| Libri da file (PDF, EPUB, TXT, HTML) | ✓ | ✓ |
| Link a Internet Archive, PDF/EPUB su siti che permettono il download diretto | ✓ | ✓ |
| Link a Project Gutenberg, Liber Liber, Wikisource e altri siti | ✗ (scarica il file e usa «Da file») | ✓ |

GitHub Pages pubblica solo pagine fisse: non può far girare lo scaricatore che serve per i siti che
non permettono il download diretto da un'altra pagina. Il server locale invece sì.

### Server locale

Serve [Node.js](https://nodejs.org) 20 o più recente. Nessun pacchetto da installare.

```powershell
npm start
```

Poi apri <http://localhost:5173>.

## Cosa fa

- **Aggiungi**: da link (vedi tabella) o **da file** (anche più file insieme). Titolo, autore, lingua e,
  quando possibile, anno vengono rilevati; si possono correggere.
- **Libreria**: griglia di copertine o vista **Tempo** (istogramma per secolo, colori per lingua,
  linea del tempo). Filtri per lingua e per anno di pubblicazione.
- **Cerca**: in tutti i libri, con
  - **Sensibilità** da *Letterale* (solo la frase esatta) a *Concettuale* (anche paragrafi che esprimono
    la stessa idea con altre parole o in altre lingue);
  - **numero massimo di risultati**;
  - filtri per lingua, anno, singolo libro.
  I risultati sono paragrafi raggruppati per libro, con le parole trovate evidenziate; toccandoli si
  legge il contesto e si apre il file alla pagina giusta (PDF).
- **Online o sul dispositivo**: per i libri presi da link si sceglie se tenere il file sul sito
  (sul dispositivo resta solo l'indice di ricerca: si cerca lo stesso, e il libro si apre online) o
  salvarlo anche sul dispositivo (leggibile offline). Si può cambiare in ogni momento.
- **Backup**: esporta/importa la libreria (Impostazioni), per spostarla su un altro dispositivo.
- **Lingua dell'app**: in Impostazioni. Le traduzioni sono in `docs/i18n.js`.

## Come funziona la ricerca per concetti

Ogni paragrafo viene trasformato in un *embedding* (un vettore che rappresenta il significato) dal modello
multilingue `multilingual-e5-small`, che gira **sul dispositivo** (scaricato una volta, ~120 MB).
L'indicizzazione avviene in background dopo l'aggiunta di un libro; la ricerca per parole funziona subito.

## Dati

Libri, paragrafi e indice sono salvati nel browser (IndexedDB) del dispositivo: non c'è un account e
non vengono inviati altrove. Ogni browser/dispositivo ha la sua libreria (usa il backup per spostarla).

## Sul telefono

Apri il sito e scegli:

- **Android (Chrome)**: menu ⋮ → *Installa app* / *Aggiungi a schermata Home*. Dopo l'installazione
  puoi condividere un link da qualsiasi app verso «Libreria» per aggiungerlo.
- **iPhone (Safari)**: Condividi → *Aggiungi alla schermata Home*.

## File

- `docs/` — il sito (pubblicato da GitHub Pages)
  - `app.js` interfaccia · `i18n.js` traduzioni · `importers.js` estrazione di testo e metadati
  - `search.js` ricerca · `embed-worker.js`, `embedder.js` modello · `db.js` archivio locale
  - `sw.js`, `manifest.webmanifest` installazione come app e uso offline
- `server.js` — server locale + scaricamento dei link (blocca gli indirizzi della rete locale)

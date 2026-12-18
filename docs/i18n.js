// Traduzioni dell'interfaccia. Valori: stringa con {segnaposto}, oppure [singolare, plurale].
export const UI_LANGS = { it: 'Italiano', en: 'English', es: 'Español', fr: 'Français', de: 'Deutsch' };

const D = {
  it: {
    'app.title': 'La mia libreria', 'close': 'Chiudi', 'sections': 'Sezioni',
    'nav.library': 'Libreria', 'nav.search': 'Cerca', 'nav.add': 'Aggiungi', 'nav.settings': 'Impostazioni',
    'n.books': ['{n} libro', '{n} libri'], 'n.langs': ['{n} lingua', '{n} lingue'], 'n.paras': ['{n} paragrafo', '{n} paragrafi'], 'n.passages': ['{n} passaggio', '{n} passaggi'],
    'era.pre1800': 'Prima del 1800', 'era.2000': 'Dal 2000', 'era.none': 'Senza anno',
    'lib.none': 'Nessun libro ancora', 'lib.emptyTitle': 'La tua libreria è vuota',
    'lib.emptyText': 'Aggiungi un libro da un link (Project Gutenberg, Internet Archive, Liber Liber, Wikisource, un PDF online…) o da un file sul dispositivo.',
    'lib.addLink': 'Aggiungi da link', 'lib.addFile': 'Aggiungi da file', 'lib.allLangs': 'Tutte', 'lib.allYears': 'Tutti',
    'lib.view': 'Vista', 'lib.grid': 'Griglia', 'lib.time': 'Tempo', 'lib.addBook': 'Aggiungi libro',
    'lib.filter': 'Filtra per titolo o autore…', 'lib.noMatch': 'Nessun libro con questi filtri.',
    'lbl.lang': 'Lingua', 'lbl.year': 'Anno di pubblicazione', 'lbl.title': 'Titolo', 'lbl.author': 'Autore',
    'unknownAuthor': 'Autore sconosciuto', 'idx.book': 'Indicizzato {p}%', 'idx.ready': 'Pronto per la ricerca',
    'hist.title': 'Libri per secolo di pubblicazione', 'unknownYear': 'Anno sconosciuto',
    'century': '{r} sec.', 'bc': 'a.C.', 'lang.other': 'Altra', 'lang.unknown': 'Lingua ?',
    'search.sub': 'In {books} · {paras}', 'search.label': 'Parole, frase o concetto', 'search.ph': 'es. la via è bella', 'search.go': 'Cerca',
    'sens': 'Sensibilità', 'sens.0': 'Letterale', 'sens.1': 'Precisa', 'sens.2': 'Bilanciata', 'sens.3': 'Concettuale',
    'sens.h0': 'Solo la frase esatta (maiuscole e accenti non contano).',
    'sens.h1': 'Paragrafi che contengono le tue parole, anche con piccole varianti (bella/bello).',
    'sens.h2': 'Parole e significato insieme.',
    'sens.h3': 'Anche paragrafi che esprimono la stessa idea con altre parole o in altre lingue.',
    'max': 'Risultati massimi', 'less': 'Meno risultati', 'more': 'Più risultati',
    'filters': 'Filtri: lingua e anno', 'active': '(attivi)', 'allLangs': 'Tutte le lingue', 'yFrom': 'Anno dal', 'yTo': 'al', 'eg': 'es. {x}',
    'onlyIn': 'Solo in: {t}', 'wholeLib': 'Tutta la libreria', 'semOff': 'La ricerca per concetti è spenta (Impostazioni): uso solo le parole.',
    'searching': 'Cerco…', 'start.title': 'Cerca in tutti i tuoi libri',
    'start.text': "Scrivi una parola, una frase o un'idea. Con la sensibilità decidi se vuoi la frase esatta o anche passaggi che esprimono lo stesso concetto.",
    'nobooks.title': 'Nessun libro da cercare', 'addFirst': 'Aggiungi il primo libro',
    'nores.title': 'Nessun passaggio trovato', 'nores.raise': 'Prova ad alzare la sensibilità verso «Concettuale»', 'nores.other': 'Prova con altre parole', 'nores.filters': ' o a togliere i filtri',
    'res.showing': 'Mostro <b>{shown}</b> di {total} in {books}', 'exact': 'frase esatta', 'semFail': 'Ricerca per concetti non disponibile: {e}',
    'add.title': 'Aggiungi un libro', 'add.sub': 'Da un link o da un file: il testo viene estratto e reso cercabile.',
    'add.origin': 'Origine', 'add.link': 'Da link', 'add.file': 'Da file', 'add.paste': "Incolla l'indirizzo", 'add.analyze': 'Analizza il link',
    'add.web': 'Pagine web', 'add.try': 'Per provare', 'add.choose': 'Scegli uno o più file',
    'add.fileHint': 'PDF (con testo selezionabile), EPUB, TXT, HTML. Con più file, i libri vengono aggiunti subito con i dati rilevati: potrai correggerli dopo.',
    'add.extracted': '✓ Testo estratto: {paras}', 'add.dup': 'Hai già aggiunto questo link («{t}»).', 'add.check': 'Controlla i dati: lingua e anno servono per ordinare e filtrare.',
    'add.preview': 'Anteprima del testo', 'add.save': 'Aggiungi alla libreria', 'cancel': 'Annulla',
    'add.noParas': 'Non ho trovato paragrafi di testo.', 'add.analyzing': 'Analizzo il link…', 'add.splitting': 'Divido il testo in paragrafi…',
    'add.reading': 'Leggo {name}…', 'add.readingN': 'Leggo {name} ({k} di {n})…', 'add.added': '«{t}» aggiunto alla libreria', 'add.addedN': ['{n} libro aggiunto', '{n} libri aggiunti'], 'untitled': 'Senza titolo',
    'set.title': 'Impostazioni', 'set.uiLang': "Lingua dell'app", 'set.sem': 'Ricerca per concetti',
    'set.semHint': 'Capisce il significato delle frasi, anche in lingue diverse. Usa un modello che gira sul dispositivo (~120 MB, scaricato una sola volta). I testi non lasciano il dispositivo.',
    'set.space': 'Spazio', 'set.used': '{mb} MB usati', 'set.backupInfo': 'I libri sono salvati solo su questo dispositivo e in questo browser. Usa il backup per spostarli su un altro dispositivo.',
    'set.export': 'Esporta backup', 'set.import': 'Importa backup', 'set.danger': 'Zona pericolosa', 'set.deleteAll': 'Elimina tutta la libreria',
    'set.notBackup': 'Non è un backup di questa app', 'set.imported': ['{n} libro importato', '{n} libri importati'], 'set.importFail': 'Importazione non riuscita: {e}',
    'book.details': 'Dettagli del libro', 'book.indexed': 'indicizzati {p}%', 'book.from': 'Da {s}', 'book.addedOn': 'Aggiunto il {d}',
    'book.save': 'Salva modifiche', 'book.searchIn': 'Cerca in questo libro', 'book.open': 'Apri il file', 'book.openAt': 'Apri il file a p. {p}',
    'book.source': 'Link originale', 'book.delete': 'Elimina dalla libreria',
    'book.confirmDelete': 'Eliminare «{t}» dalla libreria? Il libro e il suo indice verranno cancellati da questo dispositivo.',
    'book.deleted': 'Libro eliminato', 'book.saved': 'Modifiche salvate', 'prev': '← Prima', 'next': 'Dopo →', 'book.detailsBtn': 'Dettagli libro',
    'book.noFile': 'File originale non disponibile',
    'all.confirm': "Eliminare TUTTI i libri da questo dispositivo? L'operazione non si può annullare (a meno che tu abbia un backup).", 'all.cleared': 'Libreria svuotata',
    'model.error': 'Errore del modello: {e}', 'model.loading': 'Scarico il modello… {p}%', 'model.ready': 'Modello pronto', 'model.idle': 'Il modello verrà scaricato alla prima indicizzazione',
    'idx.status': '{idx} di {tot} paragrafi indicizzati ({p}%)', 'idx.running': ' · in corso…', 'idx.none': 'Nessun paragrafo da indicizzare',
    'note.loading': 'Preparo la ricerca per concetti: scarico il modello ({p}%)…', 'note.partial': 'Ricerca per concetti: {p}% dei paragrafi indicizzati. Le parole funzionano già su tutto.',
    'note.full': 'Ricerca per parole e per concetti attiva su tutta la libreria.',
    'imp.badLink': 'Incolla un link che inizia con http:// o https://', 'imp.gutenberg': 'Scarico il testo da Project Gutenberg…',
    'imp.ia': 'Leggo i dati del libro su Internet Archive…', 'imp.iaNoFile': 'Nessun file di testo, EPUB o PDF in questo elemento di Internet Archive',
    'imp.downloadingFile': 'Scarico {name}…', 'imp.downloading': 'Scarico il link…', 'imp.found': 'Trovato il file del libro, lo scarico…',
    'imp.noText': 'Non ho trovato testo in questo file. Se è un PDF scansionato (solo immagini), serve prima il riconoscimento del testo (OCR).',
    'imp.failed': 'Download non riuscito'
  },
  en: {
    'app.title': 'My library', 'close': 'Close', 'sections': 'Sections',
    'nav.library': 'Library', 'nav.search': 'Search', 'nav.add': 'Add', 'nav.settings': 'Settings',
    'n.books': ['{n} book', '{n} books'], 'n.langs': ['{n} language', '{n} languages'], 'n.paras': ['{n} paragraph', '{n} paragraphs'], 'n.passages': ['{n} passage', '{n} passages'],
    'era.pre1800': 'Before 1800', 'era.2000': 'Since 2000', 'era.none': 'No year',
    'lib.none': 'No books yet', 'lib.emptyTitle': 'Your library is empty',
    'lib.emptyText': 'Add a book from a link (Project Gutenberg, Internet Archive, Liber Liber, Wikisource, an online PDF…) or from a file on your device.',
    'lib.addLink': 'Add from link', 'lib.addFile': 'Add from file', 'lib.allLangs': 'All', 'lib.allYears': 'All',
    'lib.view': 'View', 'lib.grid': 'Grid', 'lib.time': 'Timeline', 'lib.addBook': 'Add book',
    'lib.filter': 'Filter by title or author…', 'lib.noMatch': 'No books match these filters.',
    'lbl.lang': 'Language', 'lbl.year': 'Year of publication', 'lbl.title': 'Title', 'lbl.author': 'Author',
    'unknownAuthor': 'Unknown author', 'idx.book': 'Indexed {p}%', 'idx.ready': 'Ready to search',
    'hist.title': 'Books by century of publication', 'unknownYear': 'Unknown year',
    'century': '{o} century', 'bc': 'BC', 'lang.other': 'Other', 'lang.unknown': 'Language ?',
    'search.sub': 'In {books} · {paras}', 'search.label': 'Words, phrase or concept', 'search.ph': 'e.g. the road is beautiful', 'search.go': 'Search',
    'sens': 'Sensitivity', 'sens.0': 'Literal', 'sens.1': 'Precise', 'sens.2': 'Balanced', 'sens.3': 'Conceptual',
    'sens.h0': 'Only the exact phrase (case and accents are ignored).',
    'sens.h1': 'Paragraphs containing your words, including small variations (walk/walking).',
    'sens.h2': 'Words and meaning together.',
    'sens.h3': 'Also paragraphs that express the same idea in other words or in other languages.',
    'max': 'Maximum results', 'less': 'Fewer results', 'more': 'More results',
    'filters': 'Filters: language and year', 'active': '(on)', 'allLangs': 'All languages', 'yFrom': 'Year from', 'yTo': 'to', 'eg': 'e.g. {x}',
    'onlyIn': 'Only in: {t}', 'wholeLib': 'Whole library', 'semOff': 'Concept search is off (Settings): matching words only.',
    'searching': 'Searching…', 'start.title': 'Search all your books',
    'start.text': 'Type a word, a phrase or an idea. Use sensitivity to choose between the exact phrase and passages that express the same concept.',
    'nobooks.title': 'No books to search', 'addFirst': 'Add your first book',
    'nores.title': 'No passages found', 'nores.raise': 'Try moving sensitivity towards “Conceptual”', 'nores.other': 'Try other words', 'nores.filters': ' or removing the filters',
    'res.showing': 'Showing <b>{shown}</b> of {total} in {books}', 'exact': 'exact phrase', 'semFail': 'Concept search unavailable: {e}',
    'add.title': 'Add a book', 'add.sub': 'From a link or a file: the text is extracted and made searchable.',
    'add.origin': 'Source', 'add.link': 'From link', 'add.file': 'From file', 'add.paste': 'Paste the address', 'add.analyze': 'Analyze link',
    'add.web': 'Web pages', 'add.try': 'Try one', 'add.choose': 'Choose one or more files',
    'add.fileHint': 'PDF (with selectable text), EPUB, TXT, HTML. With several files, books are added right away with the detected details: you can edit them later.',
    'add.extracted': '✓ Text extracted: {paras}', 'add.dup': 'You already added this link (“{t}”).', 'add.check': 'Check the details: language and year are used for sorting and filtering.',
    'add.preview': 'Text preview', 'add.save': 'Add to library', 'cancel': 'Cancel',
    'add.noParas': 'No text paragraphs found.', 'add.analyzing': 'Analyzing the link…', 'add.splitting': 'Splitting the text into paragraphs…',
    'add.reading': 'Reading {name}…', 'add.readingN': 'Reading {name} ({k} of {n})…', 'add.added': '“{t}” added to the library', 'add.addedN': ['{n} book added', '{n} books added'], 'untitled': 'Untitled',
    'set.title': 'Settings', 'set.uiLang': 'App language', 'set.sem': 'Concept search',
    'set.semHint': 'Understands the meaning of sentences, even across languages. Uses a model that runs on your device (~120 MB, downloaded once). Your texts never leave the device.',
    'set.space': 'Storage', 'set.used': '{mb} MB used', 'set.backupInfo': 'Books are stored only on this device and in this browser. Use a backup to move them to another device.',
    'set.export': 'Export backup', 'set.import': 'Import backup', 'set.danger': 'Danger zone', 'set.deleteAll': 'Delete the whole library',
    'set.notBackup': 'This is not a backup from this app', 'set.imported': ['{n} book imported', '{n} books imported'], 'set.importFail': 'Import failed: {e}',
    'book.details': 'Book details', 'book.indexed': '{p}% indexed', 'book.from': 'From {s}', 'book.addedOn': 'Added on {d}',
    'book.save': 'Save changes', 'book.searchIn': 'Search in this book', 'book.open': 'Open file', 'book.openAt': 'Open file at p. {p}',
    'book.source': 'Original link', 'book.delete': 'Remove from library',
    'book.confirmDelete': 'Remove “{t}” from the library? The book and its index will be deleted from this device.',
    'book.deleted': 'Book removed', 'book.saved': 'Changes saved', 'prev': '← Previous', 'next': 'Next →', 'book.detailsBtn': 'Book details',
    'book.noFile': 'Original file not available',
    'all.confirm': 'Delete ALL books from this device? This cannot be undone (unless you have a backup).', 'all.cleared': 'Library emptied',
    'model.error': 'Model error: {e}', 'model.loading': 'Downloading the model… {p}%', 'model.ready': 'Model ready', 'model.idle': 'The model will be downloaded at the first indexing',
    'idx.status': '{idx} of {tot} paragraphs indexed ({p}%)', 'idx.running': ' · in progress…', 'idx.none': 'No paragraphs to index',
    'note.loading': 'Preparing concept search: downloading the model ({p}%)…', 'note.partial': 'Concept search: {p}% of paragraphs indexed. Word search already covers everything.',
    'note.full': 'Word and concept search active across the whole library.',
    'imp.badLink': 'Paste a link starting with http:// or https://', 'imp.gutenberg': 'Downloading the text from Project Gutenberg…',
    'imp.ia': 'Reading the book details on Internet Archive…', 'imp.iaNoFile': 'No text, EPUB or PDF file in this Internet Archive item',
    'imp.downloadingFile': 'Downloading {name}…', 'imp.downloading': 'Downloading the link…', 'imp.found': 'Found the book file, downloading it…',
    'imp.noText': 'No text found in this file. If it is a scanned PDF (images only), it needs text recognition (OCR) first.',
    'imp.failed': 'Download failed'
  },
  es: {
    'app.title': 'Mi biblioteca', 'close': 'Cerrar', 'sections': 'Secciones',
    'nav.library': 'Biblioteca', 'nav.search': 'Buscar', 'nav.add': 'Añadir', 'nav.settings': 'Ajustes',
    'n.books': ['{n} libro', '{n} libros'], 'n.langs': ['{n} idioma', '{n} idiomas'], 'n.paras': ['{n} párrafo', '{n} párrafos'], 'n.passages': ['{n} pasaje', '{n} pasajes'],
    'era.pre1800': 'Antes de 1800', 'era.2000': 'Desde 2000', 'era.none': 'Sin año',
    'lib.none': 'Aún no hay libros', 'lib.emptyTitle': 'Tu biblioteca está vacía',
    'lib.emptyText': 'Añade un libro desde un enlace (Project Gutenberg, Internet Archive, Liber Liber, Wikisource, un PDF en línea…) o desde un archivo de tu dispositivo.',
    'lib.addLink': 'Añadir desde enlace', 'lib.addFile': 'Añadir desde archivo', 'lib.allLangs': 'Todos', 'lib.allYears': 'Todos',
    'lib.view': 'Vista', 'lib.grid': 'Cuadrícula', 'lib.time': 'Tiempo', 'lib.addBook': 'Añadir libro',
    'lib.filter': 'Filtrar por título o autor…', 'lib.noMatch': 'Ningún libro con estos filtros.',
    'lbl.lang': 'Idioma', 'lbl.year': 'Año de publicación', 'lbl.title': 'Título', 'lbl.author': 'Autor',
    'unknownAuthor': 'Autor desconocido', 'idx.book': 'Indexado {p}%', 'idx.ready': 'Listo para buscar',
    'hist.title': 'Libros por siglo de publicación', 'unknownYear': 'Año desconocido',
    'century': 'Siglo {r}', 'bc': 'a. C.', 'lang.other': 'Otro', 'lang.unknown': 'Idioma ?',
    'search.sub': 'En {books} · {paras}', 'search.label': 'Palabras, frase o concepto', 'search.ph': 'p. ej. el camino es bello', 'search.go': 'Buscar',
    'sens': 'Sensibilidad', 'sens.0': 'Literal', 'sens.1': 'Precisa', 'sens.2': 'Equilibrada', 'sens.3': 'Conceptual',
    'sens.h0': 'Solo la frase exacta (no importan mayúsculas ni acentos).',
    'sens.h1': 'Párrafos que contienen tus palabras, también con pequeñas variantes (bello/bella).',
    'sens.h2': 'Palabras y significado a la vez.',
    'sens.h3': 'También párrafos que expresan la misma idea con otras palabras o en otros idiomas.',
    'max': 'Resultados máximos', 'less': 'Menos resultados', 'more': 'Más resultados',
    'filters': 'Filtros: idioma y año', 'active': '(activos)', 'allLangs': 'Todos los idiomas', 'yFrom': 'Año desde', 'yTo': 'hasta', 'eg': 'p. ej. {x}',
    'onlyIn': 'Solo en: {t}', 'wholeLib': 'Toda la biblioteca', 'semOff': 'La búsqueda por conceptos está desactivada (Ajustes): solo uso las palabras.',
    'searching': 'Buscando…', 'start.title': 'Busca en todos tus libros',
    'start.text': 'Escribe una palabra, una frase o una idea. Con la sensibilidad decides si quieres la frase exacta o también pasajes que expresan el mismo concepto.',
    'nobooks.title': 'No hay libros para buscar', 'addFirst': 'Añade el primer libro',
    'nores.title': 'No se encontraron pasajes', 'nores.raise': 'Prueba a subir la sensibilidad hacia «Conceptual»', 'nores.other': 'Prueba con otras palabras', 'nores.filters': ' o a quitar los filtros',
    'res.showing': 'Muestro <b>{shown}</b> de {total} en {books}', 'exact': 'frase exacta', 'semFail': 'Búsqueda por conceptos no disponible: {e}',
    'add.title': 'Añadir un libro', 'add.sub': 'Desde un enlace o un archivo: el texto se extrae y se vuelve buscable.',
    'add.origin': 'Origen', 'add.link': 'Desde enlace', 'add.file': 'Desde archivo', 'add.paste': 'Pega la dirección', 'add.analyze': 'Analizar el enlace',
    'add.web': 'Páginas web', 'add.try': 'Para probar', 'add.choose': 'Elige uno o más archivos',
    'add.fileHint': 'PDF (con texto seleccionable), EPUB, TXT, HTML. Con varios archivos, los libros se añaden enseguida con los datos detectados: podrás corregirlos después.',
    'add.extracted': '✓ Texto extraído: {paras}', 'add.dup': 'Ya añadiste este enlace («{t}»).', 'add.check': 'Revisa los datos: el idioma y el año sirven para ordenar y filtrar.',
    'add.preview': 'Vista previa del texto', 'add.save': 'Añadir a la biblioteca', 'cancel': 'Cancelar',
    'add.noParas': 'No encontré párrafos de texto.', 'add.analyzing': 'Analizando el enlace…', 'add.splitting': 'Dividiendo el texto en párrafos…',
    'add.reading': 'Leyendo {name}…', 'add.readingN': 'Leyendo {name} ({k} de {n})…', 'add.added': '«{t}» añadido a la biblioteca', 'add.addedN': ['{n} libro añadido', '{n} libros añadidos'], 'untitled': 'Sin título',
    'set.title': 'Ajustes', 'set.uiLang': 'Idioma de la app', 'set.sem': 'Búsqueda por conceptos',
    'set.semHint': 'Entiende el significado de las frases, incluso entre idiomas distintos. Usa un modelo que funciona en el dispositivo (~120 MB, se descarga una sola vez). Los textos no salen del dispositivo.',
    'set.space': 'Espacio', 'set.used': '{mb} MB usados', 'set.backupInfo': 'Los libros se guardan solo en este dispositivo y en este navegador. Usa la copia de seguridad para pasarlos a otro dispositivo.',
    'set.export': 'Exportar copia', 'set.import': 'Importar copia', 'set.danger': 'Zona de peligro', 'set.deleteAll': 'Eliminar toda la biblioteca',
    'set.notBackup': 'No es una copia de seguridad de esta app', 'set.imported': ['{n} libro importado', '{n} libros importados'], 'set.importFail': 'No se pudo importar: {e}',
    'book.details': 'Detalles del libro', 'book.indexed': 'indexado {p}%', 'book.from': 'De {s}', 'book.addedOn': 'Añadido el {d}',
    'book.save': 'Guardar cambios', 'book.searchIn': 'Buscar en este libro', 'book.open': 'Abrir el archivo', 'book.openAt': 'Abrir el archivo en p. {p}',
    'book.source': 'Enlace original', 'book.delete': 'Eliminar de la biblioteca',
    'book.confirmDelete': '¿Eliminar «{t}» de la biblioteca? El libro y su índice se borrarán de este dispositivo.',
    'book.deleted': 'Libro eliminado', 'book.saved': 'Cambios guardados', 'prev': '← Anterior', 'next': 'Siguiente →', 'book.detailsBtn': 'Detalles del libro',
    'book.noFile': 'Archivo original no disponible',
    'all.confirm': '¿Eliminar TODOS los libros de este dispositivo? No se puede deshacer (salvo que tengas una copia de seguridad).', 'all.cleared': 'Biblioteca vaciada',
    'model.error': 'Error del modelo: {e}', 'model.loading': 'Descargando el modelo… {p}%', 'model.ready': 'Modelo listo', 'model.idle': 'El modelo se descargará en la primera indexación',
    'idx.status': '{idx} de {tot} párrafos indexados ({p}%)', 'idx.running': ' · en curso…', 'idx.none': 'No hay párrafos que indexar',
    'note.loading': 'Preparando la búsqueda por conceptos: descargando el modelo ({p}%)…', 'note.partial': 'Búsqueda por conceptos: {p}% de los párrafos indexados. Las palabras ya funcionan en todo.',
    'note.full': 'Búsqueda por palabras y por conceptos activa en toda la biblioteca.',
    'imp.badLink': 'Pega un enlace que empiece por http:// o https://', 'imp.gutenberg': 'Descargando el texto de Project Gutenberg…',
    'imp.ia': 'Leyendo los datos del libro en Internet Archive…', 'imp.iaNoFile': 'No hay archivo de texto, EPUB o PDF en este elemento de Internet Archive',
    'imp.downloadingFile': 'Descargando {name}…', 'imp.downloading': 'Descargando el enlace…', 'imp.found': 'Encontré el archivo del libro, lo descargo…',
    'imp.noText': 'No encontré texto en este archivo. Si es un PDF escaneado (solo imágenes), primero necesita reconocimiento de texto (OCR).',
    'imp.failed': 'No se pudo descargar'
  },
  fr: {
    'app.title': 'Ma bibliothèque', 'close': 'Fermer', 'sections': 'Sections',
    'nav.library': 'Bibliothèque', 'nav.search': 'Rechercher', 'nav.add': 'Ajouter', 'nav.settings': 'Réglages',
    'n.books': ['{n} livre', '{n} livres'], 'n.langs': ['{n} langue', '{n} langues'], 'n.paras': ['{n} paragraphe', '{n} paragraphes'], 'n.passages': ['{n} passage', '{n} passages'],
    'era.pre1800': 'Avant 1800', 'era.2000': 'Depuis 2000', 'era.none': 'Sans année',
    'lib.none': 'Aucun livre pour le moment', 'lib.emptyTitle': 'Votre bibliothèque est vide',
    'lib.emptyText': 'Ajoutez un livre depuis un lien (Project Gutenberg, Internet Archive, Liber Liber, Wikisource, un PDF en ligne…) ou depuis un fichier de votre appareil.',
    'lib.addLink': 'Ajouter depuis un lien', 'lib.addFile': 'Ajouter depuis un fichier', 'lib.allLangs': 'Toutes', 'lib.allYears': 'Toutes',
    'lib.view': 'Vue', 'lib.grid': 'Grille', 'lib.time': 'Chronologie', 'lib.addBook': 'Ajouter un livre',
    'lib.filter': 'Filtrer par titre ou auteur…', 'lib.noMatch': 'Aucun livre avec ces filtres.',
    'lbl.lang': 'Langue', 'lbl.year': 'Année de publication', 'lbl.title': 'Titre', 'lbl.author': 'Auteur',
    'unknownAuthor': 'Auteur inconnu', 'idx.book': 'Indexé à {p} %', 'idx.ready': 'Prêt pour la recherche',
    'hist.title': 'Livres par siècle de publication', 'unknownYear': 'Année inconnue',
    'century': '{r}e siècle', 'bc': 'av. J.-C.', 'lang.other': 'Autre', 'lang.unknown': 'Langue ?',
    'search.sub': 'Dans {books} · {paras}', 'search.label': 'Mots, phrase ou concept', 'search.ph': 'ex. le chemin est beau', 'search.go': 'Rechercher',
    'sens': 'Sensibilité', 'sens.0': 'Littérale', 'sens.1': 'Précise', 'sens.2': 'Équilibrée', 'sens.3': 'Conceptuelle',
    'sens.h0': 'Uniquement la phrase exacte (majuscules et accents ignorés).',
    'sens.h1': 'Paragraphes contenant vos mots, y compris de petites variantes (beau/belle).',
    'sens.h2': 'Mots et sens à la fois.',
    'sens.h3': "Aussi des paragraphes qui expriment la même idée avec d'autres mots ou dans d'autres langues.",
    'max': 'Résultats maximum', 'less': 'Moins de résultats', 'more': 'Plus de résultats',
    'filters': 'Filtres : langue et année', 'active': '(actifs)', 'allLangs': 'Toutes les langues', 'yFrom': 'Année de', 'yTo': 'à', 'eg': 'ex. {x}',
    'onlyIn': 'Seulement dans : {t}', 'wholeLib': 'Toute la bibliothèque', 'semOff': 'La recherche par concepts est désactivée (Réglages) : seulement les mots.',
    'searching': 'Recherche…', 'start.title': 'Cherchez dans tous vos livres',
    'start.text': 'Tapez un mot, une phrase ou une idée. La sensibilité permet de choisir entre la phrase exacte et des passages qui expriment le même concept.',
    'nobooks.title': 'Aucun livre à rechercher', 'addFirst': 'Ajouter le premier livre',
    'nores.title': 'Aucun passage trouvé', 'nores.raise': 'Essayez d’augmenter la sensibilité vers « Conceptuelle »', 'nores.other': 'Essayez d’autres mots', 'nores.filters': ' ou de retirer les filtres',
    'res.showing': '<b>{shown}</b> sur {total} dans {books}', 'exact': 'phrase exacte', 'semFail': 'Recherche par concepts indisponible : {e}',
    'add.title': 'Ajouter un livre', 'add.sub': 'Depuis un lien ou un fichier : le texte est extrait et rendu consultable.',
    'add.origin': 'Origine', 'add.link': 'Depuis un lien', 'add.file': 'Depuis un fichier', 'add.paste': 'Collez l’adresse', 'add.analyze': 'Analyser le lien',
    'add.web': 'Pages web', 'add.try': 'Pour essayer', 'add.choose': 'Choisir un ou plusieurs fichiers',
    'add.fileHint': 'PDF (avec texte sélectionnable), EPUB, TXT, HTML. Avec plusieurs fichiers, les livres sont ajoutés tout de suite avec les données détectées : vous pourrez les corriger ensuite.',
    'add.extracted': '✓ Texte extrait : {paras}', 'add.dup': 'Vous avez déjà ajouté ce lien (« {t} »).', 'add.check': 'Vérifiez les données : la langue et l’année servent à trier et filtrer.',
    'add.preview': 'Aperçu du texte', 'add.save': 'Ajouter à la bibliothèque', 'cancel': 'Annuler',
    'add.noParas': 'Aucun paragraphe de texte trouvé.', 'add.analyzing': 'Analyse du lien…', 'add.splitting': 'Découpage du texte en paragraphes…',
    'add.reading': 'Lecture de {name}…', 'add.readingN': 'Lecture de {name} ({k} sur {n})…', 'add.added': '« {t} » ajouté à la bibliothèque', 'add.addedN': ['{n} livre ajouté', '{n} livres ajoutés'], 'untitled': 'Sans titre',
    'set.title': 'Réglages', 'set.uiLang': 'Langue de l’app', 'set.sem': 'Recherche par concepts',
    'set.semHint': 'Comprend le sens des phrases, même entre langues différentes. Utilise un modèle qui tourne sur l’appareil (~120 Mo, téléchargé une seule fois). Les textes ne quittent pas l’appareil.',
    'set.space': 'Stockage', 'set.used': '{mb} Mo utilisés', 'set.backupInfo': 'Les livres sont enregistrés uniquement sur cet appareil et dans ce navigateur. Utilisez la sauvegarde pour les transférer sur un autre appareil.',
    'set.export': 'Exporter la sauvegarde', 'set.import': 'Importer une sauvegarde', 'set.danger': 'Zone dangereuse', 'set.deleteAll': 'Supprimer toute la bibliothèque',
    'set.notBackup': 'Ce n’est pas une sauvegarde de cette app', 'set.imported': ['{n} livre importé', '{n} livres importés'], 'set.importFail': 'Échec de l’importation : {e}',
    'book.details': 'Détails du livre', 'book.indexed': 'indexé à {p} %', 'book.from': 'Depuis {s}', 'book.addedOn': 'Ajouté le {d}',
    'book.save': 'Enregistrer', 'book.searchIn': 'Rechercher dans ce livre', 'book.open': 'Ouvrir le fichier', 'book.openAt': 'Ouvrir le fichier p. {p}',
    'book.source': 'Lien d’origine', 'book.delete': 'Retirer de la bibliothèque',
    'book.confirmDelete': 'Retirer « {t} » de la bibliothèque ? Le livre et son index seront supprimés de cet appareil.',
    'book.deleted': 'Livre retiré', 'book.saved': 'Modifications enregistrées', 'prev': '← Précédent', 'next': 'Suivant →', 'book.detailsBtn': 'Détails du livre',
    'book.noFile': 'Fichier d’origine indisponible',
    'all.confirm': 'Supprimer TOUS les livres de cet appareil ? Impossible d’annuler (sauf si vous avez une sauvegarde).', 'all.cleared': 'Bibliothèque vidée',
    'model.error': 'Erreur du modèle : {e}', 'model.loading': 'Téléchargement du modèle… {p} %', 'model.ready': 'Modèle prêt', 'model.idle': 'Le modèle sera téléchargé lors de la première indexation',
    'idx.status': '{idx} sur {tot} paragraphes indexés ({p} %)', 'idx.running': ' · en cours…', 'idx.none': 'Aucun paragraphe à indexer',
    'note.loading': 'Préparation de la recherche par concepts : téléchargement du modèle ({p} %)…', 'note.partial': 'Recherche par concepts : {p} % des paragraphes indexés. Les mots fonctionnent déjà partout.',
    'note.full': 'Recherche par mots et par concepts active sur toute la bibliothèque.',
    'imp.badLink': 'Collez un lien commençant par http:// ou https://', 'imp.gutenberg': 'Téléchargement du texte depuis Project Gutenberg…',
    'imp.ia': 'Lecture des données du livre sur Internet Archive…', 'imp.iaNoFile': 'Aucun fichier texte, EPUB ou PDF dans cet élément d’Internet Archive',
    'imp.downloadingFile': 'Téléchargement de {name}…', 'imp.downloading': 'Téléchargement du lien…', 'imp.found': 'Fichier du livre trouvé, téléchargement…',
    'imp.noText': 'Aucun texte trouvé dans ce fichier. S’il s’agit d’un PDF scanné (images seulement), il faut d’abord une reconnaissance de texte (OCR).',
    'imp.failed': 'Échec du téléchargement'
  },
  de: {
    'app.title': 'Meine Bibliothek', 'close': 'Schließen', 'sections': 'Bereiche',
    'nav.library': 'Bibliothek', 'nav.search': 'Suchen', 'nav.add': 'Hinzufügen', 'nav.settings': 'Einstellungen',
    'n.books': ['{n} Buch', '{n} Bücher'], 'n.langs': ['{n} Sprache', '{n} Sprachen'], 'n.paras': ['{n} Absatz', '{n} Absätze'], 'n.passages': ['{n} Textstelle', '{n} Textstellen'],
    'era.pre1800': 'Vor 1800', 'era.2000': 'Ab 2000', 'era.none': 'Ohne Jahr',
    'lib.none': 'Noch keine Bücher', 'lib.emptyTitle': 'Deine Bibliothek ist leer',
    'lib.emptyText': 'Füge ein Buch über einen Link hinzu (Project Gutenberg, Internet Archive, Liber Liber, Wikisource, ein Online-PDF…) oder aus einer Datei auf deinem Gerät.',
    'lib.addLink': 'Über Link hinzufügen', 'lib.addFile': 'Aus Datei hinzufügen', 'lib.allLangs': 'Alle', 'lib.allYears': 'Alle',
    'lib.view': 'Ansicht', 'lib.grid': 'Raster', 'lib.time': 'Zeitleiste', 'lib.addBook': 'Buch hinzufügen',
    'lib.filter': 'Nach Titel oder Autor filtern…', 'lib.noMatch': 'Keine Bücher mit diesen Filtern.',
    'lbl.lang': 'Sprache', 'lbl.year': 'Erscheinungsjahr', 'lbl.title': 'Titel', 'lbl.author': 'Autor',
    'unknownAuthor': 'Unbekannter Autor', 'idx.book': '{p} % indexiert', 'idx.ready': 'Bereit für die Suche',
    'hist.title': 'Bücher nach Jahrhundert der Veröffentlichung', 'unknownYear': 'Unbekanntes Jahr',
    'century': '{n}. Jh.', 'bc': 'v. Chr.', 'lang.other': 'Andere', 'lang.unknown': 'Sprache ?',
    'search.sub': 'In {books} · {paras}', 'search.label': 'Wörter, Satz oder Konzept', 'search.ph': 'z. B. der Weg ist schön', 'search.go': 'Suchen',
    'sens': 'Empfindlichkeit', 'sens.0': 'Wörtlich', 'sens.1': 'Genau', 'sens.2': 'Ausgewogen', 'sens.3': 'Konzeptuell',
    'sens.h0': 'Nur der exakte Satz (Groß-/Kleinschreibung und Akzente zählen nicht).',
    'sens.h1': 'Absätze mit deinen Wörtern, auch mit kleinen Abwandlungen (schön/schöne).',
    'sens.h2': 'Wörter und Bedeutung zusammen.',
    'sens.h3': 'Auch Absätze, die denselben Gedanken mit anderen Wörtern oder in anderen Sprachen ausdrücken.',
    'max': 'Maximale Ergebnisse', 'less': 'Weniger Ergebnisse', 'more': 'Mehr Ergebnisse',
    'filters': 'Filter: Sprache und Jahr', 'active': '(aktiv)', 'allLangs': 'Alle Sprachen', 'yFrom': 'Jahr von', 'yTo': 'bis', 'eg': 'z. B. {x}',
    'onlyIn': 'Nur in: {t}', 'wholeLib': 'Ganze Bibliothek', 'semOff': 'Die Konzeptsuche ist aus (Einstellungen): nur Wortsuche.',
    'searching': 'Suche…', 'start.title': 'Durchsuche alle deine Bücher',
    'start.text': 'Gib ein Wort, einen Satz oder einen Gedanken ein. Mit der Empfindlichkeit wählst du zwischen dem exakten Satz und Textstellen, die dasselbe Konzept ausdrücken.',
    'nobooks.title': 'Keine Bücher zum Durchsuchen', 'addFirst': 'Erstes Buch hinzufügen',
    'nores.title': 'Keine Textstellen gefunden', 'nores.raise': 'Versuche, die Empfindlichkeit Richtung „Konzeptuell“ zu erhöhen', 'nores.other': 'Versuche andere Wörter', 'nores.filters': ' oder entferne die Filter',
    'res.showing': '<b>{shown}</b> von {total} in {books}', 'exact': 'exakter Satz', 'semFail': 'Konzeptsuche nicht verfügbar: {e}',
    'add.title': 'Buch hinzufügen', 'add.sub': 'Über einen Link oder eine Datei: Der Text wird extrahiert und durchsuchbar gemacht.',
    'add.origin': 'Quelle', 'add.link': 'Über Link', 'add.file': 'Aus Datei', 'add.paste': 'Adresse einfügen', 'add.analyze': 'Link analysieren',
    'add.web': 'Webseiten', 'add.try': 'Zum Ausprobieren', 'add.choose': 'Eine oder mehrere Dateien wählen',
    'add.fileHint': 'PDF (mit markierbarem Text), EPUB, TXT, HTML. Bei mehreren Dateien werden die Bücher sofort mit den erkannten Daten hinzugefügt: Du kannst sie später korrigieren.',
    'add.extracted': '✓ Text extrahiert: {paras}', 'add.dup': 'Diesen Link hast du schon hinzugefügt („{t}“).', 'add.check': 'Prüfe die Daten: Sprache und Jahr dienen zum Sortieren und Filtern.',
    'add.preview': 'Textvorschau', 'add.save': 'Zur Bibliothek hinzufügen', 'cancel': 'Abbrechen',
    'add.noParas': 'Keine Textabsätze gefunden.', 'add.analyzing': 'Link wird analysiert…', 'add.splitting': 'Text wird in Absätze geteilt…',
    'add.reading': '{name} wird gelesen…', 'add.readingN': '{name} wird gelesen ({k} von {n})…', 'add.added': '„{t}“ zur Bibliothek hinzugefügt', 'add.addedN': ['{n} Buch hinzugefügt', '{n} Bücher hinzugefügt'], 'untitled': 'Ohne Titel',
    'set.title': 'Einstellungen', 'set.uiLang': 'Sprache der App', 'set.sem': 'Konzeptsuche',
    'set.semHint': 'Versteht die Bedeutung von Sätzen, auch über Sprachen hinweg. Nutzt ein Modell, das auf dem Gerät läuft (~120 MB, einmalig heruntergeladen). Die Texte verlassen das Gerät nicht.',
    'set.space': 'Speicher', 'set.used': '{mb} MB belegt', 'set.backupInfo': 'Die Bücher werden nur auf diesem Gerät und in diesem Browser gespeichert. Nutze die Sicherung, um sie auf ein anderes Gerät zu übertragen.',
    'set.export': 'Sicherung exportieren', 'set.import': 'Sicherung importieren', 'set.danger': 'Gefahrenzone', 'set.deleteAll': 'Ganze Bibliothek löschen',
    'set.notBackup': 'Das ist keine Sicherung dieser App', 'set.imported': ['{n} Buch importiert', '{n} Bücher importiert'], 'set.importFail': 'Import fehlgeschlagen: {e}',
    'book.details': 'Buchdetails', 'book.indexed': '{p} % indexiert', 'book.from': 'Von {s}', 'book.addedOn': 'Hinzugefügt am {d}',
    'book.save': 'Änderungen speichern', 'book.searchIn': 'In diesem Buch suchen', 'book.open': 'Datei öffnen', 'book.openAt': 'Datei auf S. {p} öffnen',
    'book.source': 'Originallink', 'book.delete': 'Aus der Bibliothek entfernen',
    'book.confirmDelete': '„{t}“ aus der Bibliothek entfernen? Das Buch und sein Index werden von diesem Gerät gelöscht.',
    'book.deleted': 'Buch entfernt', 'book.saved': 'Änderungen gespeichert', 'prev': '← Zurück', 'next': 'Weiter →', 'book.detailsBtn': 'Buchdetails',
    'book.noFile': 'Originaldatei nicht verfügbar',
    'all.confirm': 'ALLE Bücher von diesem Gerät löschen? Das kann nicht rückgängig gemacht werden (außer du hast eine Sicherung).', 'all.cleared': 'Bibliothek geleert',
    'model.error': 'Modellfehler: {e}', 'model.loading': 'Modell wird heruntergeladen… {p} %', 'model.ready': 'Modell bereit', 'model.idle': 'Das Modell wird bei der ersten Indexierung heruntergeladen',
    'idx.status': '{idx} von {tot} Absätzen indexiert ({p} %)', 'idx.running': ' · läuft…', 'idx.none': 'Keine Absätze zu indexieren',
    'note.loading': 'Konzeptsuche wird vorbereitet: Modell wird heruntergeladen ({p} %)…', 'note.partial': 'Konzeptsuche: {p} % der Absätze indexiert. Die Wortsuche funktioniert schon überall.',
    'note.full': 'Wort- und Konzeptsuche in der ganzen Bibliothek aktiv.',
    'imp.badLink': 'Füge einen Link ein, der mit http:// oder https:// beginnt', 'imp.gutenberg': 'Text wird von Project Gutenberg heruntergeladen…',
    'imp.ia': 'Buchdaten werden bei Internet Archive gelesen…', 'imp.iaNoFile': 'Keine Text-, EPUB- oder PDF-Datei in diesem Internet-Archive-Eintrag',
    'imp.downloadingFile': '{name} wird heruntergeladen…', 'imp.downloading': 'Link wird heruntergeladen…', 'imp.found': 'Buchdatei gefunden, wird heruntergeladen…',
    'imp.noText': 'In dieser Datei wurde kein Text gefunden. Bei einem gescannten PDF (nur Bilder) ist zuerst eine Texterkennung (OCR) nötig.',
    'imp.failed': 'Download fehlgeschlagen'
  }
};

// libri online / sul dispositivo
const STORE = {
  it: {
    'store.label': 'Dove tenere il libro', 'store.online': 'Online', 'store.local': 'Sul dispositivo',
    'store.onlineHint': "Salvo solo l'indice per la ricerca (circa {size}). Il file resta sul sito: per leggerlo serve la connessione.",
    'store.localHint': 'Salvo anche il file ({size}): leggibile pure senza connessione.',
    'book.isOnline': 'Online: sul dispositivo solo l\'indice ({size})', 'book.isLocal': 'File salvato sul dispositivo ({size})',
    'book.download': 'Scarica sul dispositivo', 'book.downloading': 'Scarico…', 'book.downloaded': 'File salvato sul dispositivo',
    'book.free': 'Libera spazio (tieni online)', 'book.freed': 'Spazio liberato: il libro resta cercabile e si apre online', 'book.openOnline': 'Apri online',
    'set.defaultStore': 'Libri aggiunti da link: per default', 'set.filesInfo': ['{n} file salvato sul dispositivo ({size})', '{n} file salvati sul dispositivo ({size})'],
    'set.freeAll': 'Libera spazio: tieni online tutti i libri presi da link', 'set.freedAll': ['{n} file rimosso: i libri restano cercabili', '{n} file rimossi: i libri restano cercabili']
  },
  en: {
    'store.label': 'Where to keep the book', 'store.online': 'Online', 'store.local': 'On this device',
    'store.onlineHint': 'Only the search index is saved (about {size}). The file stays on the website: reading it needs a connection.',
    'store.localHint': 'The file is saved too ({size}): readable even offline.',
    'book.isOnline': 'Online: only the index is on this device ({size})', 'book.isLocal': 'File saved on this device ({size})',
    'book.download': 'Download to this device', 'book.downloading': 'Downloading…', 'book.downloaded': 'File saved on this device',
    'book.free': 'Free up space (keep online)', 'book.freed': 'Space freed: the book stays searchable and opens online', 'book.openOnline': 'Open online',
    'set.defaultStore': 'Books added from links: default', 'set.filesInfo': ['{n} file saved on this device ({size})', '{n} files saved on this device ({size})'],
    'set.freeAll': 'Free up space: keep all books from links online', 'set.freedAll': ['{n} file removed: books stay searchable', '{n} files removed: books stay searchable']
  },
  es: {
    'store.label': 'Dónde guardar el libro', 'store.online': 'En línea', 'store.local': 'En el dispositivo',
    'store.onlineHint': 'Solo guardo el índice para la búsqueda (unos {size}). El archivo se queda en el sitio: para leerlo hace falta conexión.',
    'store.localHint': 'También guardo el archivo ({size}): se puede leer sin conexión.',
    'book.isOnline': 'En línea: en el dispositivo solo está el índice ({size})', 'book.isLocal': 'Archivo guardado en el dispositivo ({size})',
    'book.download': 'Descargar al dispositivo', 'book.downloading': 'Descargando…', 'book.downloaded': 'Archivo guardado en el dispositivo',
    'book.free': 'Liberar espacio (mantener en línea)', 'book.freed': 'Espacio liberado: el libro sigue siendo buscable y se abre en línea', 'book.openOnline': 'Abrir en línea',
    'set.defaultStore': 'Libros añadidos desde enlaces: por defecto', 'set.filesInfo': ['{n} archivo guardado en el dispositivo ({size})', '{n} archivos guardados en el dispositivo ({size})'],
    'set.freeAll': 'Liberar espacio: mantener en línea todos los libros de enlaces', 'set.freedAll': ['{n} archivo eliminado: los libros siguen siendo buscables', '{n} archivos eliminados: los libros siguen siendo buscables']
  },
  fr: {
    'store.label': 'Où garder le livre', 'store.online': 'En ligne', 'store.local': 'Sur l’appareil',
    'store.onlineHint': 'Seul l’index de recherche est enregistré (environ {size}). Le fichier reste sur le site : pour le lire, il faut une connexion.',
    'store.localHint': 'Le fichier est aussi enregistré ({size}) : lisible même hors ligne.',
    'book.isOnline': 'En ligne : seul l’index est sur l’appareil ({size})', 'book.isLocal': 'Fichier enregistré sur l’appareil ({size})',
    'book.download': 'Télécharger sur l’appareil', 'book.downloading': 'Téléchargement…', 'book.downloaded': 'Fichier enregistré sur l’appareil',
    'book.free': 'Libérer de l’espace (garder en ligne)', 'book.freed': 'Espace libéré : le livre reste consultable et s’ouvre en ligne', 'book.openOnline': 'Ouvrir en ligne',
    'set.defaultStore': 'Livres ajoutés depuis un lien : par défaut', 'set.filesInfo': ['{n} fichier enregistré sur l’appareil ({size})', '{n} fichiers enregistrés sur l’appareil ({size})'],
    'set.freeAll': 'Libérer de l’espace : garder en ligne tous les livres ajoutés par lien', 'set.freedAll': ['{n} fichier supprimé : les livres restent consultables', '{n} fichiers supprimés : les livres restent consultables']
  },
  de: {
    'store.label': 'Wo das Buch bleibt', 'store.online': 'Online', 'store.local': 'Auf dem Gerät',
    'store.onlineHint': 'Nur der Suchindex wird gespeichert (etwa {size}). Die Datei bleibt auf der Website: Zum Lesen braucht es eine Verbindung.',
    'store.localHint': 'Auch die Datei wird gespeichert ({size}): auch offline lesbar.',
    'book.isOnline': 'Online: auf dem Gerät nur der Index ({size})', 'book.isLocal': 'Datei auf dem Gerät gespeichert ({size})',
    'book.download': 'Auf das Gerät laden', 'book.downloading': 'Wird geladen…', 'book.downloaded': 'Datei auf dem Gerät gespeichert',
    'book.free': 'Speicher freigeben (online behalten)', 'book.freed': 'Speicher freigegeben: Das Buch bleibt durchsuchbar und öffnet sich online', 'book.openOnline': 'Online öffnen',
    'set.defaultStore': 'Über Links hinzugefügte Bücher: Standard', 'set.filesInfo': ['{n} Datei auf dem Gerät gespeichert ({size})', '{n} Dateien auf dem Gerät gespeichert ({size})'],
    'set.freeAll': 'Speicher freigeben: alle Bücher aus Links online behalten', 'set.freedAll': ['{n} Datei entfernt: Bücher bleiben durchsuchbar', '{n} Dateien entfernt: Bücher bleiben durchsuchbar']
  }
};
// versione senza server (GitHub Pages): alcuni siti non permettono il download diretto
const STATIC = {
  it: {
    'lib.emptyTextStatic': "Aggiungi un libro da un file sul dispositivo (EPUB, PDF, TXT) o da un link a Internet Archive o a un PDF/EPUB online.",
    'imp.blocked': 'Questo sito non permette di scaricare il libro direttamente dall\'app. Scarica il file (EPUB, PDF o TXT) dal sito e aggiungilo con «Da file».',
    'add.noProxy': 'Funzionano i link a siti che permettono il download diretto (es. Internet Archive). Per Project Gutenberg, Liber Liber e simili: scarica il file dal sito e aggiungilo con «Da file».'
  },
  en: {
    'lib.emptyTextStatic': "Add a book from a file on your device (EPUB, PDF, TXT) or from a link to Internet Archive or an online PDF/EPUB.",
    'imp.blocked': 'This website does not allow the app to download the book directly. Download the file (EPUB, PDF or TXT) from the website and add it with “From file”.',
    'add.noProxy': 'Links to websites that allow direct downloads work (e.g. Internet Archive). For Project Gutenberg, Liber Liber and similar: download the file from the website and add it with “From file”.'
  },
  es: {
    'lib.emptyTextStatic': "Añade un libro desde un archivo de tu dispositivo (EPUB, PDF, TXT) o desde un enlace a Internet Archive o a un PDF/EPUB en línea.",
    'imp.blocked': 'Este sitio no permite que la app descargue el libro directamente. Descarga el archivo (EPUB, PDF o TXT) del sitio y añádelo con «Desde archivo».',
    'add.noProxy': 'Funcionan los enlaces a sitios que permiten la descarga directa (p. ej. Internet Archive). Para Project Gutenberg, Liber Liber y similares: descarga el archivo del sitio y añádelo con «Desde archivo».'
  },
  fr: {
    'lib.emptyTextStatic': "Ajoutez un livre depuis un fichier de votre appareil (EPUB, PDF, TXT) ou depuis un lien vers Internet Archive ou un PDF/EPUB en ligne.",
    'imp.blocked': 'Ce site ne permet pas à l’app de télécharger le livre directement. Téléchargez le fichier (EPUB, PDF ou TXT) depuis le site et ajoutez-le avec « Depuis un fichier ».',
    'add.noProxy': 'Les liens vers des sites qui autorisent le téléchargement direct fonctionnent (ex. Internet Archive). Pour Project Gutenberg, Liber Liber et similaires : téléchargez le fichier depuis le site et ajoutez-le avec « Depuis un fichier ».'
  },
  de: {
    'lib.emptyTextStatic': "Füge ein Buch aus einer Datei auf deinem Gerät (EPUB, PDF, TXT) oder über einen Link zu Internet Archive oder einem Online-PDF/EPUB hinzu.",
    'imp.blocked': 'Diese Website erlaubt der App nicht, das Buch direkt herunterzuladen. Lade die Datei (EPUB, PDF oder TXT) von der Website herunter und füge sie über „Aus Datei“ hinzu.',
    'add.noProxy': 'Links zu Websites, die direkte Downloads erlauben, funktionieren (z. B. Internet Archive). Für Project Gutenberg, Liber Liber u. Ä.: Datei von der Website herunterladen und über „Aus Datei“ hinzufügen.'
  }
};
for (const extra of [STORE, STATIC]) for (const [l, o] of Object.entries(extra)) Object.assign(D[l], o);

let lang = 'it';

export function detectUiLang() {
  for (const l of navigator.languages || [navigator.language || 'it']) {
    const k = String(l).slice(0, 2).toLowerCase();
    if (D[k]) return k;
  }
  return 'en';
}

export function setUiLang(l) {
  lang = D[l] ? l : 'it';
  document.documentElement.lang = lang;
}
export const uiLang = () => lang;

/** t('chiave', { n: 3 }) — per le voci con plurale passa n */
export function t(key, vars = {}) {
  let s = D[lang][key] ?? D.it[key] ?? key;
  if (Array.isArray(s)) s = vars.n === 1 ? s[0] : s[1];
  const v = typeof vars.n === 'number' ? { ...vars, n: num(vars.n) } : vars;
  return s.replace(/\{(\w+)\}/g, (_, k) => (v[k] ?? ''));
}

const LOCALES = { it: 'it-IT', en: 'en-GB', es: 'es-ES', fr: 'fr-FR', de: 'de-DE' };
export const num = (n) => Number(n).toLocaleString(LOCALES[lang]);
export const date = (d) => new Date(d).toLocaleDateString(LOCALES[lang]);

function ordinalEn(n) { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
/** etichetta di un secolo: c > 0 d.C., c < 0 a.C. */
export function centuryName(c, roman) {
  const a = Math.abs(c);
  const s = t('century', { r: roman(a), n: a, o: ordinalEn(a) });
  return c < 0 ? `${s} ${t('bc')}` : s;
}

/** nome di una lingua (codice ISO) nella lingua dell'interfaccia */
export function langLabel(code) {
  if (!code) return t('lang.unknown');
  if (code === 'other') return t('lang.other');
  try {
    const n = new Intl.DisplayNames([lang], { type: 'language' }).of(code);
    return n ? n.charAt(0).toLocaleUpperCase(lang) + n.slice(1) : code;
  } catch { return code; }
}

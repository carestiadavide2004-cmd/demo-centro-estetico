# Decisioni — demo centro estetico

Stato (5/12/2026): sito completo e provato in locale. Le scelte sotto sono state verificate.

## Cartelle
- Agendo non è in ~/Desktop/"app prenotazioni": si trova in ~/Desktop/"WEB-APP DI PROVA"/"app prenotazioni".

## Stile (dettagli in DIREZIONE.md)
- Palette di partenza del brief. Titoli Newsreader leggero, testi Albert Sans (non usati nelle altre demo lette).
- Foto: serie Pexels 66635xx dai toni cipria, più dettagli e ambienti.
- Segno proposto: "il velo", una grande curva morbida sulle foto. Non l'arco, già usato in Studio Riflesso.

## Dove il brief vince sulle regole generali
- Nessun "Sito realizzato da". Librerie locali e non da cdnjs. Mappa Leaflet + OpenStreetMap e non Google.
- La mappa ha bisogno di indirizzo, latitudine e longitudine in config.js. Nella demo restano vuoti, quindi la mappa non compare.

## Agendo: come collegarlo (dal codice letto)
- config.js: agendo { attivo: false, slug: "" }. Lo slug porta al codice attività tramite la raccolta pubblica slugs.
- Le regole accettano un solo servizio per prenotazione, con fine = inizio + durata, e inizio alle mezz'ore.
- Quindi, con più trattamenti: una sola transazione con una prenotazione per trattamento, una dopo l'altra. Ognuna parte alla mezz'ora dopo la fine della precedente: possono restare piccoli buchi.
- Limite di Firestore (letture delle regole in una transazione): provato con l'emulatore su una COPIA delle regole, nella cartella temporanea. Con 1-4 trattamenti la transazione passa, con 5 o 6 viene rifiutata (anche con due operatrici). Quindi agendo.maxTrattamenti = 4: oltre, il foglio passa da solo a WhatsApp.
- Lo stesso orario prenotato due volte viene rifiutato (fasce busySlots): verificato.
- Se Agendo non risponde entro 12 secondi, o l'invio fallisce, il foglio passa a WhatsApp e tiene l'orario scelto. Se l'orario è appena stato preso, rilegge gli orari e chiede di sceglierne un altro.
- Trattamenti e pacchetti si abbinano ad Agendo per nome. Se uno manca in Agendo, quella prenotazione passa a WhatsApp.
- Campo telefono sempre presente: obbligatorio con Agendo (le regole lo vogliono), facoltativo con WhatsApp.
- Firebase locale in js/vendor/firebase, caricato solo all'apertura della prenotazione. Resta esterno solo reCAPTCHA (App Check): spiegato in privacy.html.

## Cosa deve fare Davide in Agendo per accenderlo
1. Creare un'attività di tipo "Centro estetico" (funziona ad appuntamenti) e tenerla pubblicata.
2. Inserire servizi con gli stessi nomi del listino, con durata, prezzo e operatori. Anche i pacchetti, come servizi.
3. Controllare orari, giorni di chiusura e preavviso (il modello parte da 2 ore e 60 giorni).
4. Impostazioni → Sito web: accendere "Ricevi prenotazioni dal sito", scegliere la conferma automatica e scrivere l'indirizzo del sito. Gli orari passano a ogni 30 minuti.
5. Anti-spam (App Check / reCAPTCHA): controllare che il dominio del sito sia tra quelli permessi. Non verificato.
6. Dare a Claude lo slug, cioè la parte dopo /prenota/ nel link pubblico.

## Revisione da designer (5/12/2026): i 5 punti deboli sistemati
1. Tablet (768 px): la foto dell'apertura occupava tutto lo schermo e il titolo finiva sotto. Ora due colonne già da 720 px.
2. Pacchetti: le schede del carosello si allungavano, con un grande vuoto tra elenco e prezzo. Ora hanno l'altezza del loro contenuto.
3. Righe che scorrono di lato (categorie del listino, giorni del foglio): tagliate di netto, non si capiva che continuavano. Ora sfumano a destra finché c'è altro da vedere.
4. Il centro su tablet: foto alta più di uno schermo. Ora due colonne da 720 px e foto con larghezza massima.
5. Titoli di buoni e centro attaccati al testo sotto: più respiro. Corretta anche la frase "il buono si compone qui accanto" (sul telefono è sopra): ora "L'anteprima si aggiorna mentre scrivi".
Prima (sessione precedente): spazio vuoto sotto l'apertura, durata in maiuscolo, fascia chiara sotto il piè di pagina, schede e giorni attaccati al bordo.

## Listino classico, galleria e boccetta (5/12/2026)
- Nomi completi per le zone: nel listino si legge "Ascelle", nel carrello, nel messaggio WhatsApp, nei buoni e in Agendo "Ceretta ascelle" o "Laser ascelle". In Agendo i servizi vanno chiamati così.
- Con più di 4 zone o trattamenti la prenotazione passa a WhatsApp (limite di Agendo già provato).
- Le pastiglie sono le stesse schede di prima (una categoria alla volta), ma vanno a capo e si vedono tutte: la pagina non si allunga. Un link con #unghie (o un'altra categoria) apre quella categoria; "Prenota le unghie" fa lo stesso.
- Prezzi indicativi per Pescara, scelti a mano (non presi da listini veri).
- Galleria: foto orizzontali e verticali intere (niente tagli), sfondo scuro, "Foto di esempio" sempre visibile in demo. Zoom fatto a mano (touch): il pizzico del browser ingrandirebbe tutta la pagina.
- Boccetta: corpo a pianta quadrata (si vede girare), marchio "Velia" sul davanti, tappo alto in oro satinato. Vetro con trasmissione vera. Three.js con la tela trasparente vede dietro il vetro un bianco fisso: nella copia locale c'è una sola riga cambiata (cerca "coloreTrasmissione") per usare il colore dello sfondo. Riflessi del vetro da uno studio scuro con tre pannelli di luce.
- Sul telefono: meno pixel (massimo 1,6x) e meno segmenti. Si disegna solo se la sezione si vede e se lo scorrimento è cambiato.
- Three.js: 670 KB sul disco, 170 KB compressi (GitHub Pages lo manda compresso). Si scarica solo vicino alla sezione.
- Foto tolte perché non più usate (controllato con grep su HTML, CSS, JS e config): corpo-*, pacchetto-rituale-*.

## Vetrina 3D dentro il listino (5/12/2026)
- La sezione separata della boccetta è stata tolta. Il 3D ora sta nella vetrina in cima al listino.
- La vetrina prende il posto della foto di ogni categoria: sul telefono una fascia sotto le pastiglie, sul computer la colonna di sinistra che resta ferma mentre la lista scorre. Le vecchie foto delle categorie (ciglia, mani, epilazione, laser, viso, massaggi, trucco) non servivano più: controllate con grep e tolte.
- Il listino mostra una categoria alla volta (schede): la vetrina cambia quando si tocca una pastiglia, quando si arriva con un link #categoria o con "Prenota" da un'altra parte. Non c'è un cambio "scorrendo", perché le categorie non stanno una sotto l'altra.
- Direzione: se la categoria nuova è più avanti nella fila, entra da destra; se è prima, da sinistra. Il vecchio oggetto esce dall'altro lato e il nuovo parte un attimo dopo, così non si incrociano.
- Oggetti: mascara (sopracciglia e ciglia), tre smalti cipria, rosso, nude che ogni 3,6 secondi passano al colore dopo (cipria, rosso, nude, bordeaux) con la tinta dello sfondo che segue la boccetta al centro, vasetto in vetro satinato con coperchio oro sollevato (viso), rossetto oro che si apre (trucco). Tutti con il marchio "Velia" in oro.
- Foto: ceretta 8272391 (cera dorata e stecca di legno), laser 263201 (cabina bianca, nessun apparecchio con marchio), corpo 3865676 (oli, lavanda, pietre). La foto del lettino con l'asciugamano era già usata in "Il centro": scartata per non avere doppioni.
- Dati in config.js: "vetrina" in ogni categoria (oggetto o foto, tinta) e "smalti" (colori e tinte).
- Prestazioni: un solo canvas e un solo oggetto alla volta. Il ciclo si ferma quando la vetrina non si vede o la scheda è nascosta, e quando c'è una foto senza oggetti in movimento. Pixel ratio massimo 2. Il modulo si scarica quando il listino è a poco più di uno schermo di distanza.
- Con riduci movimento o senza WebGL: niente 3D (non si scarica), immagini ferme degli oggetti ricavate dal 3D e foto senza zoom.

## Vetrina: foto grandi e 3D piccolo (5/12/2026)
- Ogni categoria ha di nuovo la sua foto grande (le stesse di prima della vetrina 3D). Le foto Pexels nuove di ceretta, laser e corpo sono state tolte.
- Il 3D è una tela piccola nell'angolo in basso a destra (170 px di larghezza sul telefono, 46% della vetrina sul computer): l'oggetto ne occupa circa il 60%, il resto serve a non tagliarlo mentre gira. Entra ed esce sempre dal bordo destro, così non attraversa la foto.
- Il vetro 3D non può vedere la foto dietro di sé: prende il colore medio dell'angolo della foto (calcolato da main.js), così le boccette e il vasetto hanno il colore giusto.
- Foto mani e viso girate in orizzontale (specchio: true in config.js): senza, l'oggetto copriva le unghie e il viso.
- Telefono: meno segmenti nei modelli; la tela è piccola, quindi il lavoro per la scheda grafica è molto minore di prima.

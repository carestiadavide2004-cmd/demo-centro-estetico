# Progresso — demo centro estetico "Velia Beauty Center"

## Punto esatto (5/12/2026)
Sito pubblicato e verificato online: https://carestiadavide2004-cmd.github.io/demo-centro-estetico/

## Passi
- [x] 0. Letti i riferimenti (Fiammalenta, preventivatore, Agendo, Studio Riflesso). Nessuno è stato modificato.
- [x] 1. Direzione (DIREZIONE.md), caratteri locali, librerie locali, foto WebP 720/1440, credits.md, favicon, og.jpg
- [x] 2. config.js e index.html (listino a schede, pacchetti, buoni, centro, contatti, mappa solo con indirizzo)
- [x] 3. Prenotazione: barra, foglio, 14 giorni, orari ogni 30 min, telefono, messaggio WhatsApp nel formato del brief
- [x] 4. Buoni regalo con anteprima in tempo reale
- [x] 5. Agendo pronto e spento (js/agendo.js). Provato con un Firebase finto e con l'emulatore su una copia delle regole: fino a 4 trattamenti in una transazione va, dal quinto no → maxTrattamenti 4
- [x] 6. per-centri-estetici.html, privacy.html, 404.html
- [x] 7. Controlli a 390, 768, 1440 px: nessuno scorrimento laterale, nessun errore, nessuna richiesta esterna, 0 cookie
- [x] 7b. Revisione da designer (5 punti sistemati, vedi DECISIONI.md)
- [x] 8. Repository pubblico "demo-centro-estetico", Pages attivo, verificato online (pagine, 404, prenotazione, buono, link WhatsApp, 0 cookie, nessuna richiesta esterna)

## Foto scelte (Pexels)
Gli originali da 2000 px sono in /private/tmp/claude-501/s/849252466087/scratchpad/orig, una cartella temporanea: se non ci sono più, riscaricarli uno alla volta da
https://images.pexels.com/photos/ID/pexels-photo-ID.jpeg?auto=compress&cs=tinysrgb&w=2000
La prima volta, con 16 richieste insieme, non è arrivata nessuna foto; una alla volta funziona.

| Uso previsto | ID |
|---|---|
| Apertura (mani con roller, sfondo chiaro) | 6663594 |
| Pietre al sole (dettaglio, anche per-centri-estetici) | 6663592 |
| Viso | 6663567, 6663564 |
| Corpo | 6560264, 6724317 |
| Massaggi | 5240644, 6560273 |
| Mani e piedi | 5238084, 9774607 |
| Epilazione | 4672470 (tatuaggio sul piede: ritagliare) |
| Ciglia e sopracciglia | 8558248 |
| Il centro | 11774389, 11774387, 35884499, 35884502 |
| Buono regalo | 15093258 |
| Pacchetti e altro | 6663566, 6663584, 6724305 |

## Versione premium (5/12/2026)
- [x] Apertura a tutta pagina (100svh) con foto Pexels 11774389: ritaglio verticale (telefono e tablet in verticale) e orizzontale (computer), WebP 640/1280/1920. Verticale 1280 = 239 KB, orizzontale 1280 = 96 KB. Caricata per prima (preload con media).
- [x] Barra in alto trasparente sull'apertura, piena quando si scorre.
- [x] Effetti allo scorrimento (vedi DIREZIONE.md). Con "riduci movimento" niente movimento.
- [x] Foto grande del centro sostituita con 35884502 (niente doppioni). Tolte le foto non più usate (apertura-720/1440 e centro-cabina-720/1440), dopo aver controllato che nessun file le usasse.
- [x] Controlli a 375×667, 390, 768 e 1440: testo mai coperto da barra o testata, una sola foto scaricata per misura, nessun errore.

## Listino classico, galleria e boccetta 3D (5/12/2026)
- [x] 1. Listino nuovo in config.js: 7 categorie (Sopracciglia e ciglia, Unghie, Ceretta, Epilazione laser, Viso, Corpo e massaggi, Trucco), 36 servizi con durata e prezzo indicativo. Scorciatoie a pastiglia in alto. Ceretta e laser a zone: più zone nello stesso carrello, si sommano. "Gratuita" per la consulenza laser. Pacchetti nuovi: laser ascelle e inguine 6 sedute, percorso sposa, mani e piedi, pausa relax. per-centri-estetici.html aggiornata.
- [x] 2. "Guarda i lavori" per Unghie, Sopracciglia e ciglia, Trucco: 8 foto Pexels per categoria (assets/img/lavori, 720 e 1280), caricate solo all'apertura. Galleria a tutto schermo: si sfoglia col dito, zoom con due dita o doppio tocco, "Prenota questo".
- [x] 3. Sezione "Colori" dopo il listino: boccetta 3D con Three.js 0.169 in locale (come Nova Pod), 4 schermate, entra da sinistra e gira di 360°, 4 colori con sfondo a strati, didascalie con linea e prezzo "da" dal listino, "Prenota le unghie". Con riduci movimento o senza WebGL: immagine ferma (boccetta-720/1440.webp, ricavata dal 3D) e lista.
- [x] 4. Revisione da designer, 5 punti corretti: (1) foto del pacchetto laser ritagliata su gamba e manipolo, senza la divisa a fumetti; (2) descrizioni del laser meno ripetitive; (3) riga "6 appuntamenti · il primo 50 min" che andava a capo male; (4) riflesso del vetro più morbido; (5) sul telefono la linea della didascalia parte dalla base della boccetta ed è corta. In più: foto verticali della galleria intere anche sul computer, link #unghie che apre la categoria, lista ferma visibile sopra gli strati. File alla versione 4 (main.js e boccetta.js alla 5). Pubblicato.

## Vetrina 3D dentro il listino (5/12/2026)
- [x] 0. Tolta la sezione separata della boccetta (HTML, CSS, codice, dati in config.js, js/boccetta.js, immagini boccetta-*). Three.js resta in js/vendor: serve alla vetrina.
- [x] 1. Vetrina in cima al listino: sotto le pastiglie sul telefono (circa 214 px a 390), colonna ferma a sinistra sul computer. Al cambio categoria l'oggetto vecchio esce da un lato e il nuovo entra dall'altro girando, poi gira piano. Tinta di fondo a strati con opacity.
- [x] 2. Oggetti 3D in js/vetrina.js: mascara (sopracciglia), tre smalti che cambiano colore (unghie), vasetto satinato con coperchio sollevato (viso), rossetto che si apre (trucco). Foto Pexels per ceretta, laser e corpo con la stessa entrata e zoom lento.
- [x] 3. Un solo canvas, caricato quando il listino si avvicina; si ferma fuori schermo e con la scheda nascosta (provato: 0 disegni fuori schermo). Pixel ratio massimo 2. Immagini ferme vetrina-<oggetto>-480/960.webp con riduci movimento o senza WebGL.
- [x] 4. Controlli a 390, 375×667 e 1440: tutte le categorie, entrate e uscite, tinte, foto, "Guarda i lavori", carrello, riduci movimento. Revisione da designer, 3 punti: (1) oggetti più grandi sul telefono, (2) astuccio del rossetto con fasce lucide e marchio, (3) il mascara si apre appena e mostra lo stelo. In più: niente incrocio al centro tra oggetto vecchio e nuovo, pastiglie su due righe anche a 375, 3D scaricato solo quando si comincia a scorrere. File alla versione 5 (main.js 6, vetrina.js 1). Pubblicato.

## Vetrina: foto grandi con il 3D piccolo nell'angolo (5/12/2026)
- [x] Rimesse le foto delle categorie (recuperate dal commit 9b8431c): foto grande con entrata dal lato e zoom lento.
- [x] Oggetto 3D piccolo nell'angolo in basso a destra, sopra la foto (circa 100 px sul telefono, un quarto della vetrina sul computer), entra e esce dal bordo destro e gira piano. Boccette più piccole e vicine. Ceretta, laser e corpo: solo foto.
- [x] Foto mani e viso girate in orizzontale: l'oggetto non copre unghie e viso.
- [x] Tolte le foto vetrina-ceretta/laser/corpo (non più usate). Immagini ferme ritagliate attorno all'oggetto (240 e 480 px).
- [x] Controllo a 390, 375 e 1440, ?v=, pubblicato.

## Da dove ripartire
Fatto. Prossimo passo possibile: accendere Agendo (vedi DECISIONI.md). Per riprovare: `python3 -m http.server` dalla cartella e aprire il sito.
Foto originali in _foto-originali/ (non in git), codici Pexels qui sopra.

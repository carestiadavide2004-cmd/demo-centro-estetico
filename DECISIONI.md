# Decisioni — demo centro estetico

Stato: il sito non è ancora scritto. Qui ci sono le scelte fatte leggendo i progetti di riferimento. Niente è stato ancora provato.

## Cartelle
- Agendo non è in ~/Desktop/"app prenotazioni": si trova in ~/Desktop/"WEB-APP DI PROVA"/"app prenotazioni".

## Stile (da riportare in DIREZIONE.md)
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
- Rischio da provare: Firestore limita le letture fatte dalle regole in una transazione (20). Secondo i conti fatti, 4-5 trattamenti sono il massimo. Oltre: WhatsApp. Da provare con l'emulatore locale su una copia delle regole.
- Trattamenti e pacchetti si abbinano ad Agendo per nome. Se uno manca in Agendo, quella prenotazione passa a WhatsApp.
- Le regole vogliono il telefono: con Agendo acceso il foglio avrà anche il campo telefono.
- Firebase locale in js/vendor/firebase, caricato solo all'apertura della prenotazione. Resta esterno solo reCAPTCHA (App Check): va scritto nella privacy.

## Cosa deve fare Davide in Agendo per accenderlo
1. Creare un'attività di tipo "Centro estetico" (funziona ad appuntamenti) e tenerla pubblicata.
2. Inserire servizi con gli stessi nomi del listino, con durata, prezzo e operatori. Anche i pacchetti, come servizi.
3. Controllare orari, giorni di chiusura e preavviso (il modello parte da 2 ore e 60 giorni).
4. Impostazioni → Sito web: accendere "Ricevi prenotazioni dal sito", scegliere la conferma automatica e scrivere l'indirizzo del sito. Gli orari passano a ogni 30 minuti.
5. Anti-spam (App Check / reCAPTCHA): controllare che il dominio del sito sia tra quelli permessi. Non verificato.
6. Dare a Claude lo slug, cioè la parte dopo /prenota/ nel link pubblico.

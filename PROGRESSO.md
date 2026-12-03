# Progresso — demo centro estetico "Velia Beauty Center"

## Punto esatto (notte del 4/12/2026): lavoro FERMATO su richiesta di Davide
Siamo a metà del passo 1. Il sito non esiste ancora: nessun HTML, CSS, config.js o JS del sito.
Niente è online: nessun repository GitHub creato, nessun push, Pages non attivo.
Davide ha chiesto di non pubblicare e di non fare push quella notte.

## Passi
- [x] 0. Letti i riferimenti (Fiammalenta, preventivatore, Agendo, Studio Riflesso). Nessuno è stato modificato.
- [ ] 1. Direzione, caratteri e foto — A METÀ
  - [x] git init, .gitignore, robots.txt ("Disallow: /")
  - [x] Caratteri in fonts/: Newsreader (normale e corsivo) e Albert Sans, con le licenze
  - [x] Librerie in js/vendor/: GSAP, ScrollTrigger, Leaflet, Firebase 13.0.0 (app, app-check, firestore)
  - [x] Foto scelte (elenco sotto)
  - [ ] Firebase: firebase-app-check.js e firebase-firestore.js importano ancora firebase-app.js da gstatic. Cambiare in ./firebase-app.js
  - [ ] Foto: ritagliare, dare lo stesso tono, WebP in più misure in assets/img, e credits.md
  - [ ] Scrivere DIREZIONE.md, favicon, og.jpg 1200x630
- [ ] 2. config.js e index.html
- [ ] 3. Prenotazione (barra, foglio, messaggio WhatsApp)
- [ ] 4. Buoni regalo con anteprima
- [ ] 5. Agendo: js/agendo.js, spento, da provare solo con dati finti
- [ ] 6. per-centri-estetici.html, privacy.html, 404.html
- [ ] 7. Controlli a 390, 768, 1440 px (foglio, buono, WhatsApp, niente richieste esterne, niente cookie)
- [ ] 8. Repository "demo-centro-estetico", Pages, push e verifica online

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

## Da dove ripartire
Finire il passo 1 (Firebase locale, foto, DIREZIONE.md), poi il passo 2.

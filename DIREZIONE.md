# Direzione artistica — Velia Beauty Center (demo)

## In una frase
Lusso discreto da spa, luminoso e calmo: carta color latte, luce del mattino sul muro, foto di mani e materiali (pietre, lino, crema), mai primi piani insistiti. Il sito si legge come un listino stampato bene.

## Caratteri (in fonts/, woff2, font-display: swap)
- **Newsreader** (variabile, con corsivo) per titoli e prezzi grandi: peso 300–400, interlinea 1,02–1,1. Il corsivo solo per una parola per titolo.
- **Albert Sans** (variabile) per testi e pulsanti: 400 a 17px, 600 per etichette e pulsanti.
- Mai usati nelle altre demo (Fraunces, Figtree, Instrument, Besley, Hanken, Bodoni, Jost, Cormorant).

## Palette (ritoccata dal brief; contrasti calcolati)
| Nome | Hex | Uso |
|---|---|---|
| Latte | #FBF8F4 | fondo principale |
| Avorio | #F3ECE4 | sezioni alternate, schede |
| Cipria | #E8CFC6 | superfici d'accento, buono regalo |
| Rosa antico | #C99A8E | solo decorazione e linee (su latte 2,3:1: mai testo) |
| Rosa profondo | #874F44 | testo d’accento e link su chiaro (6,1:1 su latte, 5,5:1 su avorio) |
| Salvia | #A8B5A0 | decorazione, pastiglie scelte su scuro |
| Salvia scura | #5E6B58 | pulsante principale (testo latte 5,3:1), sezione buoni |
| Cacao | #2E2623 | testi (14:1 su latte), piè di pagina |
| Cacao chiaro | #6A5C55 | testi secondari (6,1:1 su latte; mai su cipria) |
| Ottone | #B08D57 | solo filetti sottili e la cornice del buono |
| Verde WhatsApp | #1F7A4D | solo il pulsante finale che apre WhatsApp (testo bianco 5,3:1) |

Ritocchi: aggiunti "Rosa profondo" e "Cacao chiaro" perché il rosa antico e la salvia, su fondo chiaro, non sono leggibili come testo.

## Firma visiva
- **Il velo**: le foto principali hanno un solo angolo con una curva ampia e morbida, come un telo appoggiato. Le foto si scoprono con una tendina (clip-path) dall'alto.
- **Il listino stampato**: righe sottili, prezzi in Newsreader allineati a destra con cifre tabellari, durata in piccolo maiuscoletto.
- **Il buono**: biglietto color cipria con doppio filetto ottone, che si aggiorna mentre si scrive.

## Spazi e forme
- Margini laterali clamp(20px, 5vw, 72px). Sezioni 72px telefono, 128px computer.
- Pulsanti a pillola, raggio schede 18px, foto con il "velo" (raggio 0 tranne un angolo da 40–120px).
- Aree toccabili ≥ 44px; campi a 16px o più.

## Movimento (GSAP + ScrollTrigger locali)
- Solo transform, opacity e clip-path. Niente scroll-jacking.
- Apertura: foto che si scopre, titolo che sale. Titoli e foto delle sezioni che entrano una volta sola. Leggera parallasse sulle foto del centro.
- Foglio di prenotazione dal basso (360 ms), barra in basso senza animazioni di forma.
- prefers-reduced-motion: tutto visibile subito, nessun movimento.

## Regole da non violare
- Un solo pulsante pieno per vista (salvia scura). Il verde WhatsApp solo per il pulsante finale.
- Niente numeri inventati, recensioni o dati legali: segnaposto chiari.
- Mai testo sopra la parte importante di una foto.

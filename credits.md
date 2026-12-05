# Crediti

## Foto
Tutte le foto vengono da **Pexels** (licenza Pexels: uso gratuito, anche commerciale, senza obbligo di attribuzione).
Scaricate, scaldate leggermente nel tono (stesso trattamento per tutte) e convertite in WebP a 720 e 1440 px di larghezza (le foto della galleria a 720 e 1280).
Nessun video. Le foto delle categorie sono le foto grandi della vetrina del listino.

| File (assets/img/…) | Pagina Pexels |
|---|---|
| apertura-o-*.webp (orizzontale) e apertura-v-*.webp (verticale) | https://www.pexels.com/photo/11774389/ |
| pietre-*.webp | https://www.pexels.com/photo/6663592/ |
| centro-sala-*.webp | https://www.pexels.com/photo/35884502/ |
| centro-ingresso-*.webp | https://www.pexels.com/photo/11774387/ |
| centro-lettino-*.webp | https://www.pexels.com/photo/35884499/ |
| buono-*.webp | https://www.pexels.com/photo/15093258/ |
| pacchetto-sposa-*.webp | https://www.pexels.com/photo/9774607/ |
| pacchetto-massaggi-*.webp | https://www.pexels.com/photo/5240644/ |
| pacchetto-relax-*.webp | https://www.pexels.com/photo/6663566/ |
| prodotti-*.webp | https://www.pexels.com/photo/6724305/ |
| pacchetto-laser-*.webp | https://www.pexels.com/photo/35103880/ |
| ciglia-*.webp | https://www.pexels.com/photo/8558248/ |
| mani-*.webp (nella vetrina è girata in orizzontale) | https://www.pexels.com/photo/5238084/ |
| epilazione-*.webp | https://www.pexels.com/photo/4672470/ |
| laser-*.webp | https://www.pexels.com/photo/16032298/ |
| viso-*.webp (nella vetrina è girata in orizzontale) | https://www.pexels.com/photo/6663567/ |
| massaggi-*.webp | https://www.pexels.com/photo/6560273/ |
| trucco-*.webp | https://www.pexels.com/photo/6662437/ |
| vetrina-mascara, -smalti, -vasetto, -rossetto (240 e 480 px di altezza) | Non sono foto: immagini ferme degli oggetti 3D della vetrina (js/vetrina.js), usate con "riduci movimento" o senza WebGL |

## Galleria "Guarda i lavori" (assets/img/lavori/, WebP a 720 e 1280 px)
Foto di esempio da Pexels, mostrate con la scritta "Foto di esempio". Per una cliente vera si sostituiscono con le sue foto (stessi nomi, oppure nomi nuovi in config.js).

| File | Pagina Pexels |
|---|---|
| unghie-1-*.webp | https://www.pexels.com/photo/939836/ |
| unghie-2-*.webp | https://www.pexels.com/photo/17280274/ |
| unghie-3-*.webp | https://www.pexels.com/photo/939835/ |
| unghie-4-*.webp | https://www.pexels.com/photo/3997386/ |
| unghie-5-*.webp | https://www.pexels.com/photo/16363470/ |
| unghie-6-*.webp | https://www.pexels.com/photo/36207029/ |
| unghie-7-*.webp | https://www.pexels.com/photo/35031996/ |
| unghie-8-*.webp | https://www.pexels.com/photo/17471377/ |
| ciglia-1-*.webp | https://www.pexels.com/photo/3373735/ |
| ciglia-2-*.webp | https://www.pexels.com/photo/4187663/ |
| ciglia-3-*.webp | https://www.pexels.com/photo/5177994/ |
| ciglia-4-*.webp | https://www.pexels.com/photo/7298692/ |
| ciglia-5-*.webp | https://www.pexels.com/photo/7479587/ |
| ciglia-6-*.webp | https://www.pexels.com/photo/7479974/ |
| ciglia-7-*.webp | https://www.pexels.com/photo/21412169/ |
| ciglia-8-*.webp | https://www.pexels.com/photo/5128220/ |
| trucco-1-*.webp | https://www.pexels.com/photo/3762408/ |
| trucco-2-*.webp | https://www.pexels.com/photo/7479534/ |
| trucco-3-*.webp | https://www.pexels.com/photo/1383537/ |
| trucco-4-*.webp | https://www.pexels.com/photo/4006692/ |
| trucco-5-*.webp | https://www.pexels.com/photo/3912572/ |
| trucco-6-*.webp | https://www.pexels.com/photo/3813896/ |
| trucco-7-*.webp | https://www.pexels.com/photo/11956948/ |
| trucco-8-*.webp | https://www.pexels.com/photo/2498430/ |

## Caratteri
- Newsreader — SIL Open Font License 1.1 (fonts/newsreader-OFL.txt)
- Albert Sans — SIL Open Font License 1.1 (fonts/albert-sans-OFL.txt)

## Librerie (tutte dentro il sito, nessun CDN)
- GSAP 3 e ScrollTrigger (licenza standard GreenSock, gratuita)
- Leaflet (BSD-2), con mappe © OpenStreetMap, caricate solo al tocco
- Three.js 0.169 (MIT, js/vendor/three-0.169), la stessa versione della demo Nova Pod. Caricato solo quando il listino si avvicina, per la vetrina 3D. Una piccola modifica segnata nel file: il colore dietro il vetro.
- Firebase JS SDK 13.0.0 (Apache 2.0), caricato solo se Agendo è acceso e solo all'apertura della prenotazione

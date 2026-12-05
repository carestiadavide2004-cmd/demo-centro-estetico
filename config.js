/* =====================================================================
   VELIA BEAUTY CENTER — CONFIGURAZIONE DEL SITO
   ---------------------------------------------------------------------
   Per adattare il sito a un centro vero si cambia SOLO questo file.
   Le righe con  // SEGNAPOSTO  vanno sostituite con i dati veri.
   ===================================================================== */

window.CONFIG = {

  demo: true, // true = mostra le scritte "Progetto dimostrativo". Per un cliente vero: false

  /* ---------- DATI DEL CENTRO ---------- */
  centro: {
    nome: "Velia Beauty Center",
    nomeBreve: "Velia",
    sottotitolo: "Beauty Center",
    citta: "Pescara",
    telefono: "324 080 6426",          // come si legge
    telefonoLink: "+393240806426",     // come si compone
    whatsapp: "393240806426",          // solo cifre, con 39 davanti
    email: "info@esempio.it",          // SEGNAPOSTO
    // Indirizzo: se via è vuota la mappa NON compare (e non si scarica niente).
    // lat e lng servono alla mappa: si leggono su openstreetmap.org (tasto destro → "Mostra indirizzo").
    indirizzo: { via: "", cap: "", citta: "Pescara", provincia: "PE", lat: null, lng: null }, // SEGNAPOSTO
    social: {
      instagram: { nome: "@veliabeauty", url: "" },  // SEGNAPOSTO: link vuoto = solo testo
      facebook: { nome: "Velia Beauty Center", url: "" } // SEGNAPOSTO
    },
    url: "https://carestiadavide2004-cmd.github.io/demo-centro-estetico/"
  },

  /* ---------- DATI LEGALI (footer e privacy) ---------- */
  legale: {
    ragioneSociale: "Nome attività S.r.l.",   // SEGNAPOSTO
    piva: "00000000000",                      // SEGNAPOSTO
    sede: "Sede legale, Pescara",             // SEGNAPOSTO
    emailPrivacy: "privacy@esempio.it",       // SEGNAPOSTO
    aggiornamentoPrivacy: "5 dicembre 2026"
  },

  /* ---------- ORARI ----------
     0 = domenica, 1 = lunedì ... 6 = sabato.  [] = chiuso.
     Con pausa pranzo: [["09:00","13:00"], ["15:00","19:30"]]  */
  orari: {
    1: [],
    2: [["09:30", "19:30"]],
    3: [["09:30", "19:30"]],
    4: [["09:30", "19:30"]],
    5: [["09:30", "19:30"]],
    6: [["09:00", "17:00"]],
    0: []
  },
  // Giorni di chiusura straordinaria (ferie, festività): "AAAA-MM-GG"
  chiusure: ["2026-12-08", "2026-12-25", "2026-12-26", "2027-01-01", "2027-01-06"],

  /* ---------- PRENOTAZIONE ---------- */
  prenotazione: {
    giorni: 14,             // quanti giorni si vedono, a partire da oggi
    intervallo: 30,         // orari ogni 30 minuti
    anticipoMinuti: 60      // per oggi: solo orari almeno 1 ora dopo adesso
  },

  /* ---------- AGENDO (prenotazioni con orari liberi veri) ----------
     attivo: false = il cliente manda la richiesta su WhatsApp (come ora).
     attivo: true  = il sito legge da Agendo gli orari liberi e salva lì la prenotazione.
     slug: la parte finale del link pubblico di Agendo (…/prenota/<slug>).
     Se Agendo non risponde, il sito torna da solo a WhatsApp.
     I trattamenti si abbinano a quelli di Agendo PER NOME (maiuscole e accenti non contano).
     Istruzioni complete in DECISIONI.md.
     La configurazione Firebase qui sotto è pubblica per natura: non contiene password. */
  agendo: {
    attivo: false,
    slug: "",
    maxTrattamenti: 4,      // oltre questo numero la prenotazione passa a WhatsApp
    appCheckSiteKey: "6LcaP_otAAAAACYeT1E2h0CFvpEplZ8cIaGfg1vC",
    firebase: {
      apiKey: "AIzaSyCby7n0tVroB-t5s4NDCI-EyORJXj6LaxU",
      authDomain: "app-prenotazioni-dbe8b.firebaseapp.com",
      projectId: "app-prenotazioni-dbe8b",
      storageBucket: "app-prenotazioni-dbe8b.firebasestorage.app",
      messagingSenderId: "545925371307",
      appId: "1:545925371307:web:8dd60ff727b644ba4c2eee"
    }
  },

  /* ---------- LISTINO ----------
     Ogni trattamento: id (unico, senza spazi), nome, descrizione breve,
     durata in minuti, prezzo in euro.  da: true = scrive "da 45 €".  prezzo: 0 = "Gratuita".
     Per togliere un trattamento basta cancellare la sua riga.
     Categoria: breve = nome sulla pastiglia in alto; foto = file in assets/img senza "-720.webp";
     zone: true = si possono aggiungere più zone (durata e prezzo si sommano);
     lavori = le foto della galleria "Guarda i lavori" (in assets/img/lavori, senza "-720.webp"):
     per una cliente vera basta mettere le sue foto con gli stessi nomi, o cambiare i nomi qui.
     trattamento = l'id del trattamento che il pulsante "Prenota questo" aggiunge.  */
  /* Vetrina in cima al listino: per ogni categoria la foto grande (assets/img/<foto>-720 e -1440)
     e, se c'è, un piccolo oggetto 3D nell'angolo in basso a destra (mascara, smalti, vasetto, rossetto).
     tinta: il colore chiaro che si vede mentre le foto cambiano.
     specchio: true gira la foto in orizzontale, così mani o viso non stanno sotto l'oggetto. */
  smalti: [
    { nome: "Cipria", smalto: "#D9A6A0", tinta: "#F6E5E1" },
    { nome: "Rosso classico", smalto: "#A3172A", tinta: "#F5DFDC" },
    { nome: "Nude", smalto: "#C9A28C", tinta: "#F4EAE1" },
    { nome: "Bordeaux", smalto: "#5E1626", tinta: "#F0E0E3" }
  ],

  categorie: [
    {
      id: "sopracciglia", nome: "Sopracciglia e ciglia", breve: "Sopracciglia",
      vetrina: { foto: "ciglia", oggetto: "mascara", tinta: "#EFE5E8", alt: "Estetista che pettina il sopracciglio di una cliente con uno scovolino" },
      intro: "Sguardo definito senza trucco: forma, laminazione, tinta ed extension.",
      trattamenti: [
        { id: "definizione-sopracciglia", nome: "Definizione sopracciglia", descrizione: "Forma studiata sul viso, con pinzetta e cera.", durata: 20, prezzo: 12 },
        { id: "laminazione-sopracciglia", nome: "Laminazione sopracciglia", descrizione: "Peli pettinati e fissati, per sopracciglia piene e ordinate. Con definizione.", durata: 45, prezzo: 35 },
        { id: "tinta-sopracciglia", nome: "Tinta sopracciglia", descrizione: "Colore naturale scelto sul tuo tono di capelli.", durata: 15, prezzo: 10 },
        { id: "laminazione-ciglia", nome: "Laminazione ciglia", descrizione: "Ciglia curve e più visibili per circa sei settimane, con tinta.", durata: 60, prezzo: 45 },
        { id: "extension-ciglia", nome: "Extension ciglia, applicazione", descrizione: "Una a una, effetto naturale o più intenso.", durata: 120, prezzo: 70, da: true },
        { id: "extension-refill", nome: "Extension ciglia, refill", descrizione: "Ritocco entro tre settimane dall'applicazione.", durata: 60, prezzo: 40 }
      ],
      lavori: [
        { foto: "ciglia-1", trattamento: "definizione-sopracciglia", didascalia: "Definizione sopracciglia", alt: "Occhio castano con sopracciglio definito e ciglia naturali" },
        { foto: "ciglia-3", trattamento: "definizione-sopracciglia", didascalia: "Definizione con pinzetta", alt: "Estetista con guanti neri che definisce il sopracciglio di una cliente a occhi chiusi" },
        { foto: "ciglia-2", trattamento: "laminazione-sopracciglia", didascalia: "Sopracciglia pettinate e piene", alt: "Primo piano di occhio verde con sopracciglio folto e ordinato" },
        { foto: "ciglia-6", trattamento: "tinta-sopracciglia", didascalia: "Tinta sopracciglia naturale", alt: "Occhio azzurro con sopracciglio chiaro e ciglia con mascara" },
        { foto: "ciglia-4", trattamento: "laminazione-ciglia", didascalia: "Laminazione ciglia", alt: "Ragazza che guarda in alto, con ciglia curve e sopracciglio definito" },
        { foto: "ciglia-5", trattamento: "laminazione-ciglia", didascalia: "Ciglia curve e piene", alt: "Ciglia lunghe e curve di un occhio chiuso, in primo piano" },
        { foto: "ciglia-7", trattamento: "extension-ciglia", didascalia: "Extension effetto volume", alt: "Occhio con extension ciglia folte e curve" },
        { foto: "ciglia-8", trattamento: "extension-ciglia", didascalia: "Extension, applicazione una a una", alt: "Estetista che applica le extension con le pinzette su una cliente sdraiata" }
      ]
    },
    {
      id: "unghie", nome: "Unghie",
      vetrina: { foto: "mani", specchio: true, oggetto: "smalti", tinta: "#F5DFDC", alt: "Manicure con lima bianca su un tavolo chiaro, con lo smalto accanto" },
      intro: "Mani e piedi curati, con smalto classico, semipermanente o gel.",
      trattamenti: [
        { id: "manicure", nome: "Manicure", descrizione: "Forma, cuticole, massaggio alle mani e smalto classico.", durata: 40, prezzo: 18 },
        { id: "semipermanente-mani", nome: "Smalto semipermanente mani", descrizione: "Preparazione dell'unghia e colore che dura fino a tre settimane.", durata: 50, prezzo: 28 },
        { id: "ricostruzione-gel", nome: "Ricostruzione in gel", descrizione: "Allungamento e forma su misura, con colore a scelta.", durata: 90, prezzo: 55, da: true },
        { id: "refill-gel", nome: "Refill gel", descrizione: "Ricrescita, forma e colore nuovo, ogni tre o quattro settimane.", durata: 75, prezzo: 40 },
        { id: "rimozione-semi", nome: "Rimozione semipermanente", descrizione: "Senza limare l'unghia, con trattamento nutriente finale.", durata: 20, prezzo: 10 },
        { id: "pedicure", nome: "Pedicure estetico", descrizione: "Pediluvio, cuticole, levigatura dei talloni e smalto classico.", durata: 50, prezzo: 28 },
        { id: "pedicure-semi", nome: "Pedicure con semipermanente", descrizione: "Pedicure estetico con colore a lunga durata.", durata: 60, prezzo: 35 }
      ],
      lavori: [
        { foto: "unghie-1", trattamento: "manicure", didascalia: "Manicure rosa cipria", alt: "Mano con unghie corte smaltate di rosa chiaro, su fondo sfocato" },
        { foto: "unghie-3", trattamento: "semipermanente-mani", didascalia: "Semipermanente lilla", alt: "Mano con unghie ovali color lilla, su fondo rosa chiaro" },
        { foto: "unghie-4", trattamento: "semipermanente-mani", didascalia: "Semipermanente rosso classico", alt: "Mani con unghie corte rosso classico, accanto alla boccetta dello smalto" },
        { foto: "unghie-7", trattamento: "semipermanente-mani", didascalia: "Semipermanente rosa con decoro", alt: "Mano con unghie a mandorla rosa decorate e un anello d'oro, su fondo scuro" },
        { foto: "unghie-2", trattamento: "ricostruzione-gel", didascalia: "Gel nude con glitter", alt: "Mani con unghie lunghe nude e due unghie con glitter argento" },
        { foto: "unghie-5", trattamento: "ricostruzione-gel", didascalia: "Mandorla nude", alt: "Mani con unghie a mandorla color nude su un telo rosa" },
        { foto: "unghie-6", trattamento: "ricostruzione-gel", didascalia: "Gel nude con dettagli oro", alt: "Mani con unghie lunghe nude e decori dorati, su fondo azzurro" },
        { foto: "unghie-8", trattamento: "ricostruzione-gel", didascalia: "Gel rosa con fiori dipinti", alt: "Mani con unghie lunghe sfumate di rosa e piccoli fiori dipinti" }
      ]
    },
    {
      id: "ceretta", nome: "Ceretta", zone: true,
      vetrina: { foto: "epilazione", tinta: "#F3EADB", alt: "Gambe lisce sul bordo di una vasca bianca, accanto a una pianta" },
      intro: "Cera tiepida o brasiliana, con prodotti delicati e lozione lenitiva.",
      trattamenti: [
        { id: "ceretta-gambe", nome: "Gambe intere", descrizione: "Dalla caviglia all'inguine.", durata: 40, prezzo: 25 },
        { id: "ceretta-mezza-gamba", nome: "Mezza gamba", descrizione: "Dalla caviglia al ginocchio.", durata: 25, prezzo: 15 },
        { id: "ceretta-inguine", nome: "Inguine", descrizione: "Linea del costume, con cera per zone delicate.", durata: 15, prezzo: 10 },
        { id: "ceretta-inguine-totale", nome: "Inguine totale", descrizione: "Con cera brasiliana, adatta alla pelle sottile.", durata: 25, prezzo: 20 },
        { id: "ceretta-ascelle", nome: "Ascelle", descrizione: "Con cera brasiliana.", durata: 10, prezzo: 8 },
        { id: "ceretta-braccia", nome: "Braccia", descrizione: "Braccia intere, dal polso alla spalla.", durata: 20, prezzo: 15 },
        { id: "ceretta-baffetto", nome: "Baffetto", descrizione: "Con cera a bassa temperatura.", durata: 10, prezzo: 5 },
        { id: "ceretta-viso", nome: "Viso completo", descrizione: "Baffetto, mento, guance e sopracciglia.", durata: 25, prezzo: 18 }
      ]
    },
    {
      id: "laser", nome: "Epilazione laser", breve: "Laser", zone: true,
      vetrina: { foto: "laser", tinta: "#EDEFEC", alt: "Manipolo bianco del laser appoggiato sulla gamba di una cliente, su un lettino" },
      intro: "Laser a diodo, con una seduta ogni quattro-sei settimane. Si comincia sempre da una consulenza.",
      trattamenti: [
        { id: "laser-consulenza", nome: "Consulenza e prova", descrizione: "La prima volta: guardiamo pelle e peli e facciamo una prova su una piccola zona.", durata: 30, prezzo: 0 },
        { id: "laser-viso", nome: "Viso", descrizione: "Baffetto e mento, una seduta.", durata: 20, prezzo: 30 },
        { id: "laser-ascelle", nome: "Ascelle", descrizione: "Tutte e due, una seduta.", durata: 20, prezzo: 35 },
        { id: "laser-inguine", nome: "Inguine", descrizione: "Linea del costume o totale, una seduta.", durata: 30, prezzo: 45, da: true },
        { id: "laser-mezza-gamba", nome: "Mezza gamba", descrizione: "Dalla caviglia al ginocchio, una seduta.", durata: 40, prezzo: 70 },
        { id: "laser-gambe", nome: "Gambe intere", descrizione: "Dalla caviglia all'inguine, una seduta.", durata: 60, prezzo: 120 }
      ],
      nota: "Pacchetti da 6 sedute"
    },
    {
      id: "viso", nome: "Viso",
      vetrina: { foto: "viso", specchio: true, oggetto: "vasetto", tinta: "#EAEDE5", alt: "Massaggio al viso con pietra gua sha, mani dell'estetista e telo rosa" },
      intro: "Pelle pulita, idratata e luminosa, con prodotti scelti per il tuo tipo di pelle.",
      trattamenti: [
        { id: "pulizia-viso", nome: "Pulizia viso", descrizione: "Detersione, vapore, estrazione delicata e maschera finale.", durata: 60, prezzo: 50 },
        { id: "idratante-viso", nome: "Trattamento idratante", descrizione: "Siero e maschera all'acido ialuronico, per pelli secche o stanche.", durata: 50, prezzo: 45 },
        { id: "antieta-viso", nome: "Trattamento anti-età", descrizione: "Siero concentrato, massaggio liftante e maschera in tessuto.", durata: 75, prezzo: 65 }
      ]
    },
    {
      id: "corpo", nome: "Corpo e massaggi", breve: "Corpo",
      vetrina: { foto: "massaggi", tinta: "#F0E8DF", alt: "Schiena con pietre calde nere allineate, su un lettino bianco" },
      intro: "Per staccare, sciogliere le tensioni o sentire le gambe più leggere.",
      trattamenti: [
        { id: "massaggio-rilassante", nome: "Massaggio rilassante", descrizione: "Movimenti lenti e avvolgenti con olio tiepido, su tutto il corpo.", durata: 50, prezzo: 45 },
        { id: "massaggio-drenante", nome: "Massaggio drenante", descrizione: "Manovre ritmiche su gambe e addome, per la ritenzione.", durata: 50, prezzo: 50 },
        { id: "pressoterapia", nome: "Pressoterapia", descrizione: "Gambali a pressione dolce per la sensazione di gambe pesanti.", durata: 40, prezzo: 30 }
      ]
    },
    {
      id: "trucco", nome: "Trucco",
      vetrina: { foto: "trucco", oggetto: "rossetto", tinta: "#F3E2DF", alt: "Palette di ombretti nei toni del rosa, del beige e del marrone" },
      intro: "Per un giorno qualunque, una sera speciale o il tuo matrimonio.",
      trattamenti: [
        { id: "trucco-giorno", nome: "Trucco giorno", descrizione: "Pelle luminosa e occhi leggeri, che durano fino a sera.", durata: 40, prezzo: 30 },
        { id: "trucco-evento", nome: "Trucco evento", descrizione: "Per una cerimonia o una serata: occhi più intensi e fissaggio lungo.", durata: 60, prezzo: 50 },
        { id: "trucco-sposa", nome: "Trucco sposa con prova", descrizione: "Una prova nelle settimane prima e il trucco il giorno del matrimonio. Qui prenoti la prova.", durata: 90, prezzo: 180, da: true }
      ],
      lavori: [
        { foto: "trucco-1", trattamento: "trucco-giorno", didascalia: "Trucco giorno luminoso", alt: "Ragazza sorridente a occhi chiusi, con pelle luminosa e labbra rosa" },
        { foto: "trucco-3", trattamento: "trucco-giorno", didascalia: "Ombretto sfumato e mascara", alt: "Truccatrice che applica il mascara su un occhio con ombretto grigio sfumato" },
        { foto: "trucco-2", trattamento: "trucco-evento", didascalia: "Occhi luminosi, effetto bagnato", alt: "Primo piano di occhio con palpebra lucida e ciglia lunghe" },
        { foto: "trucco-4", trattamento: "trucco-evento", didascalia: "Smokey marrone", alt: "Occhio con trucco smokey marrone e ciglia folte, mentre si sfuma l'ombretto" },
        { foto: "trucco-5", trattamento: "trucco-evento", didascalia: "Ombretto rosa intenso", alt: "Viso con ombretto rosa acceso, pelle luminosa e labbra rosate" },
        { foto: "trucco-6", trattamento: "trucco-evento", didascalia: "Ombretto con punto luce", alt: "Truccatrice che applica un ombretto chiaro e brillante su una cliente" },
        { foto: "trucco-7", trattamento: "trucco-evento", didascalia: "Rossetto rosso classico", alt: "Sorriso con rossetto rosso classico, vicino a un telo bianco" },
        { foto: "trucco-8", trattamento: "trucco-sposa", didascalia: "Trucco sposa", alt: "Sposa con occhi chiusi, ombretto dorato, ciglia lunghe e gioielli" }
      ]
    }
  ],

  /* ---------- PACCHETTI E PROMOZIONI ----------
     include: i trattamenti del listino compresi (con quante volte).
     Il prezzo "invece di" si calcola da solo dal listino.
     durata: la durata del PRIMO appuntamento (quello che si prenota dal sito).
     sedute: quanti appuntamenti in tutto.  */
  pacchetti: [
    {
      id: "pacchetto-laser", nome: "Laser ascelle e inguine", etichetta: "6 sedute", foto: "pacchetto-laser",
      alt: "Manipolo del laser appoggiato sulla gamba di una cliente, sul lettino bianco",
      descrizione: "Sei sedute per due zone, una ogni quattro-sei settimane. Prima serve la consulenza gratuita.",
      include: [{ id: "laser-ascelle", volte: 6 }, { id: "laser-inguine", volte: 6 }],
      durata: 50, sedute: 6, prezzo: 390
    },
    {
      id: "pacchetto-sposa", nome: "Percorso sposa", etichetta: "Per il giorno del sì", foto: "pacchetto-sposa",
      alt: "Mano che prende della crema da un vasetto bianco, su fondo beige",
      descrizione: "Viso, sguardo, mani, piedi e trucco con prova. Le date si fissano insieme.",
      include: [{ id: "pulizia-viso" }, { id: "laminazione-ciglia" }, { id: "semipermanente-mani" }, { id: "pedicure-semi" }, { id: "trucco-sposa" }],
      durata: 60, sedute: 5, prezzo: 290
    },
    {
      id: "pacchetto-mani-piedi", nome: "Mani e piedi", etichetta: "In un appuntamento", foto: "pacchetto-relax",
      alt: "Massaggio ai piedi su un lettino con telo beige",
      descrizione: "Semipermanente mani e pedicure con semipermanente, uno dopo l'altro.",
      include: [{ id: "semipermanente-mani" }, { id: "pedicure-semi" }],
      durata: 110, sedute: 1, prezzo: 55
    },
    {
      id: "pacchetto-relax", nome: "Pausa relax", etichetta: "Gambe leggere", foto: "pacchetto-massaggi",
      alt: "Mani che massaggiano una schiena, con luci calde sullo sfondo",
      descrizione: "Massaggio rilassante e pressoterapia nello stesso pomeriggio.",
      include: [{ id: "massaggio-rilassante" }, { id: "pressoterapia" }],
      durata: 90, sedute: 1, prezzo: 65
    }
  ],

  /* ---------- BUONI REGALO ---------- */
  buoni: {
    importi: [50, 80, 100, 150],
    minimoLibero: 20,
    massimoLibero: 1000,
    validita: "12 mesi"   // si legge sul buono
  }
};

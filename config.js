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
     durata in minuti, prezzo in euro.  da: true = scrive "da 45 €".
     Per togliere un trattamento basta cancellare la sua riga.
     foto: nome del file in assets/img senza "-720.webp"  */
  categorie: [
    {
      id: "viso", nome: "Viso", foto: "viso",
      alt: "Massaggio al viso con pietra gua sha, mani dell'estetista e telo rosa",
      intro: "Pelle pulita, idratata e luminosa, con prodotti scelti per il tuo tipo di pelle.",
      trattamenti: [
        { id: "pulizia-viso", nome: "Pulizia viso profonda", descrizione: "Detersione, vapore, estrazione delicata e maschera finale.", durata: 60, prezzo: 50 },
        { id: "idratante-viso", nome: "Trattamento idratante", descrizione: "Siero e maschera all'acido ialuronico, per pelli secche o stanche.", durata: 50, prezzo: 45 },
        { id: "peeling-viso", nome: "Peeling delicato", descrizione: "Esfoliazione con acidi della frutta, adatta anche alle pelli sensibili.", durata: 45, prezzo: 55 },
        { id: "antieta-viso", nome: "Rituale antietà", descrizione: "Siero concentrato, massaggio liftante e maschera in tessuto.", durata: 75, prezzo: 70 },
        { id: "gua-sha", nome: "Massaggio viso gua sha", descrizione: "Pietra di quarzo rosa per sgonfiare e distendere i lineamenti.", durata: 30, prezzo: 30 }
      ]
    },
    {
      id: "corpo", nome: "Corpo", foto: "corpo",
      alt: "Mano che tiene un tampone di erbe davanti a una finestra con le veneziane",
      intro: "Trattamenti per gambe leggere, pelle liscia e tessuti più tonici.",
      trattamenti: [
        { id: "scrub-corpo", nome: "Scrub e idratazione", descrizione: "Sali fini e oli vegetali, poi crema nutriente su tutto il corpo.", durata: 50, prezzo: 45 },
        { id: "fanghi", nome: "Fanghi drenanti", descrizione: "Argilla tiepida su gambe e addome, con bendaggio caldo.", durata: 60, prezzo: 50 },
        { id: "pressoterapia", nome: "Pressoterapia", descrizione: "Gambali a pressione dolce per la sensazione di gambe pesanti.", durata: 40, prezzo: 30 },
        { id: "rassodante", nome: "Trattamento rassodante", descrizione: "Massaggio tonificante e crema specifica per glutei e braccia.", durata: 60, prezzo: 55 }
      ]
    },
    {
      id: "massaggi", nome: "Massaggi", foto: "massaggi",
      alt: "Schiena con pietre calde nere allineate, su un lettino bianco",
      intro: "Manualità diverse per sciogliere le tensioni o semplicemente staccare.",
      trattamenti: [
        { id: "massaggio-rilassante", nome: "Massaggio rilassante", descrizione: "Movimenti lenti e avvolgenti con olio tiepido, su tutto il corpo.", durata: 50, prezzo: 45 },
        { id: "decontratturante", nome: "Massaggio decontratturante", descrizione: "Pressioni profonde su schiena, collo e spalle.", durata: 50, prezzo: 50 },
        { id: "pietre-calde", nome: "Massaggio con pietre calde", descrizione: "Pietre di basalto tiepide che scaldano e distendono i muscoli.", durata: 75, prezzo: 65 },
        { id: "linfodrenaggio", nome: "Linfodrenaggio manuale", descrizione: "Manovre leggere e ritmiche per gambe gonfie e ritenzione.", durata: 60, prezzo: 55 },
        { id: "schiena-cervicale", nome: "Schiena e cervicale", descrizione: "Massaggio mirato, ideale in pausa pranzo.", durata: 30, prezzo: 30 }
      ]
    },
    {
      id: "mani-piedi", nome: "Mani e piedi", foto: "mani",
      alt: "Manicure con lima bianca su un tavolo chiaro, con lo smalto accanto",
      intro: "Cura delle unghie e della pelle, con smalto classico o semipermanente.",
      trattamenti: [
        { id: "manicure", nome: "Manicure classica", descrizione: "Forma, cuticole, massaggio alle mani e smalto a scelta.", durata: 40, prezzo: 18 },
        { id: "semipermanente-mani", nome: "Semipermanente mani", descrizione: "Preparazione dell'unghia e colore che dura fino a tre settimane.", durata: 50, prezzo: 28 },
        { id: "pedicure", nome: "Pedicure estetica", descrizione: "Pediluvio, cuticole, levigatura dei talloni e smalto.", durata: 50, prezzo: 28 },
        { id: "pedicure-semi", nome: "Pedicure con semipermanente", descrizione: "Pedicure completa con colore a lunga durata.", durata: 60, prezzo: 35 },
        { id: "ricostruzione", nome: "Ricostruzione in gel", descrizione: "Allungamento e forma su misura, con colore a scelta.", durata: 90, prezzo: 55, da: true }
      ]
    },
    {
      id: "epilazione", nome: "Epilazione", foto: "epilazione",
      alt: "Gambe lisce sul bordo di una vasca bianca, accanto a una pianta",
      intro: "Cera tiepida o brasiliana, con prodotti delicati e lenitivi.",
      trattamenti: [
        { id: "gambe-complete", nome: "Gambe complete", descrizione: "Cera tiepida dalla caviglia all'inguine, con lozione lenitiva.", durata: 40, prezzo: 28 },
        { id: "mezza-gamba", nome: "Mezza gamba", descrizione: "Dalla caviglia al ginocchio.", durata: 25, prezzo: 16 },
        { id: "inguine", nome: "Inguine", descrizione: "Classico o brasiliano, con cera per zone delicate.", durata: 20, prezzo: 12, da: true },
        { id: "ascelle", nome: "Ascelle", descrizione: "Cera brasiliana, adatta alla pelle sottile.", durata: 15, prezzo: 8 },
        { id: "viso-epilazione", nome: "Labbro e mento", descrizione: "Con cera a bassa temperatura.", durata: 15, prezzo: 8 }
      ]
    },
    {
      id: "ciglia", nome: "Ciglia e sopracciglia", foto: "ciglia",
      alt: "Estetista che pettina il sopracciglio di una cliente con uno scovolino",
      intro: "Sguardo definito senza trucco: laminazione, tinta e forma su misura.",
      trattamenti: [
        { id: "laminazione-ciglia", nome: "Laminazione ciglia", descrizione: "Ciglia curve e più visibili per circa sei settimane, con tinta.", durata: 60, prezzo: 45 },
        { id: "laminazione-sopracciglia", nome: "Laminazione sopracciglia", descrizione: "Peli pettinati e fissati, per sopracciglia piene e ordinate.", durata: 45, prezzo: 35 },
        { id: "forma-sopracciglia", nome: "Forma sopracciglia", descrizione: "Disegno studiato sul viso, con pinzetta e cera.", durata: 20, prezzo: 12 },
        { id: "tinta-ciglia", nome: "Tinta ciglia", descrizione: "Colore naturale che dura alcune settimane.", durata: 20, prezzo: 15 },
        { id: "extension-ciglia", nome: "Extension ciglia uno a uno", descrizione: "Applicazione completa, effetto naturale o più intenso.", durata: 120, prezzo: 70, da: true }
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
      id: "pacchetto-rituale", nome: "Rituale viso e mani", etichetta: "In un pomeriggio", foto: "pacchetto-rituale",
      alt: "Mani che tengono un roller e una pietra gua sha di quarzo rosa",
      descrizione: "Pulizia viso profonda e manicure nello stesso pomeriggio.",
      include: [{ id: "pulizia-viso" }, { id: "manicure" }],
      durata: 100, sedute: 1, prezzo: 60
    },
    {
      id: "pacchetto-massaggi", nome: "5 massaggi rilassanti", etichetta: "5 sedute", foto: "pacchetto-massaggi",
      alt: "Mani che massaggiano una schiena, con luci calde sullo sfondo",
      descrizione: "Cinque sedute da 50 minuti, da usare entro tre mesi.",
      include: [{ id: "massaggio-rilassante", volte: 5 }],
      durata: 50, sedute: 5, prezzo: 200
    },
    {
      id: "pacchetto-sposa", nome: "Percorso sposa", etichetta: "Per il giorno del sì", foto: "pacchetto-sposa",
      alt: "Mano che prende della crema da un vasetto bianco, su fondo beige",
      descrizione: "Quattro appuntamenti nelle settimane prima del matrimonio. Le date si fissano insieme.",
      include: [{ id: "pulizia-viso" }, { id: "laminazione-ciglia" }, { id: "semipermanente-mani" }, { id: "pedicure" }],
      durata: 60, sedute: 4, prezzo: 140
    },
    {
      id: "pacchetto-relax", nome: "Pausa relax", etichetta: "Due ore per te", foto: "pacchetto-relax",
      alt: "Massaggio ai piedi su un lettino con telo beige",
      descrizione: "Scrub corpo e massaggio con pietre calde, uno dopo l'altro.",
      include: [{ id: "scrub-corpo" }, { id: "pietre-calde" }],
      durata: 125, sedute: 1, prezzo: 100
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

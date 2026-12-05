/* ==========================================================================
   VELIA · main.js — listino, pacchetti, prenotazione (WhatsApp o Agendo),
   buoni regalo e mappa al tocco.
   ========================================================================== */
(function () {
  'use strict';

  var V = window.VB, C = V.C, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ICONA = function (id, cls) { return '<svg class="ic ' + (cls || '') + '" aria-hidden="true"><use href="img/icone.svg?v=6#' + id + '"/></svg>'; };
  var norm = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); };

  /* ---------- Dati dal listino ---------- */
  var VOCI = {}; // id -> { id, nome, durata, prezzo, da, tipo: 't'|'p', ... }
  // Nelle categorie a zone (ceretta, laser) il nome completo dice anche la categoria: "Ceretta ascelle", "Laser ascelle"
  C.categorie.forEach(function (cat) {
    cat.trattamenti.forEach(function (t) {
      var nome = cat.zone ? (cat.breve || cat.nome) + ' ' + t.nome.charAt(0).toLowerCase() + t.nome.slice(1) : t.nome;
      VOCI[t.id] = Object.assign({ tipo: 't', categoria: cat.id }, t, { nome: nome, nomeBreve: t.nome });
    });
  });
  function prezzoTxt(v) { return v.prezzo === 0 ? 'Gratuita' : (v.da ? 'da ' : '') + V.euro(v.prezzo); }
  function prezzoWa(v) { return v.prezzo === 0 ? 'gratuita' : (v.da ? 'da ' : '') + V.euroWa(v.prezzo); }
  C.pacchetti.forEach(function (p) {
    var invece = p.include.reduce(function (s, x) { var t = VOCI[x.id]; return s + (t ? t.prezzo * (x.volte || 1) : 0); }, 0);
    VOCI[p.id] = Object.assign({ tipo: 'p', invece: invece }, p);
  });

  /* ---------- Prenotazione: le voci scelte (salvate solo nel browser) ---------- */
  var CHIAVE = 'velia:prenotazione';
  var scelte = [];
  try { scelte = (JSON.parse(localStorage.getItem(CHIAVE)) || []).filter(function (id) { return VOCI[id]; }); } catch (e) { scelte = []; }
  function salva() { try { localStorage.setItem(CHIAVE, JSON.stringify(scelte)); } catch (e) { /* niente */ } }
  function totali() {
    return scelte.reduce(function (t, id) { var v = VOCI[id]; t.durata += v.durata; t.prezzo += v.prezzo; return t; }, { durata: 0, prezzo: 0 });
  }
  function haDa() { return scelte.some(function (id) { return VOCI[id].da; }); }

  /* ---------- Listino ---------- */
  var boxSchede = $('[data-schede]'), boxListino = $('[data-listino]');
  function htmlVoce(t, cat) {
    var foto = (cat.lavori || []).filter(function (l) { return l.trattamento === t.id; }).length;
    var prezzo = t.prezzo === 0 ? '<span class="voce__prezzo voce__prezzo--gratis">Gratuita</span>' : '<span class="voce__prezzo">' + (t.da ? '<small>da</small>' : '') + V.euro(t.prezzo) + '</span>';
    return '<li class="voce' + (foto ? ' voce--foto' : '') + '">' +
      '<h3 class="voce__nome">' + V.esc(t.nome) + '</h3>' +
      '<p class="voce__desc">' + V.esc(t.descrizione) + '</p>' +
      (foto ? '<button class="voce__lavori" type="button" data-lavori="' + cat.id + '" data-da="' + t.id + '">' + ICONA('i-foto') + 'Guarda i lavori<small>' + foto + ' foto</small></button>' : '') +
      '<p class="voce__meta"><span class="voce__durata">' + V.durata(t.durata) + '</span>' + prezzo + '</p>' +
      '<button class="aggiungi" type="button" data-aggiungi="' + t.id + '" aria-pressed="false" aria-label="Aggiungi ' + V.esc(VOCI[t.id].nome) + '">' + ICONA('i-piu', 'ic-piu') + ICONA('i-check', 'ic-check') + '<span>Aggiungi</span></button>' +
      '</li>';
  }
  function costruisciListino() {
    if (!boxListino) return;
    boxSchede.innerHTML = C.categorie.map(function (c, i) {
      return '<button class="scheda" type="button" role="tab" id="tab-' + c.id + '" aria-controls="cat-' + c.id + '" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '" data-scheda="' + c.id + '"' + (c.breve ? ' aria-label="' + V.esc(c.nome) + '"' : '') + '>' + V.esc(c.breve || c.nome) + '</button>';
    }).join('');
    boxListino.innerHTML = C.categorie.map(function (c, i) {
      return '<div class="categoria" role="tabpanel" id="cat-' + c.id + '" aria-labelledby="tab-' + c.id + '"' + (i ? ' hidden' : '') + '>' +
        '<div class="categoria__lato">' +
          '<p class="categoria__intro">' + V.esc(c.intro) + '</p>' +
          (c.zone ? '<p class="categoria__nota">' + ICONA('i-piu') + '<span>Puoi aggiungere più zone: durata e prezzo si sommano.</span></p>' : '') +
          (c.lavori && c.lavori.length ? '<button class="btn btn--linea categoria__lavori" type="button" data-lavori="' + c.id + '">' + ICONA('i-foto') + 'Guarda i lavori<small>' + c.lavori.length + ' foto</small></button>' : '') +
          (c.nota ? '<a class="link-freccia categoria__link" href="#pacchetti">' + V.esc(c.nota) + ICONA('i-freccia') + '</a>' : '') +
        '</div>' +
        '<ul class="voci" role="list">' + c.trattamenti.map(function (t) { return htmlVoce(t, c); }).join('') + '</ul>' +
        '</div>';
    }).join('');
  }
  function mostraCategoria(id, fuoco, scorri) {
    if (!C.categorie.some(function (c) { return c.id === id; })) return;
    vetrina(id);
    if (scorri && boxSchede) boxSchede.scrollIntoView({ block: 'start', behavior: V.ridotto() ? 'auto' : 'smooth' });
    $$('[data-scheda]', boxSchede).forEach(function (b) {
      var on = b.getAttribute('data-scheda') === id;
      b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
      if (on && fuoco) b.focus();
      if (on) { // la scheda scelta resta visibile nella fila, senza muovere la pagina
        var box = boxSchede, x = b.offsetLeft - (box.clientWidth - b.offsetWidth) / 2;
        if (box.scrollWidth > box.clientWidth) box.scrollTo({ left: Math.max(0, x), behavior: V.ridotto() ? 'auto' : 'smooth' });
      }
    });
    $$('.categoria', boxListino).forEach(function (p) {
      var on = p.id === 'cat-' + id;
      p.hidden = !on;
      if (on && window.VBmovimento) window.VBmovimento.categoria(p);
    });
  }

  /* ---------- Pacchetti ---------- */
  function costruisciPacchetti() {
    var box = $('[data-pacchetti]');
    if (!box) return;
    box.innerHTML = C.pacchetti.map(function (p) {
      var v = VOCI[p.id];
      var inclusi = p.include.map(function (x) { var t = VOCI[x.id]; return t ? '<li>' + (x.volte > 1 ? x.volte + ' × ' : '') + V.esc(t.nome) + '</li>' : ''; }).join('');
      var meta = p.sedute > 1 ? p.sedute + ' appuntamenti · il primo ' + V.durata(p.durata) : V.durata(p.durata) + ' · un appuntamento';
      return '<article class="pacchetto">' +
        '<figure class="pacchetto__foto"><img src="assets/img/' + p.foto + '-720.webp" srcset="assets/img/' + p.foto + '-720.webp 720w, assets/img/' + p.foto + '-1440.webp 1440w" sizes="(min-width: 1100px) 22vw, 84vw" width="720" height="480" alt="' + V.esc(p.alt) + '" loading="lazy" decoding="async"></figure>' +
        '<div class="pacchetto__corpo">' +
          '<p class="pacchetto__etichetta">' + V.esc(p.etichetta) + '</p>' +
          '<h3>' + V.esc(p.nome) + '</h3>' +
          '<p class="pacchetto__desc">' + V.esc(p.descrizione) + '</p>' +
          '<ul class="pacchetto__include" role="list">' + inclusi + '</ul>' +
          '<p class="pacchetto__meta">' + meta + '</p>' +
          '<p class="pacchetto__prezzi"><span class="pacchetto__prezzo">' + V.euro(p.prezzo) + '</span>' + (v.invece > p.prezzo ? '<span class="pacchetto__invece">invece di <s>' + V.euro(v.invece) + '</s></span>' : '') + '</p>' +
          '<button class="aggiungi" type="button" data-aggiungi="' + p.id + '" aria-pressed="false" aria-label="Aggiungi ' + V.esc(p.nome) + ' alla prenotazione">' + ICONA('i-piu', 'ic-piu') + ICONA('i-check', 'ic-check') + '<span>Aggiungi alla prenotazione</span></button>' +
        '</div></article>';
    }).join('');
  }

  /* ---------- Aggiungi / togli ---------- */
  function aggiornaPulsanti() {
    $$('[data-aggiungi]').forEach(function (b) {
      var id = b.getAttribute('data-aggiungi'), on = scelte.indexOf(id) !== -1, p = VOCI[id].tipo === 'p';
      b.setAttribute('aria-pressed', on);
      b.querySelector('span').textContent = on ? (p ? 'Nella prenotazione' : 'Aggiunto') : (p ? 'Aggiungi alla prenotazione' : 'Aggiungi');
      b.setAttribute('aria-label', (on ? 'Togli ' : 'Aggiungi ') + VOCI[id].nome + (on ? ' dalla prenotazione' : ' alla prenotazione'));
    });
  }
  var barra = $('[data-barra]'), barraCarrello = $('[data-apri-prenotazione]'), barraAzioni = $('.barra__azioni');
  function aggiornaBarra(salto) {
    var n = scelte.length, t = totali();
    barra.classList.toggle('ha-voci', n > 0);
    barraCarrello.hidden = n === 0;
    barraAzioni.hidden = n > 0;
    $('[data-b-numero]').textContent = n;
    $('[data-b-riassunto]').textContent = (n === 1 ? '1 trattamento' : n + ' trattamenti') + ' · ' + V.durata(t.durata);
    $('[data-b-totale]').textContent = (haDa() ? 'da ' : '') + V.euro(t.prezzo);
    if (salto) { var c = $('[data-b-numero]'); c.classList.remove('is-salto'); c.getBoundingClientRect(); c.classList.add('is-salto'); }
  }
  function cambia(id, aggiungi) {
    var i = scelte.indexOf(id);
    if (aggiungi && i === -1) scelte.push(id);
    if (!aggiungi && i !== -1) scelte.splice(i, 1);
    salva(); aggiornaPulsanti(); aggiornaBarra(aggiungi);
    if (foglio.open) { pren.ora = null; disegnaFoglio(); }
    else V.avviso(aggiungi ? 'Aggiunto: ' + VOCI[id].nome : 'Tolto: ' + VOCI[id].nome);
  }

  /* ==========================================================================
     FOGLIO DELLA PRENOTAZIONE
     ========================================================================== */
  var foglio = $('#prenotazione'), modulo = $('[data-modulo-pren]');
  var pren = { giorno: null, ora: null };
  var ui = {
    vuoto: $('[data-vuoto]'), pieno: $('[data-pieno]'), righe: $('[data-righe]'), tDurata: $('[data-t-durata]'), tPrezzo: $('[data-t-prezzo]'),
    giorni: $('[data-giorni]'), orari: $('[data-orari-scelta]'), aiuto: $('[data-aiuto-orario]'), nota: $('[data-nota-agendo]'),
    nome: $('#f-nome'), tel: $('#f-tel'), note: $('#f-note'), privacy: $('[data-privacy]'), telFac: $('[data-tel-facoltativo]'),
    errore: $('[data-errore]'), invia: $('[data-invia]'), inviaTesto: $('[data-invia-testo]'), piede: $('[data-piede]'),
    fatto: $('[data-fatto]'), fattoTitolo: $('[data-fatto-titolo]'), fattoTesto: $('[data-fatto-testo]'), fattoRiep: $('[data-fatto-riepilogo]')
  };

  /* ---------- Agendo: stato del collegamento ---------- */
  var AGC = C.agendo || {};
  // 'spento' (WhatsApp), 'attesa', 'carica', 'pronto', 'errore' (si torna a WhatsApp)
  var AG = { stato: AGC.attivo === true && AGC.slug ? 'attesa' : 'spento', mod: null, api: null, busy: null, stop: null, motivo: '' };
  var agPronto = function () { return AG.stato === 'pronto'; };
  var agInCorso = function () { return AG.stato === 'attesa' || AG.stato === 'carica'; };
  function conTempo(p, ms) { return Promise.race([p, new Promise(function (_, no) { setTimeout(function () { no(new Error('tempo-scaduto')); }, ms); })]); }

  function agAvvia() {
    if (AG.stato !== 'attesa') return;
    AG.stato = 'carica';
    disegnaFoglio();
    conTempo((async function () {
      var mod = await import(new URL('js/agendo.js?v=6', document.baseURI).href);
      var api = await mod.collega({ slug: AGC.slug, firebase: AGC.firebase, appCheckSiteKey: AGC.appCheckSiteKey });
      return { mod: mod, api: api };
    })(), 12000).then(function (r) {
      if (AG.stato !== 'carica') return;
      AG.mod = r.mod; AG.api = r.api; AG.stato = 'pronto';
      var oggi = V.oraRoma().data;
      var timer = setTimeout(function () { agErrore(new Error('orari non arrivati')); }, 12000);
      AG.stop = AG.api.watchBusy(oggi, V.piuGiorni(oggi, C.prenotazione.giorni - 1), function (perData) {
        clearTimeout(timer); AG.busy = perData; if (foglio.open) disegnaFoglio(true);
      }, agErrore);
      disegnaFoglio();
    }).catch(agErrore);
  }
  function agErrore(err) {
    if (AG.stato === 'spento' || AG.stato === 'errore') return;
    console.warn('Agendo non risponde: la prenotazione passa a WhatsApp.', err);
    AG.stato = 'errore';
    if (AG.stop) { AG.stop(); AG.stop = null; }
    AG.motivo = 'In questo momento non riusciamo a leggere gli orari liberi. Scegli giorno e ora e mandaci la richiesta su WhatsApp: ti confermiamo noi.';
    pren.ora = null;
    if (foglio.open) disegnaFoglio();
  }
  // Trattamenti scelti -> servizi di Agendo (per nome). null = almeno uno manca
  function serviziAgendo() {
    var svc = AG.api.business.services, out = [];
    for (var i = 0; i < scelte.length; i++) {
      var s = svc.find(function (x) { return norm(x.name) === norm(VOCI[scelte[i]].nome); });
      if (!s) return null;
      out.push(s);
    }
    return out;
  }
  // Questa prenotazione si fa con Agendo? Altrimenti spiega perché va su WhatsApp
  function modoAgendo() {
    if (!agPronto()) return false;
    if (scelte.length > (AGC.maxTrattamenti || 4)) { AG.nota = 'Per più di ' + (AGC.maxTrattamenti || 4) + ' trattamenti insieme mandaci la richiesta su WhatsApp: troviamo noi il momento giusto.'; return false; }
    if (!serviziAgendo()) { AG.nota = 'Uno dei trattamenti scelti non si prenota online. Mandaci la richiesta su WhatsApp: ti confermiamo noi.'; return false; }
    AG.nota = '';
    return true;
  }

  /* ---------- Giorni e orari ---------- */
  var PASSO = C.prenotazione.intervallo || 30;
  function orariWa(data) { // orari ogni 30' dentro l'apertura, con tutta la durata prima della chiusura
    var r = V.oraRoma(), dur = totali().durata, out = [];
    var minimo = data === r.data ? r.min + (C.prenotazione.anticipoMinuti || 0) : -1;
    V.fasce(data).forEach(function (f) {
      for (var m = Math.ceil(f[0] / PASSO) * PASSO; m + dur <= f[1]; m += PASSO) if (m >= minimo) out.push({ start: m });
    });
    return out;
  }
  function orariPer(data, ag) { // null = orari in arrivo da Agendo
    if (!ag) return orariWa(data);
    if (!AG.busy) return null;
    return AG.mod.catena(AG.api.business, data, serviziAgendo(), AG.busy[data] || {});
  }
  function giorni(ag) {
    var oggi = V.oraRoma().data, out = [], n = C.prenotazione.giorni || 14;
    if (ag) n = Math.min(n, AG.api.business.booking.maxDaysAhead + 1);
    for (var i = 0; i < n; i++) {
      var d = V.piuGiorni(oggi, i), chiuso, pieno = false;
      if (ag) chiuso = !AG.mod.openRanges(AG.api.business, d).length;
      else chiuso = !V.fasce(d).length;
      if (!chiuso) { var o = orariPer(d, ag); pieno = o !== null && !o.length; }
      out.push({ data: d, chiuso: chiuso, pieno: pieno });
    }
    return out;
  }

  function disegnaRighe() {
    ui.righe.innerHTML = scelte.map(function (id) {
      var v = VOCI[id];
      var sotto = v.tipo === 'p' ? (v.sedute > 1 ? 'Pacchetto · ' + v.sedute + ' sedute, la prima ' + V.durata(v.durata) : 'Pacchetto · ' + V.durata(v.durata)) : V.durata(v.durata);
      return '<li><span class="righe__nome">' + V.esc(v.nome) + '<small>' + sotto + '</small></span><span class="righe__prezzo">' + prezzoTxt(v) + '</span>' +
        '<button class="righe__togli" type="button" data-togli="' + id + '">' + ICONA('i-cestino') + '<span class="sr-only">Togli ' + V.esc(v.nome) + '</span></button></li>';
    }).join('');
    var t = totali();
    ui.tDurata.textContent = V.durata(t.durata);
    ui.tPrezzo.textContent = (haDa() ? 'da ' : '') + V.euro(t.prezzo);
  }

  var ultimoAg = null;
  function disegnaFoglio(soloOrari) {
    var n = scelte.length;
    ui.vuoto.hidden = n > 0; ui.pieno.hidden = n === 0; ui.piede.hidden = n === 0;
    if (!n) return;
    var ag = modoAgendo();
    if (ultimoAg !== null && ultimoAg !== ag) { pren.ora = null; }
    ultimoAg = ag;
    if (!soloOrari) disegnaRighe();

    // Nota sopra il calendario
    var nota = '';
    if (AG.stato === 'carica') nota = 'Carico gli orari liberi…';
    else if (AG.stato === 'errore') nota = AG.motivo;
    else if (agPronto()) nota = ag ? (AG.busy ? 'Orari liberi aggiornati in tempo reale.' : 'Carico gli orari liberi…') : AG.nota;
    ui.nota.textContent = nota; ui.nota.hidden = !nota;

    // Telefono: obbligatorio con Agendo, facoltativo con WhatsApp
    ui.telFac.textContent = ag ? 'obbligatorio' : 'facoltativo';
    ui.tel.required = ag;
    ui.inviaTesto.textContent = ag ? (AG.api.business.website && AG.api.business.website.autoConfirm ? 'Conferma la prenotazione' : 'Invia la prenotazione') : 'Invia la richiesta su WhatsApp';
    ui.invia.classList.toggle('btn--wa', !ag); ui.invia.classList.toggle('btn--pieno', ag);
    ui.invia.querySelector('svg').style.display = ag ? 'none' : '';

    if (agInCorso()) { ui.giorni.innerHTML = ''; ui.orari.innerHTML = ''; ui.aiuto.textContent = 'Un attimo, carico il calendario.'; return; }

    var lista = giorni(ag);
    if (pren.giorno && !lista.some(function (g) { return g.data === pren.giorno && !g.chiuso && !g.pieno; })) { pren.giorno = null; pren.ora = null; }
    if (!pren.giorno) { var primo = lista.find(function (g) { return !g.chiuso && !g.pieno; }); pren.giorno = primo ? primo.data : null; }
    var oggi = V.oraRoma().data;
    ui.giorni.innerHTML = lista.map(function (g) {
      var p = V.partiData(g.data), off = g.chiuso || g.pieno, on = g.data === pren.giorno;
      var etich = g.data === oggi ? 'oggi' : V.GIORNI_BREVI[p.dow];
      var titolo = V.dataLunga(g.data) + (g.chiuso ? ', chiuso' : g.pieno ? ', nessun orario libero' : '');
      return '<button class="giorno" type="button" role="radio" aria-checked="' + on + '" aria-label="' + titolo + '"' + (off ? ' disabled' : '') + ' data-giorno="' + g.data + '"><small>' + etich + '</small><strong>' + p.g + '</strong><small>' + (g.chiuso ? 'chiuso' : g.pieno ? 'pieno' : V.MESI[p.m].slice(0, 3)) + '</small></button>';
    }).join('');
    if (window.VBbordo) window.VBbordo(ui.giorni);

    var orari = pren.giorno ? orariPer(pren.giorno, ag) : [];
    if (orari === null) { ui.orari.innerHTML = ''; ui.aiuto.textContent = 'Carico gli orari liberi…'; return; }
    if (pren.ora !== null && !orari.some(function (o) { return o.start === pren.ora; })) pren.ora = null;
    var dur = totali().durata;
    if (!pren.giorno) ui.aiuto.textContent = dur > 600 ? 'I trattamenti scelti non stanno in una sola giornata: toglierne qualcuno o scrivici su WhatsApp.' : 'In questi giorni non ci sono orari liberi per la durata scelta. Scrivici su WhatsApp.';
    else ui.aiuto.textContent = V.dataLunga(pren.giorno) + ' · durata ' + V.durata(ag && orari.length ? orari[0].fine - orari[0].start : dur) + (ag && scelte.length > 1 ? ', trattamenti uno dopo l’altro' : '');
    ui.orari.innerHTML = orari.map(function (o) {
      return '<button class="ora" type="button" role="radio" aria-checked="' + (o.start === pren.ora) + '" data-ora="' + o.start + '">' + V.hhmm(o.start) + '</button>';
    }).join('');
  }

  function apriFoglio() {
    ui.fatto.hidden = true; ui.errore.textContent = '';
    if (AG.stato === 'attesa') agAvvia();
    disegnaFoglio();
    V.apri(foglio);
  }

  /* ---------- Controlli e invio ---------- */
  function telPulito(v) { return String(v).replace(/[^\d+ ]/g, '').replace(/\s+/g, ' ').trim(); }
  function nomePulito(v) { return String(v).replace(/\s+/g, ' ').trim(); }
  function controlla(ag) {
    var nome = nomePulito(ui.nome.value), tel = telPulito(ui.tel.value);
    $$('[aria-invalid]', modulo).forEach(function (el) { el.removeAttribute('aria-invalid'); });
    if (!scelte.length) return { msg: 'Aggiungi almeno un trattamento.' };
    if (!pren.giorno) return { msg: 'Scegli il giorno.', el: ui.giorni };
    if (pren.ora === null) return { msg: 'Scegli l’orario.', el: ui.orari };
    if (nome.length < 3 || nome.indexOf(' ') === -1) return { msg: 'Scrivi nome e cognome.', el: ui.nome };
    if ((ag || tel) && !/^[+]?[0-9 ]{6,20}$/.test(tel)) return { msg: ag ? 'Scrivi il numero di telefono: serve per confermare l’appuntamento.' : 'Il numero di telefono non sembra giusto.', el: ui.tel };
    if (!ui.privacy.checked) return { msg: 'Per inviare la richiesta spunta la casella dell’informativa privacy.', el: ui.privacy };
    return null;
  }
  function mostraErrore(e) {
    ui.errore.textContent = e.msg;
    if (e.el) {
      if (e.el.matches('input, textarea')) { e.el.setAttribute('aria-invalid', 'true'); e.el.focus({ preventScroll: true }); }
      e.el.scrollIntoView({ block: 'center', behavior: V.ridotto() ? 'auto' : 'smooth' });
    }
  }
  function messaggioWa() {
    var t = totali(), tel = telPulito(ui.tel.value), note = ui.note.value.trim();
    var righe = ['Ciao! Vorrei prenotare dal sito.', 'Nome: ' + nomePulito(ui.nome.value)];
    if (tel) righe.push('Telefono: ' + tel);
    righe.push(V.dataLunga(pren.giorno) + ' alle ' + V.hhmm(pren.ora));
    scelte.forEach(function (id) {
      var v = VOCI[id], d = v.tipo === 'p' && v.sedute > 1 ? 'pacchetto da ' + v.sedute + ' sedute, prima seduta ' + v.durata + ' min' : (v.tipo === 'p' ? 'pacchetto, ' : '') + v.durata + ' min';
      righe.push('- ' + v.nome + ' (' + d + ') ' + prezzoWa(v));
    });
    righe.push('Durata totale: ' + V.durata(t.durata));
    righe.push('Totale indicativo: ' + (haDa() ? 'da ' : '') + V.euroWa(t.prezzo));
    if (note) righe.push('Note: ' + note);
    return righe.join('\n');
  }
  async function invia() {
    var ag = modoAgendo(), e = controlla(ag);
    if (e) { mostraErrore(e); return; }
    ui.errore.textContent = '';
    if (!ag) {
      V.apriWa(messaggioWa());
      V.avviso('Si apre WhatsApp: controlla il messaggio e premi invia.');
      return;
    }
    var scelta = orariPer(pren.giorno, true).find(function (o) { return o.start === pren.ora; });
    if (!scelta) { orarioPreso(); return; }
    foglio.classList.add('is-invio');
    var etichetta = ui.inviaTesto.textContent;
    ui.inviaTesto.textContent = 'Invio in corso…';
    try {
      var res = await conTempo(AG.api.prenota({
        date: pren.giorno, piano: scelta.piano, name: nomePulito(ui.nome.value).slice(0, 80),
        phone: telPulito(ui.tel.value), notes: ui.note.value.trim().slice(0, 300)
      }), 25000);
      fatto(res, scelta);
    } catch (err) {
      if (err && err.code === 'slot-taken') orarioPreso();
      else {
        agErrore(err);
        ui.errore.textContent = 'La prenotazione online non è andata a buon fine. Il tuo orario è ancora scelto: premi il pulsante verde per mandarci la richiesta su WhatsApp.';
        pren.ora = scelta.start;
        disegnaFoglio(true);
      }
    } finally {
      foglio.classList.remove('is-invio');
      if (ui.inviaTesto.textContent === 'Invio in corso…') ui.inviaTesto.textContent = etichetta;
    }
  }
  function orarioPreso() {
    var d = pren.giorno;
    pren.ora = null;
    ui.errore.textContent = 'Questo orario è appena stato prenotato da un’altra persona: scegline un altro.';
    AG.api.fetchBusy(d, d).then(function (b) { AG.busy[d] = b[d] || {}; disegnaFoglio(true); }).catch(function () { /* niente */ });
    disegnaFoglio(true);
    ui.orari.scrollIntoView({ block: 'center' });
  }
  function fatto(res, scelta) {
    var ok = res.status === 'confirmed', t = totali();
    ui.fattoTitolo.textContent = ok ? 'Prenotazione confermata' : 'Richiesta inviata';
    ui.fattoTesto.textContent = ok ? 'Ti aspettiamo. Se devi spostarla, chiamaci o scrivici su WhatsApp.' : 'Ti scriviamo o ti chiamiamo per confermare l’appuntamento.';
    var righe = [['Giorno', V.dataLunga(pren.giorno)]];
    res.prenotazioni.forEach(function (p) { righe.push([V.hhmm(p.start) + '–' + V.hhmm(p.end), p.servizio]); });
    righe.push(['Totale indicativo', (haDa() ? 'da ' : '') + V.euro(t.prezzo)]);
    ui.fattoRiep.innerHTML = righe.map(function (r) { return '<div><dt>' + V.esc(r[0]) + '</dt><dd>' + V.esc(r[1]) + '</dd></div>'; }).join('');
    ui.pieno.hidden = true; ui.piede.hidden = true; ui.fatto.hidden = false;
    ui.fatto.focus({ preventScroll: true });
    scelte = []; salva(); aggiornaPulsanti(); aggiornaBarra(false);
    pren = { giorno: null, ora: null };
    modulo.reset();
  }

  /* ==========================================================================
     BUONI REGALO
     ========================================================================== */
  function preparaBuoni() {
    var f = $('[data-modulo-buono]');
    if (!f) return;
    var B = C.buoni;
    $('[data-importi]').innerHTML = B.importi.map(function (n, i) {
      return '<label class="pastiglia"><input type="radio" name="importo" value="' + n + '"' + (i === 1 ? ' checked' : '') + '><span>' + V.euro(n) + '</span></label>';
    }).join('') + '<label class="pastiglia"><input type="radio" name="importo" value="libero"><span>Libero</span></label>';
    var sel = $('#b-tratt');
    sel.innerHTML = '<option value="">Scegli…</option>' +
      '<optgroup label="Pacchetti">' + C.pacchetti.map(function (p) { return '<option value="' + p.id + '">' + V.esc(p.nome) + ' – ' + V.euro(p.prezzo) + '</option>'; }).join('') + '</optgroup>' +
      C.categorie.map(function (c) {
        return '<optgroup label="' + V.esc(c.nome) + '">' + c.trattamenti.filter(function (t) { return t.prezzo > 0; }).map(function (t) { return '<option value="' + t.id + '">' + V.esc(VOCI[t.id].nome) + ' – ' + prezzoTxt(t) + '</option>'; }).join('') + '</optgroup>';
      }).join('');
    var libero = $('#b-libero');
    libero.min = B.minimoLibero; libero.max = B.massimoLibero;
    $('[data-b-validita]').textContent = B.validita;

    function stato() {
      var tipo = f.tipo.value, imp = (f.querySelector('input[name="importo"]:checked') || {}).value;
      return {
        tipo: tipo, importo: imp, libero: Number(libero.value),
        voce: VOCI[sel.value] || null,
        da: f.da.value.replace(/\s+/g, ' ').trim(), per: f.per.value.replace(/\s+/g, ' ').trim(), dedica: f.dedica.value.replace(/\s+/g, ' ').trim()
      };
    }
    function anteprima() {
      var s = stato(), val = $('[data-b-valore]'), cosa = $('[data-b-cosa]');
      $('[data-importi]').hidden = s.tipo !== 'importo';
      $('[data-libero]').hidden = !(s.tipo === 'importo' && s.importo === 'libero');
      $('[data-scelta-tratt]').hidden = s.tipo !== 'trattamento';
      val.classList.remove('buono__valore--testo', 'is-vuoto');
      if (s.tipo === 'importo') {
        var n = s.importo === 'libero' ? s.libero : Number(s.importo);
        val.textContent = n > 0 ? V.euro(n) : '— €';
        val.classList.toggle('is-vuoto', !(n > 0));
        cosa.textContent = 'da usare per i trattamenti che preferisci';
      } else {
        val.classList.add('buono__valore--testo');
        val.textContent = s.voce ? s.voce.nome : 'Scegli un trattamento';
        val.classList.toggle('is-vuoto', !s.voce);
        cosa.textContent = s.voce ? (s.voce.tipo === 'p' ? 'pacchetto · ' : '') + (s.voce.tipo === 'p' && s.voce.sedute > 1 ? s.voce.sedute + ' sedute' : V.durata(s.voce.durata)) : 'dal nostro listino';
      }
      var metti = function (sel2, testo, vuoto) { var el = $(sel2); el.textContent = testo || vuoto; el.classList.toggle('is-vuoto', !testo); };
      metti('[data-b-per]', s.per, 'Chi lo riceve');
      metti('[data-b-da]', s.da, 'Il tuo nome');
      metti('[data-b-dedica]', s.dedica ? '«' + s.dedica + '»' : '', '«Scrivi qui la tua dedica»');
      $('[data-conta]').textContent = f.dedica.value.length + ' / ' + f.dedica.maxLength;
    }
    function errore(msg, el) {
      var box = $('[data-errore-buono]');
      box.textContent = msg || '';
      $$('[aria-invalid]', f).forEach(function (x) { x.removeAttribute('aria-invalid'); });
      if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); }
    }
    f.addEventListener('input', function () { anteprima(); });
    f.addEventListener('change', function () { anteprima(); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var s = stato(), riga;
      if (s.tipo === 'importo') {
        var n = s.importo === 'libero' ? s.libero : Number(s.importo);
        if (s.importo === 'libero' && !(n >= B.minimoLibero && n <= B.massimoLibero)) return errore('Scrivi un importo tra ' + V.euro(B.minimoLibero) + ' e ' + V.euro(B.massimoLibero) + '.', libero);
        riga = 'Valore: ' + V.euroWa(n);
      } else {
        if (!s.voce) return errore('Scegli il trattamento o il pacchetto da regalare.', sel);
        riga = (s.voce.tipo === 'p' ? 'Pacchetto: ' : 'Trattamento: ') + s.voce.nome + ' (' + (s.voce.da ? 'da ' : '') + V.euroWa(s.voce.prezzo) + ')';
      }
      if (s.da.length < 2) return errore('Scrivi il tuo nome.', f.da);
      if (s.per.length < 2) return errore('Scrivi il nome di chi riceve il buono.', f.per);
      errore('');
      var testo = ['Ciao! Vorrei un buono regalo dal sito.', riga, 'Da: ' + s.da, 'Per: ' + s.per];
      if (s.dedica) testo.push('Dedica: «' + s.dedica + '»');
      testo.push('Come posso pagarlo e riceverlo?');
      V.apriWa(testo.join('\n'));
    });
    anteprima();
  }

  /* ==========================================================================
     MAPPA (solo con l'indirizzo in config.js, caricata al tocco)
     ========================================================================== */
  function preparaMappa() {
    var ind = C.centro.indirizzo || {}, box = $('[data-mappa]');
    if (!box) return;
    var testo = [ind.via, [ind.cap, ind.citta].filter(Boolean).join(' '), ind.provincia ? '(' + ind.provincia + ')' : ''].filter(Boolean).join(', ').replace(', (', ' (');
    $$('[data-indirizzo]').forEach(function (el) { el.textContent = ind.via ? testo : (ind.citta || C.centro.citta); });
    if (!ind.via) return;
    $('[data-senza-indirizzo]').hidden = true;
    box.hidden = false;
    $('[data-indirizzo-mappa]').textContent = testo;
    $('[data-gmaps]').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(C.centro.nome + ', ' + testo);
    var bottone = $('[data-mostra-mappa]');
    if (ind.lat == null || ind.lng == null) { bottone.hidden = true; box.querySelector('.mappa__nota').hidden = true; return; }
    bottone.addEventListener('click', function () {
      bottone.disabled = true; bottone.textContent = 'Carico la mappa…';
      var css = document.createElement('link');
      css.rel = 'stylesheet'; css.href = 'js/vendor/leaflet/leaflet.css?v=6';
      document.head.appendChild(css);
      var js = document.createElement('script');
      js.src = 'js/vendor/leaflet/leaflet.js?v=6';
      js.onload = function () {
        var riq = $('[data-mappa-box]'), div = document.createElement('div');
        div.className = 'mappa__leaflet'; riq.appendChild(div); riq.classList.add('is-mappa');
        var L = window.L, m = L.map(div, { scrollWheelZoom: false }).setView([ind.lat, ind.lng], 16);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(m);
        L.circleMarker([ind.lat, ind.lng], { radius: 10, color: '#874F44', weight: 3, fillColor: '#E8CFC6', fillOpacity: 1 }).addTo(m).bindPopup(C.centro.nome);
      };
      js.onerror = function () { bottone.disabled = false; bottone.textContent = 'Riprova a mostrare la mappa'; };
      document.body.appendChild(js);
    });
  }

  /* ==========================================================================
     GALLERIA "GUARDA I LAVORI": a tutto schermo, si sfoglia col dito,
     zoom con due dita (o doppio tocco), foto caricate solo all'apertura.
     ========================================================================== */
  var gal = $('#galleria');
  var gx = gal && {
    binario: $('[data-g-binario]'), titolo: $('[data-g-titolo]'), conta: $('[data-g-conta]'), did: $('[data-g-didascalia]'),
    info: $('[data-g-info]'), prenota: $('[data-g-prenota]'), prec: $('[data-g-prec]'), succ: $('[data-g-succ]')
  };
  var G = { foto: [], i: 0 };
  var Z = { s: 1, x: 0, y: 0, img: null, pinch: null, pan: null, tocco: 0, tx: 0, ty: 0 };
  function fileLavoro(f, w) { return 'assets/img/lavori/' + f + '-' + w + '.webp'; }
  function carica(k) {
    var fig = gx.binario.children[k];
    if (!fig) return;
    var img = fig.querySelector('img');
    if (img.getAttribute('src')) return;
    var l = G.foto[k];
    img.sizes = '(min-width: 900px) 70vw, 100vw';
    img.srcset = fileLavoro(l.foto, 720) + ' 720w, ' + fileLavoro(l.foto, 1280) + ' 1280w';
    img.src = fileLavoro(l.foto, 1280);
  }
  function apriGalleria(catId, daTratt) {
    var cat = C.categorie.find(function (c) { return c.id === catId; });
    if (!gal || !cat || !cat.lavori || !cat.lavori.length) return;
    G.foto = cat.lavori; G.i = -1;
    var inizio = Math.max(0, G.foto.findIndex(function (l) { return l.trattamento === daTratt; }));
    gx.titolo.textContent = cat.nome + ': i nostri lavori';
    gx.binario.innerHTML = G.foto.map(function (l, k) {
      return '<figure class="galleria__foto" role="group" aria-roledescription="foto" aria-label="' + (k + 1) + ' di ' + G.foto.length + '"><div class="galleria__zoom"><img alt="' + V.esc(l.alt) + '" decoding="async" draggable="false"></div></figure>';
    }).join('');
    V.apri(gal, { focus: gx.binario });
    gx.binario.scrollLeft = inizio * gx.binario.clientWidth;
    aggiornaGalleria(inizio);
  }
  function aggiornaGalleria(k) {
    if (k === G.i) return;
    azzeraZoom();
    G.i = k;
    [k, k + 1, k - 1].forEach(carica);
    var l = G.foto[k], v = VOCI[l.trattamento];
    gx.conta.textContent = (k + 1) + ' / ' + G.foto.length;
    gx.did.textContent = l.didascalia;
    gx.info.textContent = v ? v.nome + ' · ' + prezzoTxt(v) : '';
    var dentro = v && scelte.indexOf(v.id) !== -1;
    gx.prenota.hidden = !v;
    gx.prenota.classList.toggle('is-dentro', !!dentro);
    gx.prenota.querySelector('span').textContent = dentro ? 'Già nella prenotazione' : 'Prenota questo';
    gx.prec.disabled = k === 0; gx.succ.disabled = k === G.foto.length - 1;
  }
  function vaiFoto(k) {
    k = Math.max(0, Math.min(G.foto.length - 1, k));
    gx.binario.scrollTo({ left: k * gx.binario.clientWidth, behavior: V.ridotto() ? 'auto' : 'smooth' });
    aggiornaGalleria(k);
  }
  // Zoom: la foto si ingrandisce intorno al punto tra le due dita
  function immagine() { var f = gx.binario.children[G.i]; return f && f.querySelector('img'); }
  function disegnaZoom(morbido) {
    if (!Z.img) return;
    Z.img.style.transition = morbido ? 'transform .3s cubic-bezier(.22,.8,.2,1)' : 'none';
    Z.img.style.transform = Z.s > 1.001 ? 'translate3d(' + Z.x.toFixed(1) + 'px,' + Z.y.toFixed(1) + 'px,0) scale(' + Z.s.toFixed(3) + ')' : '';
    gal.classList.toggle('is-zoom', Z.s > 1.001);
  }
  function limitaZoom() {
    var box = Z.img.parentNode, mx = Math.max(0, (Z.img.offsetWidth * Z.s - box.clientWidth) / 2), my = Math.max(0, (Z.img.offsetHeight * Z.s - box.clientHeight) / 2);
    Z.x = Math.max(-mx, Math.min(mx, Z.x)); Z.y = Math.max(-my, Math.min(my, Z.y));
  }
  function azzeraZoom(morbido) {
    var era = Z.s;
    Z.s = 1; Z.x = 0; Z.y = 0; Z.pinch = null; Z.pan = null;
    if (Z.img && era !== 1) disegnaZoom(morbido);
    if (gal) gal.classList.remove('is-zoom');
  }
  function puntoNelBox(px, py) { // coordinate rispetto al centro della foto
    var r = Z.img.parentNode.getBoundingClientRect();
    return { x: px - (r.left + r.width / 2), y: py - (r.top + r.height / 2) };
  }
  function zoomA(px, py, s) {
    Z.img = immagine(); if (!Z.img) return;
    var m = puntoNelBox(px, py), lx = (m.x - Z.x) / Z.s, ly = (m.y - Z.y) / Z.s;
    Z.s = s; Z.x = m.x - s * lx; Z.y = m.y - s * ly;
    if (s <= 1) { Z.x = 0; Z.y = 0; } else limitaZoom();
    disegnaZoom(true);
  }
  function preparaGalleria() {
    if (!gal) return;
    var b = gx.binario;
    b.addEventListener('scroll', function () {
      if (Z.s > 1.001) return;
      var k = Math.round(b.scrollLeft / Math.max(1, b.clientWidth));
      if (k !== G.i && k >= 0 && k < G.foto.length) aggiornaGalleria(k);
    }, { passive: true });
    var dist = function (a, c) { return Math.hypot(a.clientX - c.clientX, a.clientY - c.clientY); };
    b.addEventListener('touchstart', function (e) {
      if (e.touches.length === 2) {
        Z.img = immagine(); if (!Z.img) return;
        var a = e.touches[0], c = e.touches[1], m = puntoNelBox((a.clientX + c.clientX) / 2, (a.clientY + c.clientY) / 2);
        Z.pinch = { d: dist(a, c), s: Z.s, lx: (m.x - Z.x) / Z.s, ly: (m.y - Z.y) / Z.s, scroll: G.i * b.clientWidth };
        Z.pan = null;
        e.preventDefault();
      } else if (e.touches.length === 1) {
        var t = e.touches[0];
        Z.tx = t.clientX; Z.ty = t.clientY;
        if (Z.s > 1.001) { Z.pan = { x: t.clientX - Z.x, y: t.clientY - Z.y }; }
      }
    }, { passive: false });
    b.addEventListener('touchmove', function (e) {
      if (Z.pinch && e.touches.length === 2) {
        var a = e.touches[0], c = e.touches[1], m = puntoNelBox((a.clientX + c.clientX) / 2, (a.clientY + c.clientY) / 2);
        Z.s = Math.max(1, Math.min(4, Z.pinch.s * dist(a, c) / Z.pinch.d));
        Z.x = m.x - Z.s * Z.pinch.lx; Z.y = m.y - Z.s * Z.pinch.ly;
        limitaZoom(); disegnaZoom(false);
        b.scrollLeft = Z.pinch.scroll; // la foto non scivola via mentre si ingrandisce
        if (e.cancelable) e.preventDefault();
      } else if (Z.pan && e.touches.length === 1 && Z.s > 1.001) {
        var t = e.touches[0];
        Z.x = t.clientX - Z.pan.x; Z.y = t.clientY - Z.pan.y;
        limitaZoom(); disegnaZoom(false);
        if (e.cancelable) e.preventDefault();
      }
    }, { passive: false });
    b.addEventListener('touchend', function (e) {
      if (Z.pinch && e.touches.length < 2) {
        Z.pinch = null;
        if (Z.s < 1.08) azzeraZoom(true);
        if (e.touches.length === 1 && Z.s > 1.001) { var t = e.touches[0]; Z.pan = { x: t.clientX - Z.x, y: t.clientY - Z.y }; }
        Z.tocco = 0;
        return;
      }
      if (e.touches.length) return;
      Z.pan = null;
      // Doppio tocco: ingrandisce (o torna normale) nel punto toccato
      var t2 = e.changedTouches[0], ora = Date.now();
      if (Math.abs(t2.clientX - Z.tx) > 12 || Math.abs(t2.clientY - Z.ty) > 12) { Z.tocco = 0; return; }
      if (ora - Z.tocco < 300) { Z.tocco = 0; if (e.cancelable) e.preventDefault(); zoomA(t2.clientX, t2.clientY, Z.s > 1.001 ? 1 : 2.5); }
      else Z.tocco = ora;
    });
    // Computer: doppio clic per ingrandire, trascina per spostare
    b.addEventListener('dblclick', function (e) { zoomA(e.clientX, e.clientY, Z.s > 1.001 ? 1 : 2.5); });
    b.addEventListener('mousedown', function (e) {
      if (Z.s <= 1.001) return;
      e.preventDefault();
      var x0 = e.clientX - Z.x, y0 = e.clientY - Z.y;
      var muovi = function (ev) { Z.x = ev.clientX - x0; Z.y = ev.clientY - y0; limitaZoom(); disegnaZoom(false); };
      var su = function () { window.removeEventListener('mousemove', muovi); window.removeEventListener('mouseup', su); };
      window.addEventListener('mousemove', muovi); window.addEventListener('mouseup', su);
    });
    gx.prec.addEventListener('click', function () { vaiFoto(G.i - 1); });
    gx.succ.addEventListener('click', function () { vaiFoto(G.i + 1); });
    gal.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); vaiFoto(G.i - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); vaiFoto(G.i + 1); }
    });
    gx.prenota.addEventListener('click', function () {
      var id = G.foto[G.i] && G.foto[G.i].trattamento, nuovo = id && scelte.indexOf(id) === -1;
      // Prima si chiude la galleria, poi l'avviso compare sulla pagina
      V.chiudi(gal).then(function () { if (nuovo) cambia(id, true); });
    });
    gal.addEventListener('close', function () { azzeraZoom(); Z.img = null; gx.binario.innerHTML = ''; });
    // Se cambia la larghezza (telefono girato) resta sulla stessa foto
    window.addEventListener('resize', function () { if (gal.open && Z.s <= 1.001) b.scrollLeft = G.i * b.clientWidth; });
  }

  /* ==========================================================================
     VETRINA in cima al listino: per ogni categoria un oggetto 3D (js/vetrina.js)
     o una foto, sopra una tinta chiara. Gli strati di colore sfumano con opacity.
     Con "riduci movimento", o se il 3D non parte: immagini ferme, senza movimenti.
     ========================================================================== */
  var VT = { box: $('[data-vetrina]'), cat: null, ordine: C.categorie.map(function (c) { return c.id; }), d3: null, modo: 'attesa', colore: 1 };
  function schiarisci(hex, k) { // mescola con il bianco: il centro della sfumatura
    var n = parseInt(hex.slice(1), 16), m = function (v) { return Math.round(v + (255 - v) * k); };
    return 'rgb(' + m(n >> 16) + ',' + m((n >> 8) & 255) + ',' + m(n & 255) + ')';
  }
  function tintaDi(id) {
    var c = C.categorie.find(function (x) { return x.id === id; }), v = c && c.vetrina;
    if (v && v.oggetto === 'smalti' && C.smalti && C.smalti[VT.colore]) return 'smalto-' + VT.colore;
    return 'cat-' + id;
  }
  function accendiTinta(chiave) {
    $$('[data-v-strato]', VT.box).forEach(function (el) { el.classList.toggle('on', el.getAttribute('data-v-strato') === chiave); });
  }
  // Il vetro 3D non vede la foto che ha dietro: gli diamo il colore medio dell'angolo in basso a destra
  var ANGOLO = {};
  function coloreAngolo(id, img) {
    if (ANGOLO[id]) return ANGOLO[id];
    if (!img || !img.complete || !img.naturalWidth) return null;
    try {
      var c = document.createElement('canvas'); c.width = c.height = 8;
      var x = c.getContext('2d'), w = img.naturalWidth, h = img.naturalHeight;
      var specchio = img.closest('.vetrina__foto--specchio'); // foto girata: l'angolo destro è a sinistra nel file
      x.drawImage(img, specchio ? 0 : w * 0.6, h * 0.55, w * 0.4, h * 0.45, 0, 0, 8, 8);
      var d = x.getImageData(0, 0, 8, 8).data, r = 0, g = 0, b = 0;
      for (var i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
      var n = d.length / 4, hex = function (v) { return ('0' + Math.round(v / n).toString(16)).slice(-2); };
      ANGOLO[id] = '#' + hex(r) + hex(g) + hex(b);
    } catch (e) { return null; }
    return ANGOLO[id];
  }
  function tintaVetro(id) {
    if (!VT.d3) return;
    var img = $('[data-v-foto="' + id + '"] img', VT.box);
    var col = coloreAngolo(id, img);
    if (col) VT.d3.tinta(col);
    else if (img) img.addEventListener('load', function () { if (VT.cat === id && VT.d3) { var c2 = coloreAngolo(id, img); if (c2) VT.d3.tinta(c2, true); } }, { once: true });
  }
  function preparaVetrina() {
    if (!VT.box) return;
    var strati = [], img = [];
    var strato = function (chiave, hex) {
      strati.push('<i data-v-strato="' + chiave + '" data-hex="' + hex + '" style="background:radial-gradient(80% 85% at 50% 42%, ' + schiarisci(hex, .55) + ' 0%, ' + hex + ' 100%)"></i>');
    };
    C.categorie.forEach(function (c) {
      var v = c.vetrina || {};
      strato('cat-' + c.id, v.tinta || '#F3ECE6');
      if (v.foto) img.push('<figure class="vetrina__foto' + (v.specchio ? ' vetrina__foto--specchio' : '') + '" data-v-foto="' + c.id + '"><img data-src="assets/img/' + v.foto + '-720.webp" data-srcset="assets/img/' + v.foto + '-720.webp 720w, assets/img/' + v.foto + '-1440.webp 1440w" sizes="(min-width: 960px) 40vw, 100vw" alt="" decoding="async"' + (v.posizione ? ' style="object-position:' + v.posizione + '"' : '') + '></figure>');
      if (v.oggetto) img.push('<figure class="vetrina__ferma" data-v-ferma="' + c.id + '"><img data-src="assets/img/vetrina-' + v.oggetto + '-240.webp" data-srcset="assets/img/vetrina-' + v.oggetto + '-240.webp 1x, assets/img/vetrina-' + v.oggetto + '-480.webp 2x" alt="" decoding="async"></figure>');
    });
    (C.smalti || []).forEach(function (sm, k) { strato('smalto-' + k, sm.tinta); });
    $('[data-v-strati]', VT.box).innerHTML = strati.join('');
    $('[data-v-immagini]', VT.box).innerHTML = img.join('');

    var fermo = function (err) {
      if (err) console.warn('La vetrina 3D non parte: restano le immagini ferme.', err);
      VT.modo = 'ferma'; VT.d3 = null;
      VT.box.classList.remove('is-3d'); VT.box.classList.add('is-ferma');
      carica(); vetrina(VT.cat, true);
    };
    var carica = function () { // le immagini si scaricano solo quando il listino si avvicina
      $$('img[data-src]', VT.box).forEach(function (im) {
        if (VT.modo === '3d' && im.closest('.vetrina__ferma')) return; // col 3D le immagini ferme non servono
        im.srcset = im.getAttribute('data-srcset'); im.src = im.getAttribute('data-src'); im.removeAttribute('data-src');
      });
    };
    VT.cat = VT.ordine[0];
    accendiTinta(tintaDi(VT.cat));
    var gl = null;
    if (document.documentElement.classList.contains('movimento') && window.IntersectionObserver && window.ResizeObserver) {
      try { var c = document.createElement('canvas'); gl = c.getContext('webgl2') || c.getContext('webgl'); } catch (e) { gl = null; }
    }
    var io = new IntersectionObserver(function (e) {
      if (!e[0].isIntersecting) return;
      io.disconnect();
      if (!gl) { fermo(); return; }
      VT.modo = '3d'; VT.box.classList.add('is-3d');
      carica();
      import(new URL('js/vetrina.js?v=2', document.baseURI).href).then(function (m) {
        VT.d3 = m.avvia($('[data-v-tela]', VT.box), { smalti: C.smalti || [] }, function (k) {
          VT.colore = k;
          var c = C.categorie.find(function (x) { return x.id === VT.cat; });
          if (c && c.vetrina && c.vetrina.oggetto === 'smalti') accendiTinta('smalto-' + k);
        });
        window.VBvetrina = VT.d3;
        var c0 = VT.cat; VT.cat = null;
        accendiTinta(tintaDi(c0));
        VT.box.classList.add('is-pronta');
        vetrina(c0);
      }).catch(fermo);
    }, { rootMargin: '30% 0px' });
    io.observe(VT.box); // la vetrina sta poco sotto l'apertura: parte appena si comincia a scorrere
  }
  function vetrina(id, forza) {
    if (!VT.box || !id || (id === VT.cat && !forza)) return;
    var prima = VT.ordine.indexOf(VT.cat), dopo = VT.ordine.indexOf(id);
    var dir = prima === -1 || dopo >= prima ? 1 : -1; // va avanti nella fila: entra da destra
    VT.box.style.setProperty('--dir', dir);
    VT.cat = id;
    var c = C.categorie.find(function (x) { return x.id === id; }), v = (c && c.vetrina) || {};
    accendiTinta(tintaDi(id));
    // Foto (e immagini ferme): quella nuova entra dal lato, la vecchia esce dall'altro
    $$('[data-v-foto], [data-v-ferma]', VT.box).forEach(function (f) {
      var mia = f.getAttribute('data-v-foto') === id || (VT.modo !== '3d' && f.getAttribute('data-v-ferma') === id);
      if (mia) {
        f.classList.remove('via'); f.style.setProperty('--da', dir);
        void f.offsetWidth; f.classList.add('on');
      } else if (f.classList.contains('on')) {
        f.style.setProperty('--a', -dir); f.classList.remove('on'); f.classList.add('via');
      }
    });
    if (VT.d3) { tintaVetro(id); VT.d3.mostra(v.oggetto || null); }
  }

  /* ==========================================================================
     EVENTI
     ========================================================================== */
  costruisciListino();
  costruisciPacchetti();
  aggiornaPulsanti();
  aggiornaBarra(false);
  preparaBuoni();
  preparaMappa();
  preparaGalleria();
  preparaVetrina();
  // Un link al sito con #unghie (o un'altra categoria) apre subito quella categoria
  if (location.hash && C.categorie.some(function (c) { return '#' + c.id === location.hash; })) {
    mostraCategoria(location.hash.slice(1));
    window.addEventListener('load', function () { if (boxSchede) boxSchede.scrollIntoView({ block: 'start' }); });
  }

  document.addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-aggiungi]'))) { var id = b.getAttribute('data-aggiungi'); cambia(id, scelte.indexOf(id) === -1); return; }
    if ((b = e.target.closest('[data-scheda]'))) { mostraCategoria(b.getAttribute('data-scheda')); return; }
    if ((b = e.target.closest('[data-vai-categoria]'))) { e.preventDefault(); mostraCategoria(b.getAttribute('data-vai-categoria'), false, true); return; }
    if ((b = e.target.closest('[data-lavori]'))) { apriGalleria(b.getAttribute('data-lavori'), b.getAttribute('data-da')); return; }
    if ((b = e.target.closest('[data-apri-prenotazione]'))) { apriFoglio(); return; }
    if ((b = e.target.closest('[data-togli]'))) {
      var tid = b.getAttribute('data-togli'), lista = $$('[data-togli]'), pos = lista.indexOf(b);
      cambia(tid, false);
      var dopo = $$('[data-togli]'); (dopo[Math.min(pos, dopo.length - 1)] || ui.vuoto.querySelector('a') || foglio).focus({ preventScroll: true });
      return;
    }
    if ((b = e.target.closest('[data-giorno]'))) { pren.giorno = b.getAttribute('data-giorno'); pren.ora = null; ui.errore.textContent = ''; disegnaFoglio(true); return; }
    if ((b = e.target.closest('[data-ora]'))) {
      pren.ora = Number(b.getAttribute('data-ora')); ui.errore.textContent = '';
      $$('[data-ora]').forEach(function (x) { x.setAttribute('aria-checked', x === b); });
      return;
    }
    if ((b = e.target.closest('[data-invia]'))) { invia(); }
  });
  // Frecce sinistra/destra tra le schede del listino
  boxSchede && boxSchede.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    var tab = $$('[data-scheda]', boxSchede), i = tab.indexOf(document.activeElement);
    if (i === -1) return;
    e.preventDefault();
    mostraCategoria(tab[(i + (e.key === 'ArrowRight' ? 1 : tab.length - 1)) % tab.length].getAttribute('data-scheda'), true);
  });
  modulo.addEventListener('submit', function (e) { e.preventDefault(); invia(); });
  // Sfumatura a destra finché la riga ha ancora elementi da scoprire
  function bordo(el) { el.classList.toggle('a-fine', el.scrollLeft + el.clientWidth >= el.scrollWidth - 4); }
  [boxSchede, ui.giorni].forEach(function (el) { if (!el) return; el.addEventListener('scroll', function () { bordo(el); }, { passive: true }); });
  window.addEventListener('resize', function () { if (boxSchede) bordo(boxSchede); });
  if (boxSchede) bordo(boxSchede);
  window.VBbordo = bordo;
  // Un'altra scheda del browser ha cambiato la prenotazione
  window.addEventListener('storage', function (e) {
    if (e.key !== CHIAVE) return;
    try { scelte = (JSON.parse(e.newValue) || []).filter(function (id) { return VOCI[id]; }); } catch (err) { scelte = []; }
    aggiornaPulsanti(); aggiornaBarra(false); if (foglio.open) disegnaFoglio();
  });
  // Gli orari di oggi scadono: si ricalcolano ogni minuto mentre il foglio è aperto
  setInterval(function () { if (foglio.open && ui.fatto.hidden) disegnaFoglio(true); }, 60000);

  window.VBpren = { messaggioWa: messaggioWa, stato: function () { return { scelte: scelte.slice(), pren: Object.assign({}, pren), agendo: AG.stato }; } };
})();

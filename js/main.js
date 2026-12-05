/* ==========================================================================
   VELIA · main.js — listino, pacchetti, prenotazione (WhatsApp o Agendo),
   buoni regalo e mappa al tocco.
   ========================================================================== */
(function () {
  'use strict';

  var V = window.VB, C = V.C, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ICONA = function (id, cls) { return '<svg class="ic ' + (cls || '') + '" aria-hidden="true"><use href="img/icone.svg?v=1#' + id + '"/></svg>'; };
  var norm = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); };

  /* ---------- Dati dal listino ---------- */
  var VOCI = {}; // id -> { id, nome, durata, prezzo, da, tipo: 't'|'p', ... }
  C.categorie.forEach(function (cat) {
    cat.trattamenti.forEach(function (t) { VOCI[t.id] = Object.assign({ tipo: 't', categoria: cat.nome }, t); });
  });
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
  function htmlVoce(t) {
    return '<li class="voce">' +
      '<h3 class="voce__nome">' + V.esc(t.nome) + '</h3>' +
      '<p class="voce__desc">' + V.esc(t.descrizione) + '</p>' +
      '<p class="voce__meta"><span class="voce__durata">' + V.durata(t.durata) + '</span><span class="voce__prezzo">' + (t.da ? '<small>da</small>' : '') + V.euro(t.prezzo) + '</span></p>' +
      '<button class="aggiungi" type="button" data-aggiungi="' + t.id + '" aria-pressed="false" aria-label="Aggiungi ' + V.esc(t.nome) + '">' + ICONA('i-piu', 'ic-piu') + ICONA('i-check', 'ic-check') + '<span>Aggiungi</span></button>' +
      '</li>';
  }
  function costruisciListino() {
    if (!boxListino) return;
    boxSchede.innerHTML = C.categorie.map(function (c, i) {
      return '<button class="scheda" type="button" role="tab" id="tab-' + c.id + '" aria-controls="cat-' + c.id + '" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '" data-scheda="' + c.id + '">' + V.esc(c.nome) + '<small>' + c.trattamenti.length + '</small></button>';
    }).join('');
    boxListino.innerHTML = C.categorie.map(function (c, i) {
      return '<div class="categoria" role="tabpanel" id="cat-' + c.id + '" aria-labelledby="tab-' + c.id + '"' + (i ? ' hidden' : '') + '>' +
        '<div class="categoria__lato">' +
          '<figure class="categoria__foto"><img src="assets/img/' + c.foto + '-720.webp" srcset="assets/img/' + c.foto + '-720.webp 720w, assets/img/' + c.foto + '-1440.webp 1440w" sizes="(min-width: 960px) 36vw, 100vw" width="720" height="480" alt="' + V.esc(c.alt) + '" loading="lazy" decoding="async"></figure>' +
          '<p class="categoria__intro">' + V.esc(c.intro) + '</p>' +
        '</div>' +
        '<ul class="voci" role="list">' + c.trattamenti.map(htmlVoce).join('') + '</ul>' +
        '</div>';
    }).join('');
  }
  function mostraCategoria(id, fuoco) {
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
      var mod = await import(new URL('js/agendo.js?v=2', document.baseURI).href);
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
      return '<li><span class="righe__nome">' + V.esc(v.nome) + '<small>' + sotto + '</small></span><span class="righe__prezzo">' + (v.da ? 'da ' : '') + V.euro(v.prezzo) + '</span>' +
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
      righe.push('- ' + v.nome + ' (' + d + ') ' + (v.da ? 'da ' : '') + V.euroWa(v.prezzo));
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
        return '<optgroup label="' + V.esc(c.nome) + '">' + c.trattamenti.map(function (t) { return '<option value="' + t.id + '">' + V.esc(t.nome) + ' – ' + (t.da ? 'da ' : '') + V.euro(t.prezzo) + '</option>'; }).join('') + '</optgroup>';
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
      css.rel = 'stylesheet'; css.href = 'js/vendor/leaflet/leaflet.css?v=1';
      document.head.appendChild(css);
      var js = document.createElement('script');
      js.src = 'js/vendor/leaflet/leaflet.js?v=1';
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
     EVENTI
     ========================================================================== */
  costruisciListino();
  costruisciPacchetti();
  aggiornaPulsanti();
  aggiornaBarra(false);
  preparaBuoni();
  preparaMappa();

  document.addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-aggiungi]'))) { var id = b.getAttribute('data-aggiungi'); cambia(id, scelte.indexOf(id) === -1); return; }
    if ((b = e.target.closest('[data-scheda]'))) { mostraCategoria(b.getAttribute('data-scheda')); return; }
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

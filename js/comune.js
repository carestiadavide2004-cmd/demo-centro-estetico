/* ==========================================================================
   VELIA · comune.js — funzioni usate da tutte le pagine
   (dati da config.js, ora italiana, aperto/chiuso, finestre, avvisi)
   ========================================================================== */
(function () {
  'use strict';

  var C = window.CONFIG;
  var GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
  var GIORNI_BREVI = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'];
  var MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];

  /* ---------- Formati ---------- */
  function maiuscola(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function euro(n) { // 50 -> "50 €", 12.5 -> "12,50 €"
    var v = Number(n) || 0;
    return (v % 1 === 0 ? String(v) : v.toFixed(2).replace('.', ',')).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €';
  }
  function euroWa(n) { // per il messaggio WhatsApp: "€ 50"
    return '€ ' + euro(n).replace(' €', '');
  }
  function durata(min) { // 45 -> "45 min", 90 -> "1 h 30 min", 120 -> "2 h"
    min = Math.round(min);
    if (min < 60) return min + ' min';
    var h = Math.floor(min / 60), m = min % 60;
    return h + ' h' + (m ? ' ' + m + ' min' : '');
  }
  function minuti(hhmm) { var p = String(hhmm).split(':'); return Number(p[0]) * 60 + Number(p[1]); }
  function hhmm(min) { return String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0'); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function ridotto() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }

  /* ---------- Ora italiana (Europe/Rome), qualunque sia il fuso del telefono ---------- */
  var fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  function oraRoma(adesso) {
    var p = {};
    fmt.formatToParts(adesso || new Date()).forEach(function (x) { p[x.type] = x.value; });
    return { data: p.year + '-' + p.month + '-' + p.day, min: Number(p.hour) * 60 + Number(p.minute) };
  }
  function piuGiorni(data, n) { // "2026-12-05" + 1 -> "2026-12-06"
    var a = data.split('-').map(Number);
    return new Date(Date.UTC(a[0], a[1] - 1, a[2] + n)).toISOString().slice(0, 10);
  }
  function giornoSettimana(data) { var a = data.split('-').map(Number); return new Date(Date.UTC(a[0], a[1] - 1, a[2])).getUTCDay(); }
  function partiData(data) { var a = data.split('-').map(Number); return { g: a[2], m: a[1] - 1, dow: giornoSettimana(data) }; }
  function dataLunga(data) { // "Giovedì 12 dicembre"
    var p = partiData(data);
    return maiuscola(GIORNI[p.dow]) + ' ' + p.g + ' ' + MESI[p.m];
  }

  /* ---------- Orari di apertura da config.js ---------- */
  function fasce(data) { // [[570, 1170]] in minuti; [] se chiuso
    if ((C.chiusure || []).indexOf(data) !== -1) return [];
    return (C.orari[giornoSettimana(data)] || []).map(function (f) { return [minuti(f[0]), minuti(f[1])]; });
  }
  function statoApertura() {
    var r = oraRoma(), oggi = fasce(r.data);
    for (var i = 0; i < oggi.length; i++) if (r.min >= oggi[i][0] && r.min < oggi[i][1]) return { aperto: true, testo: 'Aperto ora · chiude alle ' + hhmm(oggi[i][1]) };
    for (var j = 0; j < oggi.length; j++) if (oggi[j][0] > r.min) return { aperto: false, testo: 'Chiuso ora · apre alle ' + hhmm(oggi[j][0]) };
    for (var k = 1; k <= 14; k++) {
      var d = piuGiorni(r.data, k), f = fasce(d);
      if (f.length) return { aperto: false, testo: 'Chiuso ora · riapre ' + (k === 1 ? 'domani' : GIORNI[giornoSettimana(d)]) + ' alle ' + hhmm(f[0][0]) };
    }
    return { aperto: false, testo: 'Chiuso ora' };
  }

  /* ---------- WhatsApp ---------- */
  function linkWa(testo) { return 'https://wa.me/' + C.centro.whatsapp + '?text=' + encodeURIComponent(testo); }
  function apriWa(testo) {
    var url = linkWa(testo);
    var w = window.open(url, '_blank');
    if (w) { try { w.opener = null; } catch (e) { /* niente */ } } else { location.href = url; }
    return url;
  }

  /* ---------- Testi presi da config.js ---------- */
  function riempi() {
    var c = C.centro, l = C.legale;
    document.querySelectorAll('[data-cfg]').forEach(function (el) { var v = c[el.getAttribute('data-cfg')]; if (v) el.textContent = v; });
    document.querySelectorAll('[data-tel]').forEach(function (el) { el.href = 'tel:' + c.telefonoLink; });
    document.querySelectorAll('[data-wa]').forEach(function (el) { el.href = linkWa('Ciao ' + c.nome + ', vorrei un’informazione.'); });
    document.querySelectorAll('[data-legale]').forEach(function (el) { el.textContent = l.ragioneSociale + ' – P.IVA ' + l.piva + ' – ' + l.sede; });
    document.querySelectorAll('[data-cfg-legale]').forEach(function (el) { var v = l[el.getAttribute('data-cfg-legale')]; if (v) el.textContent = v; });
    document.querySelectorAll('[data-email-privacy]').forEach(function (el) { el.textContent = l.emailPrivacy; el.href = 'mailto:' + l.emailPrivacy; });
    document.querySelectorAll('[data-social]').forEach(function (li) {
      var s = c.social[li.getAttribute('data-social')];
      if (!s) { li.hidden = true; return; }
      var span = li.querySelector('span');
      span.textContent = (li.getAttribute('data-social') === 'instagram' ? 'Instagram ' : 'Facebook ') + s.nome;
      if (s.url) { // con il link vero diventa cliccabile
        var a = document.createElement('a');
        a.href = s.url; a.target = '_blank'; a.rel = 'noopener';
        while (li.firstChild) a.appendChild(li.firstChild);
        li.appendChild(a);
      }
    });
    if (!C.demo) document.querySelectorAll('[data-solo-demo]').forEach(function (el) { el.hidden = true; });
    var st = statoApertura();
    document.querySelectorAll('[data-stato]').forEach(function (el) {
      el.textContent = st.testo;
      el.parentNode.classList.toggle('is-aperto', st.aperto);
    });
    riempiOrari();
  }
  // "Martedì – venerdì   09:30–19:30"
  function riempiOrari() {
    var ul = document.querySelector('[data-orari]');
    if (!ul) return;
    var ordine = [1, 2, 3, 4, 5, 6, 0], gruppi = [];
    var testo = function (g) { var f = C.orari[g] || []; return f.length ? f.map(function (x) { return x[0] + '–' + x[1]; }).join(' · ') : 'chiuso'; };
    ordine.forEach(function (g) {
      var t = testo(g), u = gruppi[gruppi.length - 1];
      if (u && u.t === t) u.giorni.push(g); else gruppi.push({ t: t, giorni: [g] });
    });
    var oggi = giornoSettimana(oraRoma().data);
    ul.innerHTML = gruppi.map(function (gr) {
      var nome = maiuscola(GIORNI[gr.giorni[0]]) + (gr.giorni.length > 1 ? ' – ' + GIORNI[gr.giorni[gr.giorni.length - 1]] : '');
      var qui = gr.giorni.indexOf(oggi) !== -1;
      return '<li' + (qui ? ' class="is-oggi"' : '') + '><span>' + nome + (qui ? ' <span class="sr-only">(oggi)</span>' : '') + '</span><span>' + gr.t + '</span></li>';
    }).join('');
  }

  /* ---------- Finestre (dialog nativi: animazione, Esc, focus intrappolato) ---------- */
  var SELEZ = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  function apri(dlg, opz) {
    if (!dlg || dlg.open) return;
    opz = opz || {};
    dlg._ritorno = document.activeElement;
    dlg.showModal();
    document.documentElement.classList.add('is-locked');
    (opz.focus || dlg.querySelector('[data-chiudi]') || dlg).focus({ preventScroll: true });
    dlg.getBoundingClientRect();
    requestAnimationFrame(function () { dlg.classList.add('is-open'); });
  }
  function chiudi(dlg) {
    return new Promise(function (fatto) {
      if (!dlg || !dlg.open) { fatto(); return; }
      dlg.classList.remove('is-open');
      var fine = function () { if (dlg.open) dlg.close(); fatto(); };
      if (ridotto()) fine(); else setTimeout(fine, 320);
    });
  }
  function preparaFinestre() {
    document.querySelectorAll('dialog').forEach(function (dlg) {
      dlg.addEventListener('cancel', function (e) { e.preventDefault(); chiudi(dlg); });
      dlg.addEventListener('close', function () {
        dlg.classList.remove('is-open');
        if (!document.querySelector('dialog[open]')) document.documentElement.classList.remove('is-locked');
        var r = dlg._ritorno; dlg._ritorno = null;
        if (r && document.contains(r) && r.focus) { try { r.focus({ preventScroll: true }); } catch (e) { /* niente */ } }
      });
      dlg.addEventListener('click', function (e) {
        var c = e.target.closest('[data-chiudi]');
        if (e.target === dlg || c) {
          var link = c && c.getAttribute('href');
          if (link && link.charAt(0) === '#') { // link interno: chiude e poi va alla sezione
            e.preventDefault();
            dlg._ritorno = null;
            chiudi(dlg).then(function () { var t = document.querySelector(link); if (t) t.scrollIntoView({ behavior: ridotto() ? 'auto' : 'smooth' }); });
          } else chiudi(dlg);
        }
      });
      dlg.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        var el = Array.prototype.filter.call(dlg.querySelectorAll(SELEZ), function (x) { return x.offsetWidth || x.offsetHeight; });
        if (!el.length) return;
        if (e.shiftKey && document.activeElement === el[0]) { e.preventDefault(); el[el.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === el[el.length - 1]) { e.preventDefault(); el[0].focus(); }
      });
    });
    var menu = document.getElementById('menu');
    document.querySelectorAll('[data-apri-menu]').forEach(function (b) { b.addEventListener('click', function () { apri(menu); }); });
  }

  /* ---------- Avviso breve ---------- */
  var timer;
  function avviso(testo) {
    var t = document.getElementById('avviso');
    if (!t) return;
    var ospite = document.querySelector('dialog[open]') || document.body;
    if (t.parentNode !== ospite) ospite.appendChild(t);
    t.textContent = testo;
    t.classList.remove('is-on'); t.getBoundingClientRect(); t.classList.add('is-on');
    clearTimeout(timer);
    timer = setTimeout(function () { t.classList.remove('is-on'); }, 2400);
  }

  /* ---------- Testata: filo sotto quando si scorre ---------- */
  var testata = document.querySelector('[data-testata]');
  if (testata) {
    var su = function () { testata.classList.toggle('is-scorsa', window.scrollY > 8); };
    window.addEventListener('scroll', su, { passive: true }); su();
  }

  riempi();
  preparaFinestre();

  window.VB = {
    C: C, GIORNI: GIORNI, GIORNI_BREVI: GIORNI_BREVI, MESI: MESI,
    maiuscola: maiuscola, euro: euro, euroWa: euroWa, durata: durata, minuti: minuti, hhmm: hhmm, esc: esc, ridotto: ridotto,
    oraRoma: oraRoma, piuGiorni: piuGiorni, giornoSettimana: giornoSettimana, partiData: partiData, dataLunga: dataLunga,
    fasce: fasce, statoApertura: statoApertura, linkWa: linkWa, apriWa: apriWa,
    apri: apri, chiudi: chiudi, avviso: avviso
  };
})();

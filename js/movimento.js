/* ==========================================================================
   VELIA · movimento.js — animazioni con GSAP + ScrollTrigger (file locali).
   Calme, da spa. Solo transform, opacity e clip-path. Niente scroll-jacking.
   Con "riduci movimento" o senza GSAP: tutto visibile subito.
   ========================================================================== */
(function () {
  'use strict';
  var html = document.documentElement;
  var g = window.gsap, ST = window.ScrollTrigger;
  if (!html.classList.contains('movimento') || !g || !ST) { html.classList.add('mov-ok'); return; }
  g.registerPlugin(ST);
  // Su telefono la tastiera e le barre di Safari cambiano solo l'altezza: non ricalcolare
  ST.config({ ignoreMobileResize: true });

  var ease = 'power3.out', calma = 'power2.out';
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Titoli divisi in righe ----------
     Ogni riga sta dentro una "finestra" (clip-path) e sale da sotto il suo bordo. */
  function parole(el) {
    var out = [], cur = null;
    (function giro(nodo, em) {
      Array.prototype.forEach.call(nodo.childNodes, function (n) {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { cur = null; return; }
            if (!cur) { cur = []; out.push(cur); }
            cur.push({ t: t, em: em });
          });
        } else if (n.nodeType === 1 && n.tagName === 'BR') { cur = null; out.push('BR'); }
        else if (n.nodeType === 1) giro(n, em || n.tagName === 'EM');
      });
    })(el, false);
    return out;
  }
  function htmlParola(p) {
    return p.map(function (x) { var t = x.t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); return x.em ? '<em>' + t + '</em>' : t; }).join('');
  }
  function dividi(el) {
    if (!el.dataset.originale) el.dataset.originale = el.innerHTML;
    var tutte = parole(el), w = tutte.filter(function (p) { return p !== 'BR'; });
    el.innerHTML = tutte.map(function (p) { return p === 'BR' ? '<br>' : '<span class="parola">' + htmlParola(p) + '</span>'; }).join(' ');
    var righe = [], top = null;
    $$('.parola', el).forEach(function (s, i) {
      var y = s.offsetTop;
      if (top === null || Math.abs(y - top) > 4) { righe.push([]); top = y; }
      righe[righe.length - 1].push(w[i]);
    });
    el.innerHTML = righe.map(function (r) {
      return '<span class="riga"><span class="riga__in">' + r.map(htmlParola).join(' ') + '</span></span>';
    }).join(' ');
    return $$('.riga__in', el);
  }

  var titoli = $$('[data-titolo]');
  function preparaTitoli() { titoli.forEach(function (el) { el._righe = dividi(el); }); }

  function avvia() {
    preparaTitoli();

    /* ---------- Apertura: entrata ---------- */
    var sfondo = document.querySelector('[data-apertura-foto]');
    var h1 = document.querySelector('.apertura h1, .pc-apertura h1');
    var resto = $$('.apertura__testo > :not(h1), .pc-apertura__testo > :not(h1), .pc-apertura .chat');
    var tl = g.timeline({ defaults: { ease: ease } });
    if (sfondo) tl.fromTo(sfondo.querySelector('img'), { scale: 1.08 }, { scale: 1, duration: 2.4, ease: 'power2.out', clearProps: 'transform' }, 0);
    if (h1 && h1._righe) tl.fromTo(h1._righe, { yPercent: 120 }, { yPercent: 0, duration: 1.15, stagger: .12, ease: 'power4.out' }, .15);
    if (resto.length) tl.fromTo(resto, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: .9, stagger: .08, clearProps: 'transform' }, .55);
    html.classList.add('mov-ok');

    /* ---------- Apertura: scorrendo la foto va più lenta e si allarga appena,
       il testo sale e sfuma ---------- */
    var apertura = document.querySelector('.apertura');
    if (apertura && sfondo) {
      var st = { trigger: apertura, start: 'top top', end: 'bottom top', scrub: true };
      g.fromTo(sfondo, { yPercent: 0, scale: 1 }, { yPercent: 22, scale: 1.06, ease: 'none', scrollTrigger: st });
      g.fromTo('.apertura__in', { y: 0, opacity: 1 }, { y: -70, opacity: 0, ease: 'none', immediateRender: false,
        scrollTrigger: { trigger: apertura, start: 'top top', end: '65% top', scrub: true } });
    }

    /* ---------- Titoli delle sezioni: riga per riga ---------- */
    titoli.forEach(function (el) {
      if (el === h1 || !el._righe) return;
      g.fromTo(el._righe, { yPercent: 120 }, {
        yPercent: 0, duration: 1.1, stagger: .1, ease: 'power4.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });

    /* ---------- Testi brevi: salgono piano ---------- */
    $$('main section:not(.apertura):not(.pc-apertura) [data-sale]').forEach(function (el) {
      g.fromTo(el, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .9, ease: calma, clearProps: 'transform',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });

    /* ---------- Foto delle sezioni: la tenda si apre, zoom da 1,08 a 1 ---------- */
    function tenda(el, start) {
      var img = el.querySelector('img');
      var t = g.timeline({ scrollTrigger: { trigger: el, start: start || 'top 86%', once: true } });
      t.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power3.inOut', clearProps: 'clipPath' });
      if (img) t.fromTo(img, { scale: 1.08 }, { scale: 1, duration: 1.8, ease: calma, clearProps: 'transform' }, 0);
    }
    $$('main section:not(.apertura) [data-velo]').forEach(function (el) { tenda(el); });
    var primoLato = document.querySelector('.categoria:not([hidden]) .categoria__lato');
    if (primoLato) tenda(primoLato);

    /* ---------- Listino e pacchetti: le schede entrano una dopo l'altra ---------- */
    function inFila(box, sel, passo) {
      var el = $$(sel, box);
      if (!el.length) return;
      g.fromTo(el, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: .85, stagger: passo || .09, ease: calma, clearProps: 'transform',
        scrollTrigger: { trigger: box, start: 'top 84%', once: true } });
    }
    var primo = document.querySelector('.categoria:not([hidden])');
    if (primo) inFila(primo, '.voce', .08);
    var pacchetti = document.querySelector('[data-pacchetti]');
    if (pacchetti) inFila(pacchetti, '.pacchetto', .12);

    /* ---------- Buono regalo: leggera inclinazione 3D, poi dritto ---------- */
    var buono = document.querySelector('[data-buono]');
    if (buono) g.fromTo(buono,
      { transformPerspective: 1100, rotationX: 16, rotationY: -10, y: 46, opacity: 0, transformOrigin: '50% 100%' },
      { rotationX: 0, rotationY: 0, y: 0, opacity: 1, duration: 1.4, ease: 'power3.out', clearProps: 'transform',
        scrollTrigger: { trigger: buono, start: 'top 86%', once: true } });

    // Cambio categoria del listino: dissolvenza breve
    window.VBmovimento = {
      categoria: function (p) {
        g.fromTo(p.querySelectorAll('.categoria__lato, .voce'), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .04, ease: ease, clearProps: 'transform,opacity' });
      }
    };

    // Ricalcolo solo se cambia la larghezza (non quando si apre la tastiera)
    var larghezza = window.innerWidth;
    window.addEventListener('resize', function () {
      if (window.innerWidth === larghezza) return;
      larghezza = window.innerWidth;
      // Le righe dei titoli cambiano con la larghezza: si rifanno, già visibili
      titoli.forEach(function (el) {
        var visto = !el._righe || !el._righe.length || g.getProperty(el._righe[0], 'yPercent') === 0;
        if (!visto) return;
        g.killTweensOf(el._righe);
        el._righe = dividi(el);
      });
      ST.refresh();
    });
    window.addEventListener('load', function () { ST.refresh(); });
  }

  // Le righe si misurano con i caratteri veri: aspetta i font (massimo 1,2 secondi)
  var pronto = false;
  function una() { if (pronto) return; pronto = true; avvia(); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(una);
  setTimeout(una, 1200);
})();

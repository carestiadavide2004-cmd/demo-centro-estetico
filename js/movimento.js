/* ==========================================================================
   VELIA · movimento.js — animazioni con GSAP + ScrollTrigger (file locali).
   Solo transform, opacity e clip-path. Niente scroll-jacking.
   Con "riduci movimento" o senza GSAP: tutto visibile subito.
   ========================================================================== */
(function () {
  'use strict';
  var html = document.documentElement;
  var g = window.gsap, ST = window.ScrollTrigger;
  if (!html.classList.contains('movimento') || !g || !ST) { html.classList.add('mov-ok'); return; }
  g.registerPlugin(ST);
  // Su telefono l'apertura della tastiera cambia solo l'altezza: non ricalcolare
  ST.config({ ignoreMobileResize: true });

  var ease = 'power3.out';
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Apertura ---------- */
  var foto = document.querySelector('.apertura__foto'), testo = $$('.apertura__testo > *, .pc-apertura__testo > *, .pc-apertura .chat');
  html.classList.add('mov-ok');
  var tl = g.timeline({ defaults: { ease: ease } });
  if (foto) {
    tl.fromTo(foto, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power3.inOut', clearProps: 'clipPath' }, 0)
      .fromTo(foto.querySelector('img'), { scale: 1.12 }, { scale: 1, duration: 1.6, clearProps: 'transform' }, 0);
  }
  if (testo.length) tl.fromTo(testo, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: .9, stagger: .09, clearProps: 'transform' }, .25);

  /* ---------- Titoli e testi delle sezioni ---------- */
  function entra(el, da) {
    g.fromTo(el, Object.assign({ opacity: 0 }, da), {
      opacity: 1, y: 0, duration: .9, ease: ease, clearProps: 'transform',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  }
  $$('main section:not(.apertura):not(.pc-apertura) [data-titolo], .piede [data-titolo]').forEach(function (el) { entra(el, { y: 34 }); });
  $$('main section:not(.apertura):not(.pc-apertura) [data-sale]').forEach(function (el) { entra(el, { y: 20 }); });

  /* ---------- Foto con il velo: tendina dall'alto ---------- */
  $$('main section:not(.apertura) [data-velo]').forEach(function (el) {
    var img = el.querySelector('img');
    g.timeline({ scrollTrigger: { trigger: el, start: 'top 85%', once: true } })
      .fromTo(el, { clipPath: 'inset(14% 0% 0% 0%)', opacity: 0 }, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: 1.1, ease: 'power3.inOut', clearProps: 'clipPath' })
      .fromTo(img, { scale: 1.1 }, { scale: 1, duration: 1.4, ease: ease, clearProps: 'transform' }, 0);
  });

  /* ---------- Parallasse leggera sulla foto grande del centro ---------- */
  var cabina = document.querySelector('.centro__grande img');
  if (cabina) {
    g.fromTo(cabina, { yPercent: -5, scale: 1.1 }, { yPercent: 5, scale: 1.1, ease: 'none', scrollTrigger: { trigger: '.centro__grande', start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  /* ---------- Listino e pacchetti: le righe salgono in fila ---------- */
  function righe(box, sel) {
    var el = $$(sel, box);
    if (!el.length) return;
    g.fromTo(el, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .06, ease: ease, clearProps: 'transform', scrollTrigger: { trigger: box, start: 'top 85%', once: true } });
  }
  var primo = document.querySelector('.categoria:not([hidden])');
  if (primo) righe(primo, '.voce, .categoria__lato');
  var pacchetti = document.querySelector('[data-pacchetti]');
  if (pacchetti) righe(pacchetti, '.pacchetto');
  var buono = document.querySelector('[data-buono]');
  if (buono) g.fromTo(buono, { y: 40, rotation: -2.5, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: 1.1, ease: ease, clearProps: 'transform', scrollTrigger: { trigger: buono, start: 'top 85%', once: true } });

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
    ST.refresh();
  });
  window.addEventListener('load', function () { ST.refresh(); });
})();

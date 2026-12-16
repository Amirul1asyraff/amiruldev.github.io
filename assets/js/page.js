/* Sub-pages: menu, smooth scroll, reveals, a slow scroll-linked turn of the core. */
(function () {
  'use strict';
  var nav = document.getElementById('nav');
  var toggle = document.getElementById('nav-toggle');
  var links = document.getElementById('nav-links');
  if (nav && toggle && links) {
    var setMenu = function (open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
    links.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
    });
  }

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') {
    if (window.Core) window.Core.render();
    return;
  }
  document.documentElement.classList.add('motion');
  var gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);

  var lenis = null;
  if (typeof window.Lenis !== 'undefined') {
    lenis = new window.Lenis({ lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  gsap.from('.case-hero-inner > *', { autoAlpha: 0, y: 28, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 0.1 });
  ScrollTrigger.batch('.reveal', {
    start: 'top 88%', once: true,
    onEnter: function (els) { gsap.to(els, { autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.08 }); }
  });

  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: function (self) {
      var y = self.scroll();
      nav.classList.toggle('is-scrolled', y > 40);
      if (!nav.classList.contains('is-open')) nav.classList.toggle('is-hidden', self.direction === 1 && y > 400);
    }
  });

  if (window.Core) {
    var base = window.Core.target.rx;
    gsap.ticker.add(function () {
      var y = lenis ? lenis.animatedScroll : window.scrollY;
      window.Core.target.rx = base + y * 0.00025;
    });
  }
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();

/* =========================================================================
   skycore.my homepage motion: Lenis smooth scroll + GSAP ScrollTrigger.
   Everything degrades: no JS = static page; reduced motion = no pinning,
   no smooth scroll, no reveals, a still core.
   ========================================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;
  var hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  var live = document.getElementById('live');

  /* ---------------- mobile menu (works without GSAP) ---------------- */
  var nav = document.getElementById('nav');
  var toggle = document.getElementById('nav-toggle');
  var links = document.getElementById('nav-links');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  links.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
  });
  window.matchMedia('(min-width: 768px)').addEventListener('change', function (e) { if (e.matches) setMenu(false); });

  /* ---------------- copy email ---------------- */
  var copyBtn = document.getElementById('copy-email');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email');
      var label = copyBtn.querySelector('.copy-label');
      var done = function () {
        copyBtn.classList.add('is-done');
        label.textContent = 'Copied';
        live.textContent = 'Email address copied';
        setTimeout(function () { copyBtn.classList.remove('is-done'); label.textContent = 'Copy address'; }, 2400);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done, function () { label.textContent = email; });
      } else {
        label.textContent = email;   // no clipboard: show it so it can be copied by hand
      }
    });
  }

  /* ---------------- nothing below runs without motion ---------------- */
  if (reduced || !hasGsap) {
    if (window.Core) window.Core.render();
    return;
  }

  root.classList.add('motion');
  var gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);

  /* ---------------- smooth scroll ---------------- */
  var lenis = null;
  if (typeof window.Lenis !== 'undefined') {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  // In-page links: smooth, but the URL hash still updates (deep links + back button keep working).
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href');
    var target = id === '#home' ? document.body : document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(id === '#home' ? 0 : target, { duration: 1.4 });
    else target.scrollIntoView({ behavior: 'smooth' });
    history.pushState(null, '', id);
    if (target !== document.body) {
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  });

  /* ---------------- split headings into words ---------------- */
  function split(el) {
    var walk = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'w';
            var inner = document.createElement('span'); inner.textContent = part;
            w.appendChild(inner); frag.appendChild(w);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      });
    };
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    walk(el);
    Array.prototype.forEach.call(el.querySelectorAll('.w'), function (w) { w.setAttribute('aria-hidden', 'true'); });
    return el.querySelectorAll('.w > span');
  }

  /* ---------------- hero intro ---------------- */
  var heroWords = split(document.querySelector('.hero-title'));
  gsap.set(heroWords, { yPercent: 115 });
  gsap.set(['.hero-status', '.hero-sub', '.hero-ctas'], { autoAlpha: 0, y: 24 });
  var intro = gsap.timeline({ delay: 0.15 });
  intro
    .to(heroWords, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.07 })
    .to('.hero-status', { autoAlpha: 1, y: 0, duration: 0.9, ease: 'expo.out' }, 0.35)
    .to(['.hero-sub', '.hero-ctas'], { autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.1 }, 0.55);

  // The hero text lifts away as you scroll off it.
  gsap.to('.hero-inner', {
    yPercent: -18, autoAlpha: 0.15, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });

  /* ---------------- heading + block reveals ---------------- */
  Array.prototype.forEach.call(document.querySelectorAll('.reveal-lines, .contact-title'), function (el) {
    var words = split(el);
    gsap.set(words, { yPercent: 115 });
    ScrollTrigger.create({
      trigger: el, start: 'top 85%', once: true,
      onEnter: function () { gsap.to(words, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.05 }); }
    });
  });
  ScrollTrigger.batch('.reveal', {
    start: 'top 88%', once: true,
    onEnter: function (els) { gsap.to(els, { autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.08 }); }
  });

  /* ---------------- marquee: speeds up with scroll velocity ---------------- */
  var marquee = gsap.to('.marquee-track', { xPercent: -50, duration: 38, ease: 'none', repeat: -1 });
  ScrollTrigger.create({
    trigger: '.marquee', start: 'top bottom', end: 'bottom top',
    onUpdate: function (self) {
      var v = self.getVelocity();
      gsap.to(marquee, { timeScale: (v < 0 ? -1 : 1) * (1 + Math.min(Math.abs(v) / 250, 6)), duration: 0.2, overwrite: true });
      gsap.to(marquee, { timeScale: v < 0 ? -1 : 1, duration: 1.2, delay: 0.25, ease: 'power2.out' });
    }
  });

  /* ---------------- nav: hide on the way down, show on the way up ---------------- */
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: function (self) {
      var y = self.scroll();
      nav.classList.toggle('is-scrolled', y > 40);
      if (nav.classList.contains('is-open')) return;
      nav.classList.toggle('is-hidden', self.direction === 1 && y > 400);
    }
  });
  ['about', 'work', 'projects', 'journey'].forEach(function (id) {
    var link = links.querySelector('a[href="#' + id + '"]');
    var sec = document.getElementById(id);
    if (!link || !sec) return;
    ScrollTrigger.create({
      trigger: sec, start: 'top 50%', end: 'bottom 50%',
      onToggle: function (self) { link.classList.toggle('is-current', self.isActive); }
    });
  });

  /* ---------------- process: pinned, one step per screen of scroll ---------------- */
  var steps = document.querySelectorAll('.step');
  var bar = document.querySelector('.step-progress span');
  var processST = ScrollTrigger.create({
    trigger: '.process', start: 'top top', end: '+=300%', pin: '.process-pin', scrub: true,
    onUpdate: function (self) {
      var idx = Math.min(steps.length - 1, Math.floor(self.progress * steps.length * 0.999));
      Array.prototype.forEach.call(steps, function (s, i) { s.classList.toggle('is-active', i === idx); });
      bar.style.transform = 'scaleX(' + self.progress + ')';
    }
  });

  /* ---------------- projects: sideways pan on desktop ---------------- */
  var projectsST = null;
  var mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', function () {
    var track = document.querySelector('.projects-track');
    var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
    var tween = gsap.to(track, {
      x: function () { return -dist(); }, ease: 'none',
      scrollTrigger: {
        trigger: '.projects', start: 'top top', end: function () { return '+=' + dist(); },
        pin: true, scrub: 1, invalidateOnRefresh: true
      }
    });
    projectsST = tween.scrollTrigger;
    return function () { projectsST = null; };
  });
  mm.add('(max-width: 899px)', function () {
    ScrollTrigger.batch('.project', {
      start: 'top 90%', once: true,
      onEnter: function (els) { gsap.from(els, { autoAlpha: 0, y: 40, duration: 1, ease: 'expo.out', stagger: 0.1 }); }
    });
  });

  // Card tilt follows the pointer (mouse only).
  if (finePointer) {
    Array.prototype.forEach.call(document.querySelectorAll('.project'), function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg');
        card.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg');
      });
      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--ry', '0deg'); card.style.setProperty('--rx', '0deg');
      });
    });
  }

  /* ---------------- journey line draws itself ---------------- */
  gsap.to('.timeline-line > span', {
    scaleY: 1, ease: 'none',
    scrollTrigger: { trigger: '.timeline', start: 'top 70%', end: 'bottom 60%', scrub: true }
  });

  /* ---------------- magnetic buttons ---------------- */
  if (finePointer) {
    Array.prototype.forEach.call(document.querySelectorAll('.magnetic'), function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        btn.style.setProperty('--mx', ((e.clientX - r.left - r.width / 2) * 0.28).toFixed(1) + 'px');
        btn.style.setProperty('--my', ((e.clientY - r.top - r.height / 2) * 0.4).toFixed(1) + 'px');
      });
      btn.addEventListener('pointerleave', function () {
        btn.style.setProperty('--mx', '0px'); btn.style.setProperty('--my', '0px');
      });
    });
  }

  /* ---------------- the core follows the story ---------------- */
  var Core = window.Core;
  if (Core) {
    var wide = Core.wide;
    var S = {
      hero:    { morph: 0, ox: wide ? 0.5 : 0,   oy: wide ? 0 : -0.62, scale: wide ? 0.86 : 0.62, alpha: wide ? 1 : 0.85 },
      about:   { morph: 0, ox: wide ? 0.74 : 0.55, oy: wide ? 0.5 : 0.62, scale: wide ? 0.3 : 0.28, alpha: 0.5 },
      p0:      { morph: 1, ox: wide ? 0.45 : 0,  oy: wide ? 0 : -0.6,  scale: wide ? 0.9 : 0.5, alpha: wide ? 1 : 0.7 },
      p3:      { morph: 4, ox: wide ? 0.45 : 0,  oy: wide ? 0 : -0.6,  scale: wide ? 0.9 : 0.5, alpha: wide ? 1 : 0.7 },
      field:   { morph: 5, ox: 0, oy: 0, scale: 1, alpha: 0.5 },
      journey: { morph: 5, ox: 0, oy: 0, scale: 1.1, alpha: 0.32 },
      contact: { morph: 6, ox: 0, oy: 0, scale: wide ? 1.05 : 0.85, alpha: 0.6 }
    };
    var keys = [];
    var mark = function (sel, start) { return ScrollTrigger.create({ trigger: sel, start: start }); };
    var mAbout = mark('#about', 'top 55%');
    var mJourney = mark('#journey', 'top 60%');
    var mContact = mark('#contact', 'top 75%');
    var mContactIn = mark('#contact', 'top 15%');
    var mProjects = mark('#projects', 'top 60%');

    var build = function () {
      var vh = window.innerHeight;
      var projStart = projectsST ? projectsST.start : mProjects.start;
      keys = [
        [0, S.hero],
        [Math.max(1, mAbout.start - vh * 0.1), S.hero],
        [mAbout.start + vh * 0.4, S.about],
        [processST.start - vh * 0.5, S.about],
        [processST.start, S.p0],
        [processST.end, S.p3],
        [Math.max(processST.end + 1, projStart - vh * 0.2), S.p3],
        [projStart + vh * 0.2, S.field],
        [mJourney.start, S.field],
        [mJourney.start + vh * 0.5, S.journey],
        [mContact.start, S.journey],
        [mContactIn.start, S.contact]
      ].sort(function (a, b) { return a[0] - b[0]; });
    };
    ScrollTrigger.addEventListener('refresh', build);
    build();

    // Steps inside the pinned process: morph 1 -> 4 in four held stages, not a smear.
    var processMorph = function (p) {
      var x = p * 4, i = Math.min(3, Math.floor(x)), f = x - i;
      var ease = f < 0.55 ? 0 : (f - 0.55) / 0.45;
      ease = ease * ease * (3 - 2 * ease);
      return 1 + i + (i < 3 ? ease : 0);
    };

    gsap.ticker.add(function () {
      var y = lenis ? lenis.animatedScroll : window.scrollY;
      var t = Core.target, a = keys[0], b = keys[keys.length - 1];
      for (var k = 0; k < keys.length - 1; k++) {
        if (y >= keys[k][0] && y <= keys[k + 1][0]) { a = keys[k]; b = keys[k + 1]; break; }
      }
      if (y > keys[keys.length - 1][0]) a = b;
      var span = b[0] - a[0], f = span > 0 ? (y - a[0]) / span : 0;
      f = f * f * (3 - 2 * f);
      for (var key in a[1]) t[key] = a[1][key] + (b[1][key] - a[1][key]) * f;
      if (y >= processST.start && y <= processST.end) t.morph = processMorph(processST.progress);
      t.rx = 0.25 + y * 0.00018;
    });
  }

  /* fonts and images change layout: re-measure once they land */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();

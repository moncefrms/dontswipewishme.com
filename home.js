// Défilement fluide (Lenis), animations 3D liées au défilement (GSAP ScrollTrigger),
// décompte jusqu'à 18h (heure de Paris) et liste d'attente.
(function () {
  var SUPABASE_URL = 'https://exobdmuoykyoaiovtxqb.supabase.co';
  var PUBLISHABLE_KEY = 'sb_publishable_mWLXZ9N0UQyU9xTqxL_T-g_z4V52EHn';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  // Tranche des iPhone : couches empilées derrière l'écran, plus un dos.
  document.querySelectorAll('.device').forEach(function (d) {
    var screen = d.querySelector('.screen');
    for (var i = 1; i <= 12; i++) {
      var e = document.createElement('div');
      e.className = 'edge';
      e.style.transform = 'translateZ(' + (-i * 0.9) + 'px)';
      if (i === 12) { e.style.background = 'linear-gradient(160deg,#2a2a2e,#111113)'; }
      d.insertBefore(e, screen);
    }
    var back = document.createElement('div');
    back.className = 'back';
    back.textContent = 'WISH ME';
    d.insertBefore(back, screen);
  });

  setupClock();
  setupWaitlist();
  trackVisit();
  setupWish();

  if (reduce || !window.gsap || !window.ScrollTrigger) {
    root.classList.add('no-motion');
    showCompat(1);
    return;
  }

  var gsap = window.gsap;
  var ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);

  // Défilement fluide, synchronisé avec les animations.
  if (window.Lenis) {
    var lenis = new window.Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 });
    lenis.on('scroll', ST.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); lenis.scrollTo(a.getAttribute('href')); });
    });
  }

  var ease = 'power3.out';

  // 1. Entrée de l'accroche.
  var heroDevice = document.querySelector('.hero-device');
  gsap.set(heroDevice, { rotationX: 32, rotationY: 0, transformOrigin: '50% 0%' });
  var intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
  intro
    .from('.title .line > span', { yPercent: 110, duration: 1.3, stagger: 0.12 })
    .from('.lead[data-intro]', { y: 24, opacity: 0, duration: 1.1 }, '-=.9')
    .from('.ctas[data-intro]', { y: 24, opacity: 0, duration: 1.1 }, '-=.95')
    .from('.stage', { y: 160, opacity: 0, duration: 1.8 }, '-=1');

  // L'iPhone se redresse et grandit pendant qu'on descend.
  gsap.to(heroDevice, {
    rotationX: 0, scale: 1.14, ease: 'none',
    scrollTrigger: { trigger: '.stage', start: 'top 85%', end: 'bottom 40%', scrub: 1 },
  });
  gsap.to('#hero .glow', { yPercent: 40, opacity: 0.3, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });

  // Il suit légèrement la souris (ordinateur) ou l'inclinaison (téléphone).
  var tiltY = gsap.quickTo(heroDevice, 'rotationY', { duration: 0.8, ease: 'power3' });
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    tiltY(((e.clientX / window.innerWidth) - 0.5) * 22);
  });

  // Note de compatibilité : l'anneau se remplit, le chiffre monte, les critères suivent.
  gsap.fromTo('.compat-card', { rotationX: 35, y: 80, opacity: 0, transformOrigin: '50% 100%' }, {
    rotationX: 0, y: 0, opacity: 1, duration: 1.4, ease: 'expo.out',
    scrollTrigger: { trigger: '.compat-card', start: 'top 85%' },
  });
  var compatState = { p: 0 };
  gsap.to(compatState, {
    p: 1, duration: 2.2, ease: 'power3.out',
    onUpdate: function () { showCompat(compatState.p); },
    scrollTrigger: { trigger: '.compat-card', start: 'top 70%' },
  });

  // 2. Manifeste : chaque mot s'allume au fil du défilement.
  var words = document.querySelector('.words');
  splitWords(words);
  gsap.to('.words .word', {
    opacity: 1, stagger: 0.12, ease: 'none',
    scrollTrigger: { trigger: '#manifesto', start: 'top top', end: '+=140%', scrub: 0.6, pin: true },
  });

  // 3. Éventail : les trois écrans partent du centre et s'ouvrent en 3D.
  var spread = Math.min(window.innerWidth * 0.3, 300);
  var fan = gsap.timeline({
    scrollTrigger: { trigger: '#fan', start: 'top top', end: '+=130%', scrub: 1, pin: true },
  });
  gsap.set('.fan-device', { rotationX: 14, y: 60 });
  fan
    .from('#fan h2', { y: 60, opacity: 0, duration: 0.4, ease: ease }, 0)
    .to('.fan-device', { rotationX: 0, y: 0, duration: 0.5, ease: 'power2.out' }, 0)
    .to('[data-fan="left"]', { x: -spread, z: -140, rotationY: 32, rotation: -3, duration: 1, ease: 'power2.inOut' }, 0.2)
    .to('[data-fan="right"]', { x: spread, z: -140, rotationY: -32, rotation: 3, duration: 1, ease: 'power2.inOut' }, 0.2)
    .to('[data-fan="center"]', { z: 80, scale: 1.04, duration: 1, ease: 'power2.inOut' }, 0.2)
    .from('.fan-labels span', { y: 20, opacity: 0, stagger: 0.08, duration: 0.4 }, 0.9);

  // 4. Récit : l'iPhone fait un tour entre chaque étape et change d'écran quand il est de profil.
  var storyDevice = document.querySelector('.story-device');
  var shots = document.querySelectorAll('.shot');
  var texts = document.querySelectorAll('.story-text');
  var dots = document.querySelectorAll('.steps-dots i');
  var story = gsap.timeline({
    defaults: { ease: 'power2.inOut' },
    scrollTrigger: {
      trigger: '#story', start: 'top top', end: '+=260%', scrub: 1, pin: true,
      onUpdate: function (self) {
        var step = Math.min(2, Math.floor(self.progress * 2.999 + 0.25));
        dots.forEach(function (d, i) { d.classList.toggle('on', i === step); });
      },
    },
  });
  gsap.set(storyDevice, { rotationY: -18, rotationX: 6 });
  story
    .to(storyDevice, { rotationY: 18, duration: 1 }, 0)
    // étape 1 → 2
    .to(texts[0], { y: -40, opacity: 0, duration: 0.4 }, 1)
    .to(storyDevice, { rotationY: 378, duration: 1 }, 1) // un tour complet, l'écran change quand on voit le dos
    .set(shots[0], { opacity: 0 }, 1.5).set(shots[1], { opacity: 1 }, 1.5)
    .fromTo(texts[1], { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 }, 1.6)
    .to(storyDevice, { rotationY: 342, duration: 0.8 }, 2)
    // étape 2 → 3
    .to(texts[1], { y: -40, opacity: 0, duration: 0.4 }, 3)
    .to(storyDevice, { rotationY: 702, duration: 1 }, 3)
    .set(shots[1], { opacity: 0 }, 3.5).set(shots[2], { opacity: 1 }, 3.5)
    .fromTo(texts[2], { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 }, 3.6)
    .to(storyDevice, { rotationY: 720, rotationX: 0, duration: 0.8 }, 4);

  // 5. 18h : le chiffre grandit en arrivant.
  gsap.fromTo('.six-title', { scale: 0.6 }, {
    scale: 1, ease: 'none',
    scrollTrigger: { trigger: '#six', start: 'top 90%', end: 'center center', scrub: 1 },
  });

  // Apparitions simples.
  gsap.utils.toArray('.reveal').forEach(function (el) {
    gsap.fromTo(el, { y: 50, opacity: 0 }, {
      y: 0, opacity: 1, duration: 1.2, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 88%' },
    });
  });

  // 6. Cartes : elles basculent en place, puis s'inclinent sous la souris.
  document.querySelectorAll('.cards').forEach(function (group) {
    gsap.fromTo(group.querySelectorAll('[data-card]'), { rotationX: -60, y: 120, opacity: 0, transformOrigin: '50% 100%' }, {
      rotationX: 0, y: 0, opacity: 1, duration: 1.4, stagger: 0.12, ease: 'expo.out',
      scrollTrigger: { trigger: group, start: 'top 85%' },
    });
  });
  document.querySelectorAll('[data-card]').forEach(function (card) {
    var rx = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3' });
    var ry = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3' });
    card.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = card.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 16);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 16);
    });
    card.addEventListener('pointerleave', function () { rx(0); ry(0); });
  });

  // 7. Amis : chaque écran se redresse en arrivant, sa légende suit.
  document.querySelectorAll('[data-trio]').forEach(function (item) {
    gsap.fromTo(item.querySelector('.device'), { rotationX: 38, y: 110, opacity: 0, transformOrigin: '50% 100%' }, {
      rotationX: 0, y: 0, opacity: 1, duration: 1.4, ease: 'expo.out',
      scrollTrigger: { trigger: item, start: 'top 88%' },
    });
    gsap.fromTo(item.querySelector('figcaption'), { y: 30, opacity: 0 }, {
      y: 0, opacity: 1, duration: 1.1, delay: 0.15, ease: 'expo.out',
      scrollTrigger: { trigger: item, start: 'top 80%' },
    });
  });

  // Barre du haut et sources d'images chargées tard : on recalcule les positions.
  window.addEventListener('load', function () { ST.refresh(); });

  // Mesure d'audience sans cookie : un identifiant aléatoire le temps de l'onglet,
  // la page, le site d'où l'on vient, la langue, mobile ou non. Rien de personnel.
  function trackVisit() {
    if (location.hostname !== 'dontswipewishme.com') return;
    var visit;
    try {
      visit = sessionStorage.getItem('wm-visit');
      if (!visit) {
        visit = Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
        sessionStorage.setItem('wm-visit', visit);
      }
    } catch (e) { visit = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); }
    var ref = '';
    try { ref = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) { /* rien */ }
    if (ref === location.hostname) ref = '';
    var params = new URLSearchParams(location.search);
    function send(path) {
      var body = JSON.stringify({
        p_visit: visit, p_path: path, p_referrer: ref,
        p_source: params.get('utm_source') || params.get('ref') || '',
        p_lang: window.WM_LANG || '', p_mobile: /Mobi|Android|iPhone/i.test(navigator.userAgent),
      });
      fetch(SUPABASE_URL + '/rest/v1/rpc/track_site_visit', {
        method: 'POST', keepalive: true, body: body,
        headers: { 'Content-Type': 'application/json', apikey: PUBLISHABLE_KEY },
      }).catch(function () {});
    }
    send(location.pathname);
    // Clics vers l'inscription, comptés comme une page « /clic/… ».
    document.querySelectorAll('a[href="/app/"]').forEach(function (a) {
      a.addEventListener('click', function () { send('/clic/' + (a.getAttribute('data-i18n') || 'app')); });
    });
  }

  function showCompat(p) {
    var total = 88;
    var count = document.querySelector('[data-count]');
    var ring = document.querySelector('[data-ring]');
    if (count) count.textContent = Math.round(total * p);
    if (ring) ring.style.strokeDashoffset = String(553 - 553 * (total / 100) * p);
    document.querySelectorAll('.crit li').forEach(function (li) {
      var to = Number(li.querySelector('em').getAttribute('data-to'));
      li.querySelector('em').textContent = Math.round(to * p) + '%';
      li.querySelector('s').style.width = (to * p) + '%';
    });
  }

  // « À ton tour » : le vœu est gardé dans le navigateur, la version web le reprend à l'inscription.
  function setupWish() {
    var form = document.querySelector('[data-wishform]');
    var done = document.querySelector('[data-wishdone]');
    if (!form || !done) return;
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var text = form.wish.value.trim();
      if (text.length < 3) { form.wish.focus(); return; }
      try { localStorage.setItem('wishme:site-wish', text.slice(0, 600)); } catch (e) { /* navigation privée */ }
      done.querySelector('[data-wishquote]').textContent = text;
      form.hidden = true;
      form.style.display = 'none';
      done.hidden = false;
      if (window.gsap) {
        window.gsap.fromTo(done.children, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.1, ease: 'expo.out' });
        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
      }
    });
  }

  function splitWords(el) {
    var out = [];
    el.childNodes.forEach(function (node) {
      var text = node.textContent;
      var wrapOpen = node.nodeType === 1 ? '<' + node.nodeName.toLowerCase() + '>' : '';
      var wrapClose = node.nodeType === 1 ? '</' + node.nodeName.toLowerCase() + '>' : '';
      var parts = text.split(/(\s+)/).map(function (w) {
        return /^\s+$/.test(w) || !w ? w : '<span class="word">' + w + '</span>';
      });
      out.push(wrapOpen + parts.join('') + wrapClose);
    });
    el.innerHTML = out.join('');
  }

  function setupClock() {
    var clock = document.querySelector('[data-clock]');
    if (!clock) return;
    var fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    var pad = function (n) { return String(n).padStart(2, '0'); };
    function tick() {
      var p = fmt.formatToParts(new Date());
      var get = function (t) { return Number(p.find(function (x) { return x.type === t; }).value); };
      var left = 18 * 3600 - (get('hour') % 24 * 3600 + get('minute') * 60 + get('second'));
      if (left <= 0) left += 24 * 3600;
      clock.textContent = pad(Math.floor(left / 3600)) + ':' + pad(Math.floor(left / 60) % 60) + ':' + pad(left % 60);
    }
    tick();
    setInterval(tick, 1000);
  }

  function setupWaitlist() {
    document.querySelectorAll('[data-waitlist]').forEach(function (form) {
      var note = form.querySelector('[data-note]');
      var button = form.querySelector('button');
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var email = form.email.value.trim();
        if (!email) return;
        button.disabled = true;
        fetch(SUPABASE_URL + '/rest/v1/rpc/join_site_waitlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: PUBLISHABLE_KEY },
          body: JSON.stringify({ p_email: email, p_source: 'site', p_locale: window.WM_LANG || (navigator.language || '').slice(0, 10) }),
        })
          .then(function (r) { return r.ok ? r.json() : Promise.reject(r); })
          .then(function (rank) {
            form.classList.add('done');
            var r = window.WM_LANG === 'fr' ? Number(rank).toLocaleString('fr-FR') + (rank === 1 ? 'er' : 'e') : '#' + Number(rank).toLocaleString('en-US');
            note.textContent = window.WM_T('wlDone').replace('{rank}', r);
          })
          .catch(function () {
            button.disabled = false;
            note.textContent = window.WM_T('wlError');
          });
      });
    });
  }
})();

// Page d'accueil : animations liées au défilement (sans bibliothèque), décompte jusqu'à 18h
// (heure de Paris), vœu gardé pour l'inscription, liste d'attente, mesure d'audience sans cookie.
(function () {
  var SUPABASE_URL = 'https://exobdmuoykyoaiovtxqb.supabase.co';
  var PUBLISHABLE_KEY = 'sb_publishable_mWLXZ9N0UQyU9xTqxL_T-g_z4V52EHn';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  setupStatusBars();
  setupClock();
  setupWaitlist();
  setupWish();
  setupGallery();
  trackVisit();

  var fades = document.querySelectorAll('.fade');
  var compat = document.querySelector('[data-compat]');
  if (reduce || !('IntersectionObserver' in window)) {
    fades.forEach(function (el) { el.classList.add('in'); });
    showCompat(1);
    document.querySelectorAll('.words .word').forEach(function (w) { w.classList.add('lit'); });
    setupSteps(false);
    return;
  }

  // Apparitions : chaque bloc monte doucement quand il entre à l'écran.
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -12% 0px' });
  fades.forEach(function (el) { io.observe(el); });

  // Compatibilité : l'anneau se remplit et les chiffres montent une fois, à l'arrivée.
  if (compat) {
    var cio = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      cio.disconnect();
      var t0 = performance.now();
      (function frame(now) {
        var t = Math.min(1, (now - t0) / 1800);
        showCompat(1 - Math.pow(1 - t, 3));
        if (t < 1) requestAnimationFrame(frame);
      })(t0);
    }, { threshold: 0.45 });
    cio.observe(compat);
  }

  // Manifeste : on découpe le texte en mots, ils s'allument au fil du défilement.
  var words = document.querySelector('[data-words]');
  if (words) splitWords(words);
  var wordEls = document.querySelectorAll('.words .word');
  var manifesto = document.querySelector('[data-manifesto]');
  var hero = document.querySelector('[data-hero]');
  var six = document.querySelector('[data-six-title]');
  var steps = setupSteps(true);

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  function update() {
    ticking = false;
    var vh = window.innerHeight;

    // Accroche : les deux iPhone de côté s'écartent pendant qu'on descend.
    if (hero) {
      var hr = hero.getBoundingClientRect();
      var hp = clamp((vh - hr.top) / (vh + hr.height * 0.4) - 0.35);
      hero.style.setProperty('--spread', (0.62 + 0.38 * clamp(hp * 1.6)).toFixed(3));
    }

    if (manifesto && wordEls.length) {
      var mr = manifesto.getBoundingClientRect();
      var mp = clamp(-mr.top / (mr.height - vh) * 1.15);
      var lit = Math.round(mp * wordEls.length);
      for (var i = 0; i < wordEls.length; i++) wordEls[i].classList.toggle('lit', i < lit);
    }

    // 18h grandit en arrivant au centre.
    if (six) {
      var sr = six.getBoundingClientRect();
      var sp = clamp(1 - (sr.top + sr.height / 2 - vh / 2) / vh);
      six.style.setProperty('--s', (0.72 + 0.28 * sp).toFixed(3));
    }

    steps();
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();

  // « Comment ça marche » : l'étape la plus proche du centre de l'écran est active,
  // l'iPhone fixe affiche sa capture.
  function setupSteps(animated) {
    var stepEls = document.querySelectorAll('.how-step');
    var shots = document.querySelectorAll('.how-phone .shot');
    var status = document.querySelector('.how-phone .status');
    var current = -1;
    function set(i) {
      if (i === current) return;
      current = i;
      stepEls.forEach(function (s, k) { s.classList.toggle('active', k === i); });
      shots.forEach(function (s, k) { s.classList.toggle('on', k === i); });
      if (status && shots[i] && shots[i].dataset.top) status.style.backgroundColor = shots[i].dataset.top;
    }
    if (!animated) { set(0); return function () {}; }
    return function () {
      var mid = window.innerHeight / 2;
      var best = 0;
      var bestDist = Infinity;
      stepEls.forEach(function (s, k) {
        var r = s.getBoundingClientRect();
        var d = Math.abs(r.top + r.height / 2 - mid);
        if (d < bestDist) { bestDist = d; best = k; }
      });
      set(best);
    };
  }

  function splitWords(el) {
    var out = [];
    el.childNodes.forEach(function (node) {
      var open = node.nodeType === 1 ? '<' + node.nodeName.toLowerCase() + '>' : '';
      var close = node.nodeType === 1 ? '</' + node.nodeName.toLowerCase() + '>' : '';
      var parts = node.textContent.split(/(\s+)/).map(function (w) {
        return /^\s+$/.test(w) || !w ? w : '<span class="word">' + w + '</span>';
      });
      out.push(open + parts.join('') + close);
    });
    el.innerHTML = out.join('');
  }

  function showCompat(p) {
    var total = 88;
    var count = document.querySelector('[data-count]');
    var ring = document.querySelector('[data-ring]');
    if (count) count.textContent = Math.round(total * p);
    if (ring) {
      ring.style.strokeDashoffset = String(553 - 553 * (total / 100) * p);
      ring.style.opacity = p > 0 ? '1' : '0';
    }
    document.querySelectorAll('.crit li').forEach(function (li) {
      var em = li.querySelector('em');
      var to = Number(em.getAttribute('data-to'));
      em.textContent = Math.round(to * p) + '%';
      li.querySelector('s').style.width = to * p + '%';
    });
  }

  // Barre d'état des iPhone : 18:00, réseau, wifi, batterie, sur la couleur du haut de la capture.
  function setupStatusBars() {
    var html = '<span class="sb-time">18:00</span><span class="sb-icons">' +
      '<svg viewBox="0 0 18 12" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>' +
      '<svg viewBox="0 0 16 12" aria-hidden="true"><path d="M8 11.5 5.6 9.1a3.4 3.4 0 0 1 4.8 0L8 11.5Zm-4.2-4.2-1.5-1.5a8 8 0 0 1 11.4 0l-1.5 1.5a5.9 5.9 0 0 0-8.4 0ZM1.6 5.1.2 3.7a11 11 0 0 1 15.6 0l-1.4 1.4a9 9 0 0 0-12.8 0Z"/></svg>' +
      '<svg viewBox="0 0 27 12" aria-hidden="true"><rect x="0.5" y="0.5" width="22" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="19" height="8" rx="2"/><rect x="24" y="4" width="2" height="4" rx="1" opacity=".4"/></svg></span>';
    document.querySelectorAll('.phone').forEach(function (phone) {
      var status = phone.querySelector('.status');
      if (!status) return;
      status.innerHTML = html;
      phone.querySelectorAll('.screen img').forEach(function (img, k) {
        function sample() {
          var top = topColor(img);
          if (!top) return;
          img.dataset.top = top;
          if (k === 0) status.style.backgroundColor = top;
        }
        if (img.complete && img.naturalWidth) sample();
        else img.addEventListener('load', sample);
      });
    });
  }

  function topColor(img) {
    try {
      var c = document.createElement('canvas');
      c.width = 24;
      c.height = 2;
      var x = c.getContext('2d');
      x.drawImage(img, 0, 0, img.naturalWidth, 6, 0, 0, 24, 2);
      var d = x.getImageData(0, 0, 24, 2).data;
      var r = 0, g = 0, b = 0, n = d.length / 4;
      for (var i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
      return 'rgb(' + Math.round(r / n) + ',' + Math.round(g / n) + ',' + Math.round(b / n) + ')';
    } catch (e) { return null; }
  }

  // Tuiles « Avec tes amis » : points et flèches quand elles défilent à l'horizontale.
  function setupGallery() {
    var track = document.querySelector('[data-slides]');
    if (!track) return;
    var dots = document.querySelectorAll('[data-dots] button');
    var prev = document.querySelector('[data-prev]');
    var next = document.querySelector('[data-next]');
    var tiles = track.children;
    function index() {
      var w = tiles[0].getBoundingClientRect().width + 20;
      return Math.max(0, Math.min(tiles.length - 1, Math.round(track.scrollLeft / w)));
    }
    function go(i) {
      var t = tiles[Math.max(0, Math.min(tiles.length - 1, i))];
      track.scrollTo({ left: t.offsetLeft - track.firstElementChild.offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
    }
    function sync() {
      var i = index();
      var end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      if (end) i = tiles.length - 1;
      dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
      if (prev) prev.disabled = track.scrollLeft <= 4;
      if (next) next.disabled = end;
    }
    dots.forEach(function (d, k) { d.addEventListener('click', function () { go(k); }); });
    if (prev) prev.addEventListener('click', function () { go(index() - 1); });
    if (next) next.addEventListener('click', function () { go(index() + 1); });
    track.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  }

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
    // Clics vers l'inscription et la bêta, comptés comme une page « /clic/… ».
    document.querySelectorAll('a[href="/app/"]').forEach(function (a) {
      a.addEventListener('click', function () { send('/clic/' + (a.getAttribute('data-i18n') || 'app')); });
    });
    document.querySelectorAll('a[data-track]').forEach(function (a) {
      a.addEventListener('click', function () { send('/clic/' + a.getAttribute('data-track')); });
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
      var fr = window.WM_LANG === 'fr';
      done.querySelector('[data-wishquote]').textContent = (fr ? '« ' : '“') + text + (fr ? ' »' : '”');
      form.hidden = true;
      form.style.display = 'none';
      done.hidden = false;
      done.classList.add('fade');
      requestAnimationFrame(function () { requestAnimationFrame(function () { done.classList.add('in'); }); });
    });
  }

  function setupClock() {
    var clock = document.querySelector('[data-clock]');
    if (!clock) return;
    var fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    var pad = function (n) { return String(n).padStart(2, '0'); };
    function tick() {
      var p = fmt.formatToParts(new Date());
      var get = function (t) { return Number(p.find(function (x) { return x.type === t; }).value); };
      var left = 18 * 3600 - ((get('hour') % 24) * 3600 + get('minute') * 60 + get('second'));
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

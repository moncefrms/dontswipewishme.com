// Page d'accueil : animations liées au défilement (sans bibliothèque), décompte jusqu'à 18h
// (heure de Paris), vœu gardé pour l'inscription, liste d'attente, mesure d'audience sans cookie.
(function () {
  var SUPABASE_URL = 'https://exobdmuoykyoaiovtxqb.supabase.co';
  var PUBLISHABLE_KEY = 'sb_publishable_mWLXZ9N0UQyU9xTqxL_T-g_z4V52EHn';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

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
    setupReel(false);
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
  var six = document.querySelector('[data-six-title]');
  var reel = setupReel(true);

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

    reel();
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();

  // « Comment ça marche » : un iPhone à la fois. En descendant, il part sur le côté et le suivant
  // arrive ; chacun reste un moment immobile au centre avant de laisser la place.
  function setupReel(animated) {
    var section = document.querySelector('[data-reel]');
    if (!section) return function () {};
    var sticky = section.querySelector('.reel-sticky');
    var track = section.querySelector('[data-reel-track]');
    var dots = section.querySelectorAll('.reel-dots i');
    var n = track.children.length;
    if (!animated || n < 2) {
      section.classList.add('static');
      return function () {};
    }
    var shown = -1;
    var stickTop = parseFloat(getComputedStyle(sticky).top) || 0;
    window.addEventListener('resize', function () { stickTop = parseFloat(getComputedStyle(sticky).top) || 0; });
    return function () {
      var r = section.getBoundingClientRect();
      var total = r.height - sticky.offsetHeight;
      // 0 quand la zone fixe se cale sous la barre du haut, 1 quand elle repart.
      var p = clamp((stickTop - r.top) / total);
      var seg = p * (n - 1);
      var i = Math.min(n - 2, Math.floor(seg));
      var t = clamp((seg - i - 0.2) / 0.6);
      var s = i + t * t * (3 - 2 * t);
      track.style.transform = 'translate3d(' + (-s * sticky.clientWidth).toFixed(1) + 'px,0,0)';
      var k = Math.round(s);
      if (k !== shown) {
        shown = k;
        dots.forEach(function (d, j) { d.classList.toggle('on', j === k); });
      }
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

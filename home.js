// Animations au défilement, décompte jusqu'à 18h (heure de Paris) et inscription à la liste d'attente.
(function () {
  var SUPABASE_URL = 'https://exobdmuoykyoaiovtxqb.supabase.co';
  var PUBLISHABLE_KEY = 'sb_publishable_mWLXZ9N0UQyU9xTqxL_T-g_z4V52EHn';

  // Apparition des blocs quand ils entrent à l'écran.
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  // Chapitres : celui au centre de l'écran s'allume et l'écran du téléphone suit.
  var chapters = document.querySelectorAll('.chapter');
  var shots = document.querySelectorAll('.shot');
  function setStep(chapter) {
    chapters.forEach(function (c) { c.classList.toggle('is-on', c === chapter); });
    var step = chapter.getAttribute('data-step');
    shots.forEach(function (s) { s.classList.toggle('is-on', s.getAttribute('data-shot') === step); });
  }
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) setStep(e.target); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    chapters.forEach(function (c) { co.observe(c); });
  }

  // Barre du haut et léger redressement du téléphone de l'accroche.
  var bar = document.querySelector('.bar');
  var heroPhone = document.querySelector('.hero-phone');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    bar.classList.toggle('scrolled', y > 8);
    if (heroPhone && y < window.innerHeight * 1.5) {
      var t = Math.min(y / 500, 1);
      heroPhone.style.transform = 'perspective(1200px) rotateX(' + (8 - 8 * t).toFixed(2) + 'deg) translateY(' + (-30 * t).toFixed(1) + 'px)';
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  // Décompte jusqu'au prochain 18h à Paris.
  var clock = document.querySelector('[data-clock]');
  function parisNow() {
    var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(new Date());
    var get = function (t) { return Number(parts.find(function (p) { return p.type === t; }).value); };
    return get('hour') % 24 * 3600 + get('minute') * 60 + get('second');
  }
  function tick() {
    var left = 18 * 3600 - parisNow();
    if (left <= 0) left += 24 * 3600;
    var pad = function (n) { return String(n).padStart(2, '0'); };
    clock.textContent = pad(Math.floor(left / 3600)) + ':' + pad(Math.floor(left / 60) % 60) + ':' + pad(left % 60);
  }
  if (clock) { tick(); setInterval(tick, 1000); }

  // Liste d'attente.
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
        body: JSON.stringify({ p_email: email, p_source: 'site', p_locale: (navigator.language || '').slice(0, 10) }),
      })
        .then(function (r) { return r.ok ? r.json() : Promise.reject(r); })
        .then(function (rank) {
          form.classList.add('done');
          note.textContent = 'C’est noté. Tu es ' + Number(rank).toLocaleString('fr-FR') + (rank === 1 ? 'er' : 'e') + ' sur la liste.';
        })
        .catch(function () {
          button.disabled = false;
          note.textContent = 'Cet email ne semble pas valide. Réessaie.';
        });
    });
  });
})();

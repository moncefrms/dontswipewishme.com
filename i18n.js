// Langue du site : anglais par défaut, français si le navigateur est en français.
// Chargé sans « defer » en bas de page : les textes changent avant le premier affichage.
(function () {
  var langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'];
  var lang = String(langs[0] || 'en').toLowerCase().indexOf('fr') === 0 ? 'fr' : 'en';

  var FR = {
    try: 'Essayer',
    title1: 'Ne swipe plus.',
    title2: 'Fais un vœu.',
    lead: 'Pour les étudiants, toutes écoles confondues. Inscris-toi avec ton mail étudiant, fais un vœu, et à 18h rencontre une personne. 7 jours pour vous voir en vrai.',
    create: 'Créer mon compte',
    soon: 'Bientôt sur',
    beta: 'Installer la bêta sur',
    wishTitle: 'À ton tour.<br>Fais un vœu.',
    wishPh: 'Quelqu’un de drôle, qui aime marcher dans Paris le soir…',
    wishBtn: 'Faire mon vœu',
    wishNote: 'Il apparaît dans le Feed, sans ton nom.',
    doneTitle: 'Ton vœu est prêt.',
    doneText: 'Finalise ton inscription pour découvrir ce soir à 18h la personne qui y correspond.',
    finish: 'Finaliser mon inscription',
    compatTitle: 'Ta compatibilité,<br>en un chiffre.',
    compatLead: 'Chaque personne arrive avec une note de compatibilité, calculée à partir de ton profil, de tes réponses et des siennes. Tu sais tout de suite à quel point vous vous correspondez.',
    compatible: 'compatibles',
    c1: 'Valeurs', c2: 'Personnalité', c3: 'Ce que vous cherchez', c4: 'Mode de vie', c5: 'Projets',
    manifesto: 'Des heures à swiper. Des dizaines de matchs. Personne en vrai. <em>On a tout enlevé, sauf la rencontre.</em>',
    fanTitle: 'Toute l’app,<br>en trois onglets.',
    tabWish: 'Mon vœu', tabProfile: 'Profil',
    s1t: 'Un vœu.', s1p: 'Écris la personne que tu veux rencontrer. Il apparaît dans le Feed, sans ton nom. Quelqu’un dit « c’est moi » et c’est réciproque ? Ça compte à 18h.',
    s2t: 'Des questions.', s2p: 'Une question ouverte, ta réponse en 100 caractères. Puis tu lis ce que les autres étudiants ont répondu, sans leur nom. Douze questions, puis une heure de pause.',
    s3t: 'Tes cœurs.', s3p: 'Quand quelqu’un aime ta réponse, tu le vois dans ton profil : son genre, sa promo, son école, jamais son nom. Des cœurs réciproques comptent pour ton match du soir.',
    every: 'Chaque soir',
    six: '18h.',
    sixLead: 'Notre IA cherche la personne qui correspond à ton vœu, et te la présente. Une seule. Pas un catalogue.',
    until: 'avant le prochain 18h',
    rules: 'Les règles sont simples.',
    r1b: '1 personne', r1p: 'chaque soir à 18h.',
    r2p: 'pour envoyer le premier message.',
    r3b: '7 jours', r3p: 'pour vous voir en vrai. Sinon, le match disparaît.',
    tonight: 'Ce soir, 18h.',
    tonightLead: 'Fais ton vœu avant 17h30 pour être présenté ce soir.',
    email: 'Ton email',
    notify: 'Me prévenir',
    notifyNote: 'Pour être prévenu de la sortie sur l’App Store.',
    terms: 'Conditions d’utilisation',
    privacy: 'Confidentialité',
    // Messages affichés par home.js
    wlDone: 'C’est noté. Tu es {rank} sur la liste.',
    wlError: 'Cet email ne semble pas valide. Réessaie.',
    pageTitle: 'WISH ME · Ne swipe plus. Fais un vœu.',
    pageDesc: 'Décris la personne que tu veux rencontrer. À 18h, notre IA te présente quelqu’un. 7 jours pour vous voir en vrai.',
  };
  var EN = {
    wlDone: 'You’re in. You’re number {rank} on the list.',
    wlError: 'That email doesn’t look right. Try again.',
  };

  // Barre d'état des iPhone dessinés : 18:00, l'îlot, réseau, wifi, batterie.
  var SB = '<span class="sb-time">18:00</span><i class="island"></i><span class="sb-icons">' +
    '<svg viewBox="0 0 18 12" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>' +
    '<svg viewBox="0 0 16 12" aria-hidden="true"><path d="M8 11.5 5.6 9.1a3.4 3.4 0 0 1 4.8 0L8 11.5Zm-4.2-4.2-1.5-1.5a8 8 0 0 1 11.4 0l-1.5 1.5a5.9 5.9 0 0 0-8.4 0ZM.4 3.9-.9 2.6a12.3 12.3 0 0 1 17.8 0l-1.3 1.3a10.4 10.4 0 0 0-15.2 0Z"/></svg>' +
    '<svg viewBox="0 0 27 12" aria-hidden="true"><rect x="0.5" y="0.5" width="22" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".45"/><rect x="2" y="2" width="19" height="8" rx="2"/><rect x="24" y="4" width="2" height="4" rx="1" opacity=".45"/></svg></span>';
  document.querySelectorAll('.sb').forEach(function (el) { el.innerHTML = SB; });

  window.WM_LANG = lang;
  window.WM_T = function (key) { return (lang === 'fr' ? FR[key] : EN[key]) || ''; };
  if (lang !== 'fr') return;

  document.documentElement.lang = 'fr';
  document.title = FR.pageTitle;
  var desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', FR.pageDesc);
  document.querySelectorAll('[data-i18n]').forEach(function (el) {
    var v = FR[el.getAttribute('data-i18n')];
    if (v) el.innerHTML = v;
  });
  document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
    var v = FR[el.getAttribute('data-i18n-html')];
    if (v) el.innerHTML = v;
  });
  document.querySelectorAll('[data-i18n-ph]').forEach(function (el) {
    var v = FR[el.getAttribute('data-i18n-ph')];
    if (v) el.setAttribute('placeholder', v);
  });
  document.querySelectorAll('img[data-shot-src]').forEach(function (img) {
    img.src = '/img/' + img.getAttribute('data-shot-src') + '-fr.jpg';
  });
})();

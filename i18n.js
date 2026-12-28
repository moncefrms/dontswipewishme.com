// Langue du site : anglais par défaut, français si le navigateur est en français.
// Chargé sans « defer » en bas de page : les textes changent avant le premier affichage.
(function () {
  var langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'];
  var lang = String(langs[0] || 'en').toLowerCase().indexOf('fr') === 0 ? 'fr' : 'en';

  var FR = {
    try: 'Essayer',
    title1: 'Ne swipe plus.',
    title2: 'Fais un vœu.',
    lead: 'Pour les étudiants, toutes écoles confondues. Fais un vœu, exauce ceux qui sont autour de toi sur la carte, et à 18h rencontre une personne. 7 jours pour vous voir en vrai.',
    create: 'Créer mon compte',
    soon: 'Bientôt sur',
    beta: 'Installer la bêta sur',
    wishTitle: 'À ton tour.<br>Fais un vœu.',
    wishPh: 'Quelqu’un de drôle, qui aime marcher dans Paris le soir…',
    wishBtn: 'Faire mon vœu',
    wishNote: 'Il apparaît sur la carte, dans ta bulle.',
    doneTitle: 'Ton vœu est prêt.',
    doneText: 'Finalise ton inscription pour découvrir ce soir à 18h la personne qui y correspond.',
    finish: 'Finaliser mon inscription',
    compatTitle: 'Ta compatibilité,<br>en un chiffre.',
    compatLead: 'Chaque bulle de la carte arrive avec une note de compatibilité, calculée à partir de tes réponses et des siennes. Tu sais tout de suite à quel point vous vous correspondez.',
    compatible: 'compatibles',
    c1: 'Valeurs', c2: 'Personnalité', c3: 'Ce que vous cherchez', c4: 'Mode de vie', c5: 'Projets',
    compatNote: 'Le détail critère par critère est inclus dans WISH ME+.',
    manifesto: 'Des heures à swiper. Des dizaines de matchs. Personne en vrai. <em>On a tout enlevé, sauf la rencontre.</em>',
    fanTitle: 'Toute l’app,<br>en trois onglets.',
    tabMap: 'Carte', tabWish: 'Mon vœu', tabProfile: 'Profil',
    s1t: 'Ton vœu, sur la carte.', s1p: 'Écris la personne que tu veux rencontrer. Ton vœu apparaît sur la carte, dans ta bulle : bleue pour les hommes, rose pour les femmes. Ta position reste approximative.',
    s2t: 'Exauce un vœu.', s2p: 'Touche une bulle : son vœu et votre compatibilité. Exauce jusqu’à 5 vœux par jour, ou recommande-la à un pote. Si la personne exauce le tien aussi, c’est un match.',
    s3t: 'Ton vœu est en route.', s3p: 'À 18h, on te présente la personne qui y correspond. En attendant, les cartes Ton type affinent ta compatibilité. Tes réponses restent secrètes.',
    every: 'Chaque soir',
    six: '18h.',
    sixLead: 'Notre IA cherche la personne qui correspond à ton vœu, et te la présente. Une seule. Pas un catalogue.',
    until: 'avant le prochain 18h',
    rules: 'Les règles sont simples.',
    r0b: '5 vœux', r0p: 'à exaucer chaque jour sur la carte.',
    r1b: '1 personne', r1p: 'chaque soir à 18h.',
    r3b: '7 jours', r3p: 'pour vous voir en vrai. Sinon, le match disparaît.',
    frTitle: 'Avec tes<br>amis.',
    frLead: 'Ajoute-les par leur @. Ils te recommandent quelqu’un, font un vœu avec toi, et te disent avec qui ils te voient.',
    f1t: 'Tes amis s’en mêlent.', f1p: 'Ajoute-les par leur @ et vois votre compatibilité. Quand un ami te recommande quelqu’un, ça compte pour ton match de 18h.',
    f2t: 'Un vœu à plusieurs.', f2p: 'Fais un vœu avec 1 à 3 amis. À 18h, on vous présente un groupe de la même taille.',
    f3t: 'Avec qui tu me vois ?', f3p: 'Partage ton lien en story. Tes amis répondent anonymement, sans l’app, et leurs réponses comptent pour ton match.',
    plusLead: 'Offert à tout le monde pendant le lancement. Ensuite 2,99 € par semaine avec 3 jours offerts, ou 29,99 € par an.',
    p1b: 'Qui', p1p: 'veut exaucer ton vœu. Accepte, et c’est un match.',
    p2b: 'Vues', p2p: 'qui a vu ta bulle aujourd’hui.',
    p3b: 'Presque', p3p: 'qui a failli être ton match parfait, et exauce son vœu.',
    p4p: 'vœux, modifiables quand tu veux.',
    p5b: 'En avant', p5p: 'ta bulle sur la carte, et tes demandes en premier.',
    p6b: 'Top', p6p: 'les profils les plus demandés, et une seconde chance chaque semaine.',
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
    pageDesc: 'L’app de rencontre des étudiants. Fais un vœu, exauce ceux qui sont autour de toi sur la carte, et à 18h rencontre une personne. Avec tes amis aussi.',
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

// Langue du site : anglais par défaut, français si le navigateur est en français.
// Chargé sans « defer » en bas de page : les textes changent avant le premier affichage.
(function () {
  var langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'];
  var lang = String(langs[0] || 'en').toLowerCase().indexOf('fr') === 0 ? 'fr' : 'en';

  var FR = {
    navHow: 'Comment ça marche',
    navFriends: 'Amis',
    try: 'Essayer',
    heroEyebrow: 'Pour les étudiants, toutes écoles confondues',
    title1: 'Ne swipe plus.',
    title2: 'Fais un vœu.',
    create: 'Créer mon compte',
    beta: 'Installer la bêta sur iPhone',
    manifesto: 'Des heures à swiper. Des dizaines de matchs. Personne en vrai. <em>On a tout enlevé, sauf la rencontre.</em>',
    s1t: 'Fais un vœu.', s1p: 'Écris la personne que tu veux rencontrer.',
    s6t: 'L’IA trouve ton match idéal.', s6p: 'Elle croise vos vœux et vos compatibilités. Chaque soir à 18h, elle te présente la bonne personne.',
    s2t: 'La carte des vœux.', s2p: 'Chaque bulle est un étudiant, avec son vœu. Ta position reste approximative.',
    s3t: 'Exauce un vœu.', s3p: 'Touche une bulle : son vœu et votre compatibilité.',
    compatEyebrow: 'Compatibilité',
    compatTitle: 'Ta compatibilité,<br>en un chiffre.',
    compatible: 'compatibles',
    c1: 'Valeurs', c2: 'Personnalité', c3: 'Ce que vous cherchez', c4: 'Mode de vie', c5: 'Projets',
    every: 'Chaque soir',
    six: '18h.',
    sixLead: 'Notre IA cherche la personne qui correspond à ton vœu, et te la présente. Une seule.',
    until: 'avant le prochain 18h (heure de Paris)',
    frEyebrow: 'Amis',
    frTitle: 'Encore mieux<br>avec tes amis.',
    frLead: 'Ajoute-les par leur @. Ils te recommandent quelqu’un, font un vœu avec toi, et te disent avec qui ils te voient.',
    f1t: 'Tes amis s’en mêlent.', f1p: 'Vois votre compatibilité avec chacun.',
    f2t: 'Un vœu à plusieurs.', f2p: 'Fais un vœu avec 1 à 3 amis. À 18h, on vous présente un groupe de la même taille.',
    f3t: 'Avec qui tu me vois ?', f3p: 'Partage ton lien en story. Tes amis répondent anonymement.',
    wishTitle: 'À ton tour.<br>Fais un vœu.',
    wishPh: 'Quelqu’un de drôle, qui aime marcher dans Paris le soir…',
    wishBtn: 'Faire mon vœu',
    doneTitle: 'Ton vœu est prêt.',
    doneText: 'Finalise ton inscription pour découvrir ce soir à 18h la personne qui y correspond.',
    finish: 'Finaliser mon inscription',
    plusTitle: 'Vois qui veut<br>te rencontrer.',
    p0: 'Les profils compatibles à plus de 80 %.',
    p1: 'Qui veut exaucer ton vœu. Accepte, et c’est un match.',
    p2: 'Qui a vu ta bulle aujourd’hui.',
    p3: 'Qui a failli être ton match parfait.',
    p4: 'Chaque compatibilité, critère par critère.',
    p5: 'Jusqu’à 3 vœux, modifiables quand tu veux.',
    p6: 'Ta bulle mise en avant, tes demandes en premier.',
    p7: 'Les profils les plus demandés.',
    p8: 'Une seconde chance gratuite chaque semaine.',
    plusLead: '2,99 € par semaine avec 3 jours offerts, ou 29,99 € par an. Sans engagement.',
    tonight: 'Ce soir, 18h.',
    tonightLead: 'Fais ton vœu pour être présenté ce soir.',
    email: 'Ton email',
    notify: 'Me prévenir',
    notifyNote: 'Pour être prévenu de la sortie sur l’App Store.',
    footNote: 'WISH ME est réservé aux étudiants de 18 ans et plus. Ta position reste toujours approximative.',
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

  // Les animations d'apparition ne cachent les blocs que si le script tourne.
  document.documentElement.classList.add('js');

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

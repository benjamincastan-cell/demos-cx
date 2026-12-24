/*
 * widget.js : charge le widget Genesys Web Messenger choisi pour la démo.
 * Ordre de choix : 1) l'adresse (?widget=id)  2) "widgetParDefaut" de config.json.
 * Chaque site l'inclut dans son <head> :  <script src="../widget.js"></script>
 */
(function () {
  // File d'attente Genesys créée tout de suite : les boutons du site peuvent
  // appeler Genesys('command', ...) avant la fin du chargement du widget.
  window._genesysJs = 'Genesys';
  window.Genesys = window.Genesys || function () {
    (window.Genesys.q = window.Genesys.q || []).push(arguments);
  };
  window.Genesys.t = 1 * new Date();

  var script = document.currentScript;
  var base = new URL('.', script ? script.src : location.href); // dossier de widget.js
  var params = new URLSearchParams(location.search);
  var demande = params.get('widget');

  fetch(new URL('config.json', base), { cache: 'no-store' })
    .then(function (r) { return r.json(); })
    .then(function (cfg) {
      var id = demande || cfg.widgetParDefaut;
      var w = (cfg.widgets || []).filter(function (x) { return x.id === id; })[0];
      if (!w) { console.warn('[widget.js] Widget introuvable dans config.json :', id); return; }

      window.Genesys.c = { environment: w.environment, deploymentId: w.deploymentId };
      var s = document.createElement('script');
      s.async = true; s.charset = 'utf-8'; s.src = w.bootstrapUrl;
      document.head.appendChild(s);

      if (w.envoyerLangueNavigateur) {
        // Langue du navigateur transmise au flow (participant data "browserLanguage")
        window.Genesys('command', 'Database.set', {
          messaging: { customAttributes: { browserLanguage: (navigator.language || 'fr-FR') } }
        });
      }
      console.info('[widget.js] Widget chargé :', w.nom);
    })
    .catch(function (e) { console.warn('[widget.js] config.json illisible', e); });
})();

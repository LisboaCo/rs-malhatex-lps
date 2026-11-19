/* Tracking padrão das LPs — obrigatório em toda página. Nunca remover.
   Eventos no dataLayer (GTM): page_view, click_cta, form_submit.
   Guarda UTMs, gclid e fbclid na sessão para irem junto com o lead. */
(function () {
  var w = window;
  w.dataLayer = w.dataLayer || [];
  var CHAVES = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid'];
  var params = new URLSearchParams(location.search);
  var origem = {};

  CHAVES.forEach(function (k) {
    var v = params.get(k);
    try {
      if (v) sessionStorage.setItem('lp_' + k, v);
      else v = sessionStorage.getItem('lp_' + k);
    } catch (e) { /* navegação privada: segue só com a URL */ }
    if (v) origem[k] = v;
  });

  var lpId = document.documentElement.getAttribute('data-lp') ||
    location.pathname.replace(/^\/|\/$/g, '') || 'home';

  w.LP = {
    id: lpId,
    origem: origem,
    track: function (evento, dados) {
      var item = { event: evento, lp_id: lpId };
      if (dados) for (var k in dados) item[k] = dados[k];
      w.dataLayer.push(item);
    }
  };

  w.LP.track('page_view', origem);

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-cta]') : null;
    if (el) w.LP.track('click_cta', { cta: el.getAttribute('data-cta') || el.textContent.trim().slice(0, 60) });
  });
})();

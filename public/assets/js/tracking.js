/* Tracking padrão das LPs RS Malhatex — Click-to-WhatsApp.
   Eventos no dataLayer (GTM / Meta Pixel / Google Ads):
   - page_view
   - click_cta
   - click_whatsapp (evento prioritário de conversão)
   Guarda UTMs, gclid e fbclid na sessão. */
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
    } catch (e) { /* navegação privada */ }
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
    var ctaEl = e.target.closest ? e.target.closest('[data-cta]') : null;
    var waEl = e.target.closest ? e.target.closest('a[href*="wa.me"]') : null;

    if (ctaEl) {
      var ctaName = ctaEl.getAttribute('data-cta') || ctaEl.textContent.trim().slice(0, 60);
      w.LP.track('click_cta', { cta: ctaName });
    }

    if (waEl) {
      w.LP.track('click_whatsapp', {
        cta: waEl.getAttribute('data-cta') || 'whatsapp',
        href: waEl.href
      });
    }
  });
})();

/* Envio padrão do formulário de lead. Uso: <form data-lead-form="<lp_id>" data-success="/obrigado/<slug>/" novalidate>
   Precisa de: campos name="nome", "email" e/ou "telefone", checkbox name="consentimento" value="sim",
   campo isca name="website" (escondido) e um elemento [data-form-msg] com aria-live. */
(function () {
  function novoId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
  }

  document.querySelectorAll('form[data-lead-form]').forEach(function (form) {
    var msg = form.querySelector('[data-form-msg]');
    var botao = form.querySelector('[type="submit"]');

    function avisar(texto, erro) {
      if (!msg) return;
      msg.textContent = texto;
      msg.classList.toggle('is-error', !!erro);
    }

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;

      var dados = Object.fromEntries(new FormData(form).entries());
      if (dados.website) return; // robô

      // O mesmo id em todas as tentativas desta submissão: reenviar nunca duplica.
      if (!form.dataset.eventId) form.dataset.eventId = novoId();
      dados.event_id = form.dataset.eventId;
      dados.lp_id = form.getAttribute('data-lead-form');
      dados.pagina = location.origin + location.pathname;
      dados.enviado_em = new Date().toISOString();
      var origem = (window.LP && window.LP.origem) || {};
      for (var k in origem) dados[k] = origem[k];

      if (botao) botao.disabled = true;
      avisar('Enviando solicitação...', false);

      try {
        var r = await fetch('/api/lead', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(dados)
        });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        if (window.LP) window.LP.track('form_submit', { lead_event_id: dados.event_id });
        delete form.dataset.eventId;
        var destino = form.getAttribute('data-success');
        if (destino) { location.href = destino; return; }
        form.reset();
        avisar('Recebemos sua solicitação! Nossa equipe entrará em contato em instantes.', false);
      } catch (err) {
        // Os dados continuam no formulário para a pessoa tentar de novo.
        avisar('Não conseguimos enviar agora. Seus dados continuam no formulário: tente de novo em instantes.', true);
      } finally {
        if (botao) botao.disabled = false;
      }
    });
  });
})();

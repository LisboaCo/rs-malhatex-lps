// Envia um lead ao webhook central (n8n) e marca como enviado no D1 quando o webhook responde 2xx.
export async function enviarLead(env, lead) {
  if (!env.N8N_WEBHOOK_URL) return false;
  const url = env.N8N_WEBHOOK_URL + (env.N8N_WEBHOOK_URL.includes('?') ? '&' : '?') +
    'lp_id=' + encodeURIComponent(lead.lp_id || '');
  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(lead),
    });
    await env.DB.prepare('UPDATE leads SET tentativas = tentativas + 1 WHERE event_id = ?1')
      .bind(lead.event_id).run();
    if (!r.ok) return false;
    await env.DB.prepare("UPDATE leads SET status = 'enviado', enviado_em = ?1 WHERE event_id = ?2")
      .bind(new Date().toISOString(), lead.event_id).run();
    return true;
  } catch (e) {
    return false; // fica pendente; o /api/lead/reenviar tenta de novo
  }
}

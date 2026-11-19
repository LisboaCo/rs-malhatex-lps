// POST /api/lead — recebe o lead do formulário, grava no D1 e repassa ao webhook central.
import { enviarLead } from '../../../lib/envio.js';

const MAX_BYTES = 20000;

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

export async function onRequestPost({ request, env, waitUntil }) {
  const texto = await request.text();
  if (texto.length > MAX_BYTES) return json({ ok: false, erro: 'payload muito grande' }, 413);

  let lead;
  try {
    lead = JSON.parse(texto);
  } catch (e) {
    return json({ ok: false, erro: 'json inválido' }, 400);
  }

  // Campo isca: robô preencheu, responde ok e descarta.
  if (lead.website) return json({ ok: true });

  if (!lead.nome || !(lead.email || lead.telefone)) {
    return json({ ok: false, erro: 'informe nome e e-mail ou telefone' }, 422);
  }
  if (lead.consentimento !== 'sim') {
    return json({ ok: false, erro: 'consentimento obrigatório' }, 422);
  }

  lead.event_id = lead.event_id || crypto.randomUUID();
  lead.lp_id = lead.lp_id || 'rs-malhatex-atacado';
  lead.recebido_em = new Date().toISOString();

  // Grava antes de qualquer envio. O mesmo event_id não duplica.
  if (env.DB) {
    try {
      await env.DB.prepare(
        'INSERT OR IGNORE INTO leads (event_id, lp_id, payload, status, criado_em) VALUES (?1, ?2, ?3, ?4, ?5)'
      ).bind(lead.event_id, lead.lp_id, JSON.stringify(lead), 'pendente', lead.recebido_em).run();
    } catch (dbErr) {
      console.error('Erro ao gravar no D1:', dbErr);
    }
  }

  // Responde ao navegador já; o envio ao webhook segue em segundo plano.
  if (waitUntil) {
    waitUntil(enviarLead(env, lead));
  } else {
    await enviarLead(env, lead);
  }
  
  return json({ ok: true, event_id: lead.event_id });
}

export function onRequest() {
  return json({ ok: false, erro: 'use POST' }, 405);
}

// POST /api/lead/reenviar — chamado pelo n8n (agendado) com Authorization: Bearer <REENVIO_TOKEN>.
// Reenvia os leads pendentes há mais de 5 min e apaga os enviados há mais de 90 dias. Não devolve dados pessoais.
import { enviarLead } from '../../../lib/envio.js';

export async function onRequestPost({ request, env }) {
  const auth = request.headers.get('Authorization') || '';
  if (!env.REENVIO_TOKEN || auth !== 'Bearer ' + env.REENVIO_TOKEN) {
    return new Response('forbidden', { status: 403 });
  }

  if (!env.DB) {
    return new Response(JSON.stringify({ erro: 'DB não configurado' }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }

  const corte = new Date(Date.now() - 5 * 60 * 1000).toISOString();
  const { results } = await env.DB.prepare(
    "SELECT event_id, payload, criado_em FROM leads WHERE status = 'pendente' AND criado_em < ?1 ORDER BY criado_em LIMIT 50"
  ).bind(corte).all();

  let enviados = 0;
  let maisAntigo = null; // criado_em do pendente mais antigo que continuou falhando
  for (const row of results) {
    if (await enviarLead(env, JSON.parse(row.payload))) enviados++;
    else if (!maisAntigo) maisAntigo = row.criado_em;
  }

  const limite = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString();
  await env.DB.prepare("DELETE FROM leads WHERE status = 'enviado' AND criado_em < ?1").bind(limite).run();

  const pendentes = results.length - enviados;
  return new Response(JSON.stringify({ verificados: results.length, enviados, pendentes, mais_antigo: maisAntigo }), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

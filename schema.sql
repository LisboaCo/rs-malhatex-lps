-- Backup dos leads das LPs RS Malhatex. Um registro por envio (event_id). Sem rota pública que liste os dados.
CREATE TABLE IF NOT EXISTS leads (
  event_id   TEXT PRIMARY KEY,
  lp_id      TEXT NOT NULL,
  payload    TEXT NOT NULL,              -- JSON do lead como chegou
  status     TEXT NOT NULL DEFAULT 'pendente',  -- pendente | enviado
  tentativas INTEGER NOT NULL DEFAULT 0,
  criado_em  TEXT NOT NULL,              -- ISO 8601 (UTC)
  enviado_em TEXT
);

CREATE INDEX IF NOT EXISTS idx_leads_status ON leads (status, criado_em);

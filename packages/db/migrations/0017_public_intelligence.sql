-- Public rows are explicit publications. Private notes, labels, and journals are never joined into them.
CREATE TABLE intelligence_portfolios (
  chain_id text NOT NULL CHECK (chain_id IN ('1','56')),
  wallet text NOT NULL CHECK (wallet ~ '^0x[0-9a-f]{40}$'),
  block_number bigint NOT NULL CHECK (block_number >= 0),
  block_hash text NOT NULL CHECK (block_hash ~ '^0x[0-9a-f]{64}$'),
  captured_at timestamptz NOT NULL,
  snapshot jsonb NOT NULL CHECK (jsonb_typeof(snapshot) = 'object'),
  published_at timestamptz,
  PRIMARY KEY(chain_id,wallet,block_hash)
);
CREATE INDEX intelligence_portfolio_latest ON intelligence_portfolios(wallet,chain_id,captured_at DESC);
CREATE INDEX intelligence_portfolio_public ON intelligence_portfolios(wallet,chain_id,captured_at DESC) WHERE published_at IS NOT NULL;

CREATE TABLE intelligence_cases (
  id text PRIMARY KEY CHECK (id ~ '^0x[0-9a-f]{64}$'),
  token_id text NOT NULL REFERENCES alpha_tokens(id),
  wallet text NOT NULL CHECK (wallet ~ '^0x[0-9a-f]{40}$'),
  document jsonb NOT NULL CHECK (jsonb_typeof(document) = 'object'),
  generated_at timestamptz NOT NULL,
  UNIQUE(id,token_id)
);
CREATE INDEX intelligence_cases_latest ON intelligence_cases(generated_at DESC,id DESC);
CREATE INDEX intelligence_cases_scope ON intelligence_cases(token_id,wallet);

CREATE TABLE intelligence_attestations (
  registry text NOT NULL CHECK (registry ~ '^0x[0-9a-f]{40}$'),
  tx_hash text NOT NULL CHECK (tx_hash ~ '^0x[0-9a-f]{64}$'),
  log_index integer NOT NULL CHECK (log_index >= 0),
  block_number bigint NOT NULL CHECK (block_number > 0),
  block_hash text NOT NULL CHECK (block_hash ~ '^0x[0-9a-f]{64}$'),
  block_time timestamptz NOT NULL,
  author text NOT NULL CHECK (author ~ '^0x[0-9a-f]{40}$'),
  action text NOT NULL CHECK (action IN ('finding','correction','review','mandate_create','mandate_update','mandate_deactivate','case')),
  subject text NOT NULL CHECK (subject ~ '^0x[0-9a-f]{64}$'),
  commitment text NOT NULL CHECK (commitment ~ '^0x[0-9a-f]{64}$'),
  PRIMARY KEY(registry,tx_hash,log_index)
);
CREATE INDEX intelligence_attendance ON intelligence_attestations(registry,block_time,author);

CREATE TABLE intelligence_documents (
  registry text NOT NULL,
  hash text NOT NULL CHECK (hash ~ '^0x[0-9a-f]{64}$'),
  case_id text NOT NULL REFERENCES intelligence_cases(id),
  previous text,
  target text,
  document jsonb NOT NULL CHECK (jsonb_typeof(document) = 'object'),
  tx_hash text NOT NULL,
  log_index integer NOT NULL,
  PRIMARY KEY(registry,hash),
  FOREIGN KEY(registry,previous) REFERENCES intelligence_documents(registry,hash),
  FOREIGN KEY(registry,target) REFERENCES intelligence_documents(registry,hash),
  FOREIGN KEY(registry,tx_hash,log_index) REFERENCES intelligence_attestations(registry,tx_hash,log_index),
  UNIQUE (registry,tx_hash,log_index),
  UNIQUE (registry,previous)
);
CREATE INDEX intelligence_documents_case ON intelligence_documents(case_id,registry);
CREATE INDEX intelligence_documents_target ON intelligence_documents(registry,target);

CREATE TABLE intelligence_mandates (
  registry text NOT NULL,
  id text NOT NULL CHECK (id ~ '^0x[0-9a-f]{64}$'),
  version integer NOT NULL CHECK (version > 0),
  active boolean NOT NULL,
  configuration jsonb NOT NULL CHECK (jsonb_typeof(configuration) = 'object'),
  tx_hash text NOT NULL,
  log_index integer NOT NULL,
  PRIMARY KEY(registry,id,version),
  FOREIGN KEY(registry,tx_hash,log_index) REFERENCES intelligence_attestations(registry,tx_hash,log_index),
  UNIQUE (registry,tx_hash,log_index)
);

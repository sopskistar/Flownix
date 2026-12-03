CREATE TABLE public_alpha_wallet_cache (
  wallet text PRIMARY KEY CHECK (wallet ~ '^0x[0-9a-f]{40}$'),
  expires_at timestamptz NOT NULL,
  lease text NOT NULL,
  snapshot jsonb
);
CREATE INDEX public_alpha_wallet_cache_expires ON public_alpha_wallet_cache(expires_at);

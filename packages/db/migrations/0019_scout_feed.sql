CREATE TABLE intelligence_scout_feed (
  registry text NOT NULL,
  mandate_id text NOT NULL,
  version integer NOT NULL,
  refreshed_at timestamptz NOT NULL,
  observed_since timestamptz NOT NULL,
  events jsonb NOT NULL CHECK (jsonb_typeof(events) = 'array'),
  PRIMARY KEY (registry, mandate_id),
  FOREIGN KEY (registry, mandate_id, version) REFERENCES intelligence_mandates(registry, id, version)
);

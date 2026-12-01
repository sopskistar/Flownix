ALTER TABLE intelligence_attestations ADD COLUMN canonical boolean NOT NULL DEFAULT true;
ALTER TABLE intelligence_attestations ADD COLUMN canonical_checked_at timestamptz NOT NULL DEFAULT now();
CREATE INDEX intelligence_attestations_blocks ON intelligence_attestations(registry,block_number);
CREATE INDEX intelligence_attestations_subject ON intelligence_attestations(registry,subject,block_number DESC,log_index DESC)
  WHERE canonical AND action IN ('mandate_create','mandate_update','mandate_deactivate');

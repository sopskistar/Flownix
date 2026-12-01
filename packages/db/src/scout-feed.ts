import { sqlClient } from "./index";

// This cache uses already-collected canonical evidence. The worker never calls a
// provider or publishes private research notes to populate it.
export async function refreshScoutFeed(registry: string, sql = sqlClient()) {
  if (!/^0x[0-9a-f]{40}$/.test(registry))
    throw Error("INVALID_SCOUT_FEED_REGISTRY");
  return sql.begin(async (tx) => {
    await tx`SET LOCAL statement_timeout='3000ms'`;
    const [lock] =
      await tx`SELECT pg_try_advisory_xact_lock(726097) AS acquired`;
    if (!lock?.acquired) return 0;
    const refreshed = await tx`
      WITH due AS MATERIALIZED (
        SELECT m.registry,m.id,m.version,m.configuration,t.id AS token_id,
          m.configuration->>'wallet' AS wallet,m.configuration->>'chainId' AS chain,
          greatest(a.block_time,now()-make_interval(hours=>(m.configuration->>'windowHours')::int)) AS since
        FROM intelligence_mandates m
        JOIN intelligence_attestations a USING(registry,tx_hash,log_index)
        JOIN alpha_tokens t ON t.chain_id=m.configuration->>'chainId' AND t.contract=m.configuration->>'token'
        LEFT JOIN intelligence_scout_feed f ON f.registry=m.registry AND f.mandate_id=m.id
        WHERE m.registry=${registry} AND m.active AND a.canonical AND m.configuration->>'visibility'='public'
        AND (f.version IS DISTINCT FROM m.version OR f.refreshed_at < now()-interval '1 hour')
        AND EXISTS (SELECT 1 FROM intelligence_cases c WHERE c.token_id=t.id AND c.wallet=m.configuration->>'wallet')
        AND NOT EXISTS (
          SELECT 1 FROM intelligence_attestations n WHERE n.registry=m.registry AND n.subject=m.id AND n.canonical
          AND n.action IN ('mandate_create','mandate_update','mandate_deactivate')
          AND (n.block_number,n.log_index)>(a.block_number,a.log_index)
        )
        ORDER BY f.refreshed_at NULLS FIRST,m.id LIMIT 8
      )
      INSERT INTO intelligence_scout_feed(registry,mandate_id,version,refreshed_at,observed_since,events)
      SELECT d.registry,d.id,d.version,now(),d.since,coalesce(sample.events,'[]'::jsonb)
      FROM due d LEFT JOIN LATERAL (
        SELECT jsonb_agg(jsonb_build_object(
          'chainId',d.chain,'transaction',e.tx_hash,'logIndex',e.log_index,'block',e.block_number,'blockHash',e.block_hash,
          'observedAt',e.event_time,'availableAt',e.available_at,'raw',e.raw_quantity::text,
          'direction',CASE WHEN e.to_address=d.wallet THEN 'received' ELSE 'sent' END
        ) ORDER BY e.event_time DESC,e.log_index DESC) AS events
        FROM (
          SELECT tx_hash,log_index,block_number,block_hash,event_time,available_at,raw_quantity,to_address
          FROM token_transfers WHERE chain_id=d.chain AND token_id=d.token_id AND canonical
          AND (from_address=d.wallet OR to_address=d.wallet) AND from_address<>to_address
          AND event_time BETWEEN d.since AND now()
          AND raw_quantity >= (d.configuration->>'minimumRaw')::numeric
          ORDER BY event_time DESC,log_index DESC LIMIT 20
        ) e
      ) sample ON true
      ON CONFLICT (registry,mandate_id) DO UPDATE SET
        version=excluded.version,refreshed_at=excluded.refreshed_at,
        observed_since=excluded.observed_since,events=excluded.events
      RETURNING mandate_id`;
    return refreshed.length;
  });
}

export async function getScoutFeed(
  registry: string,
  id: string,
  version: number,
  sql = sqlClient(),
) {
  const [row] = await sql`SELECT f.refreshed_at,f.observed_since,
      coalesce((SELECT jsonb_agg(item.event ORDER BY item.position)
        FROM jsonb_array_elements(f.events) WITH ORDINALITY AS item(event, position)
        JOIN token_transfers e ON e.chain_id=item.event->>'chainId' AND e.tx_hash=item.event->>'transaction'
          AND e.log_index=(item.event->>'logIndex')::int AND e.block_hash=item.event->>'blockHash' AND e.canonical
      ),'[]'::jsonb) AS events
    FROM intelligence_scout_feed f WHERE f.registry=${registry} AND f.mandate_id=${id} AND f.version=${version}`;
  return row
    ? {
        refreshedAt: row.refreshed_at,
        observedSince: row.observed_since,
        events: row.events,
        status: "cached_worker_sample",
        coverage: "partial",
        maxEvents: 20,
      }
    : null;
}

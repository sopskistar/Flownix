import { explorerUrl } from "@flownix/core";
import { sqlClient } from "@flownix/db";

export type AlphaQuotePoint = { at: string; price: string };

export type AlphaResearchRow = {
  contract: string;
  name: string;
  symbol: string;
  status: string;
  lastSeen: string;
  coveredThrough: string | null;
  receiptAt: string | null;
  receipt: string | null;
  recipient: string | null;
  swapAt: string | null;
  swap: string | null;
  price: string | null;
  quote: string | null;
  priceAt: string | null;
  change24h: string | null;
  volume24h: string | null;
  priceHistory: AlphaQuotePoint[] | null;
  tokenLink: string | null;
  receiptLink: string | null;
  swapLink: string | null;
};

export async function alphaResearchLedger(
  chain: "56" | "1",
  search: string,
  includeOffline: boolean,
  page: number,
) {
  const query = search.toLowerCase();
  const quotes = process.env.INTELLIGENCE_PUBLIC_QUOTES === "true";
  const rows = await sqlClient()<AlphaResearchRow[]>`
    WITH scope AS MATERIALIZED (
      SELECT t.id,t.alpha_id,t.contract,t.name,t.symbol,t.status,t.last_seen,w.end_time
      FROM alpha_tokens t
      LEFT JOIN LATERAL (
        SELECT end_time FROM scan_windows WHERE token_id=t.id AND complete
          AND available_at<=now() ORDER BY to_block DESC LIMIT 1
      ) w ON true
      WHERE t.chain_id=${chain} AND (${includeOffline} OR t.status='current')
        AND (${query}='' OR strpos(lower(t.symbol),${query})>0
          OR strpos(lower(t.name),${query})>0 OR strpos(t.contract,${query})>0)
      ORDER BY w.end_time DESC NULLS LAST,lower(t.symbol),t.contract
      LIMIT 26 OFFSET ${page * 25}
    )
    SELECT t.contract,t.name,t.symbol,t.status,t.last_seen AS "lastSeen",
      t.end_time AS "coveredThrough",r.event_time AS "receiptAt",r.tx_hash AS receipt,
      r.to_address AS recipient,v.event_time AS "swapAt",v.tx_hash AS swap,
      p.price::text,p.quote_asset AS quote,least(p.provider_time,p.observed_at) AS "priceAt",
      p.change_24h::text AS "change24h",p.volume_24h::text AS "volume24h",h.points AS "priceHistory"
    FROM scope t
    LEFT JOIN LATERAL (
      SELECT event_time,tx_hash,to_address FROM token_transfers
      WHERE token_id=t.id AND canonical AND available_at<=now()
        AND kind='unknown_transfer' AND to_address<>from_address
      ORDER BY block_number DESC,log_index DESC LIMIT 1
    ) r ON true
    LEFT JOIN LATERAL (
      SELECT event_time,tx_hash FROM verified_swaps
      WHERE token_id=t.id AND canonical AND available_at<=now() AND chain_id='56'
        AND t.contract='0x500a02a20b0b0a3f3efccfc0559543f5743bd1c4'
        AND pool_address='0x1a9b68ca1dcacb106c4b853e2d9c915f0cfe2e56'
      ORDER BY event_time DESC LIMIT 1
    ) v ON true
    LEFT JOIN LATERAL (
      SELECT s.symbol,s.price,s.quote_asset,s.provider_time,s.observed_at,s.change_24h,s.volume_24h
      FROM market_snapshots s JOIN market_symbols m ON m.symbol=s.symbol
        AND m.alpha_id=t.alpha_id AND m.active AND (m.status='TRADING' OR m.status IS NULL)
      WHERE ${quotes} AND s.token_id=t.id AND t.status='current' AND s.source_kind='alpha_market'
        AND s.provider_time IS NOT NULL AND s.observed_at<=now() AND s.provider_time<=now()
        AND s.price>0 AND s.quote_asset=m.quote_asset
      ORDER BY s.observed_at DESC LIMIT 1
    ) p ON true
    LEFT JOIN LATERAL (
      SELECT json_agg(json_build_object('at', sample.provider_time, 'price', sample.price::text)
        ORDER BY sample.provider_time) AS points
      FROM (
        SELECT DISTINCT ON (s.provider_time) s.provider_time,s.price
        FROM market_snapshots s
        WHERE ${quotes} AND p.symbol IS NOT NULL AND s.token_id=t.id
          AND s.symbol=p.symbol AND s.quote_asset=p.quote_asset AND s.source_kind='alpha_market'
          AND s.provider_time BETWEEN p.provider_time-interval '30 days' AND p.provider_time
          AND s.observed_at<=now() AND s.price>0
        ORDER BY s.provider_time DESC,s.observed_at DESC LIMIT 24
      ) sample
    ) h ON true
    ORDER BY t.end_time DESC NULLS LAST,lower(t.symbol),t.contract`;
  const iso = (value: string | null) =>
    value ? new Date(value).toISOString() : null;
  return {
    quotes,
    rows: rows.slice(0, 25).map((row) => ({
      ...row,
      lastSeen: new Date(row.lastSeen).toISOString(),
      coveredThrough: iso(row.coveredThrough),
      receiptAt: iso(row.receiptAt),
      swapAt: iso(row.swapAt),
      priceAt: iso(row.priceAt),
      tokenLink: explorerUrl(chain, "token", row.contract),
      receiptLink: row.receipt ? explorerUrl(chain, "tx", row.receipt) : null,
      swapLink: row.swap ? explorerUrl(chain, "tx", row.swap) : null,
    })),
    more: rows.length > 25,
  };
}

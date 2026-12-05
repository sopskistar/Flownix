import { unstable_cache } from "next/cache";
import { sqlClient } from "@flownix/db";

export type AlphaTickerQuote = {
  contract: string;
  symbol: string;
  price: string;
  quote: string;
  change: string | null;
  observedAt: string;
};

export function alphaQuotesEnabled() {
  return process.env.INTELLIGENCE_PUBLIC_QUOTES === "true";
}

const readTicker = unstable_cache(
  async (chain: "56" | "1") => {
    const rows = await sqlClient()<
      Array<Omit<AlphaTickerQuote, "observedAt"> & { observedAt: Date }>
    >`
      SELECT t.contract,t.symbol,p.price::text,p.quote_asset AS quote,
        p.change_24h::text AS change,least(p.provider_time,p.observed_at) AS "observedAt"
      FROM alpha_tokens t
      CROSS JOIN LATERAL (
        SELECT s.price,s.quote_asset,s.change_24h,s.provider_time,s.observed_at
        FROM market_snapshots s JOIN market_symbols m ON m.symbol=s.symbol
          AND m.alpha_id=t.alpha_id AND m.active AND (m.status='TRADING' OR m.status IS NULL)
        WHERE s.token_id=t.id AND s.source_kind='alpha_market' AND s.price>0
          AND s.observed_at BETWEEN now()-interval '48 hours' AND now()
          AND s.provider_time BETWEEN now()-interval '48 hours' AND now()
          AND s.quote_asset=m.quote_asset
        ORDER BY s.observed_at DESC LIMIT 1
      ) p
      WHERE t.chain_id=${chain} AND t.status='current'
      ORDER BY least(p.provider_time,p.observed_at) DESC,t.contract LIMIT 8`;
    return rows.map((row) => ({
      ...row,
      observedAt: row.observedAt.toISOString(),
    }));
  },
  ["alpha-market-ticker-v1", process.env.VERCEL_URL ?? "local"],
  { revalidate: 60 },
);

export function alphaMarketTicker(chain: "56" | "1") {
  return alphaQuotesEnabled() ? readTicker(chain) : Promise.resolve([]);
}

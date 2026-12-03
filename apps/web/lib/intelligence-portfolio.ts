import Decimal from "decimal.js";
import {
  discoverPortfolio,
  evidenceAddress,
  intelligenceChains,
  portfolioRpc,
  withRequestPolicy,
  type PortfolioSnapshot,
  type ResearchTransfer,
} from "@flownix/core";
import { sqlClient, workerRequestPolicy } from "@flownix/db";
import { portfolioRows, savePortfolio } from "./intelligence-data";
import { reserveIntelligence } from "./intelligence-access";

async function walletTransfers(wallet: string, chain: string, asOf: Date) {
  return sqlClient()`SELECT t.contract,e.tx_hash,e.log_index,e.event_time,e.kind,e.to_address
    FROM (
      (SELECT * FROM token_transfers WHERE chain_id=${chain} AND to_address=${wallet}
        AND canonical AND event_time BETWEEN ${asOf}::timestamptz-interval '30 days' AND ${asOf}
        ORDER BY event_time DESC LIMIT 125)
      UNION
      (SELECT * FROM token_transfers WHERE chain_id=${chain} AND from_address=${wallet}
        AND canonical AND event_time BETWEEN ${asOf}::timestamptz-interval '30 days' AND ${asOf}
        ORDER BY event_time DESC LIMIT 125)
    ) e JOIN alpha_tokens t ON t.id=e.token_id ORDER BY e.event_time DESC,e.log_index DESC`;
}

type WalletActivity = {
  contract: string;
  transaction: string;
  logIndex: number;
  time: string;
  inbound: boolean;
  classification: string;
};
async function describeWalletActivity(
  snapshot: PortfolioSnapshot,
  asOf: Date,
  publicOnly: boolean,
): Promise<WalletActivity[]> {
  const sql = sqlClient();
  if (publicOnly) {
    const cases = await sql`SELECT document FROM intelligence_cases
      WHERE wallet=${snapshot.wallet} AND document->'scope'->>'chainId'=${snapshot.chainId}
      AND generated_at<=${asOf} ORDER BY generated_at DESC LIMIT 12`;
    return cases
      .flatMap((row) => {
        const contract = row.document.scope.token as string;
        return (row.document.transfers as ResearchTransfer[])
          .filter(
            (transfer) =>
              transfer.to === snapshot.wallet ||
              transfer.from === snapshot.wallet,
          )
          .map((transfer) => ({
            contract,
            transaction: transfer.transaction,
            logIndex: transfer.logIndex,
            time: transfer.time,
            inbound:
              transfer.to === snapshot.wallet &&
              transfer.from !== snapshot.wallet,
            classification: transfer.classification,
          }));
      })
      .sort((a, b) => b.time.localeCompare(a.time));
  }
  const [transfers, swaps] = await Promise.all([
    walletTransfers(snapshot.wallet, snapshot.chainId, asOf),
    sql`SELECT t.contract,s.tx_hash,s.log_index,s.event_time,s.side FROM verified_swaps s
      JOIN alpha_tokens t ON t.id=s.token_id WHERE s.actor=${snapshot.wallet} AND s.chain_id=${snapshot.chainId}
      AND s.canonical AND s.event_time BETWEEN ${asOf}::timestamptz-interval '30 days' AND ${asOf}
      ORDER BY s.event_time DESC LIMIT 30`,
  ]);
  return [
    ...transfers.map((row) => ({
      contract: row.contract as string,
      transaction: row.tx_hash as string,
      logIndex: row.log_index as number,
      time: row.event_time.toISOString(),
      inbound:
        row.to_address === snapshot.wallet && row.kind !== "self_transfer",
      classification:
        row.kind === "unknown_transfer" ? "transfer" : (row.kind as string),
    })),
    ...swaps.map((row) => ({
      contract: row.contract as string,
      transaction: row.tx_hash as string,
      logIndex: row.log_index as number,
      time: row.event_time.toISOString(),
      inbound: false,
      classification:
        row.side === "buy" ? "verified_swap_purchase" : "verified_swap_sale",
    })),
  ].sort((a, b) => b.time.localeCompare(a.time));
}

export async function ownerRefreshPortfolio(address: string) {
  const wallet = evidenceAddress.parse(address);
  const cached = await portfolioRows(wallet, false);
  const fresh = new Set(
    cached
      .filter(
        (snapshot) => Date.now() - Date.parse(snapshot.capturedAt) < 900_000,
      )
      .map((snapshot) => snapshot.chainId),
  );
  const pending = intelligenceChains.flatMap((chain) => {
    const url =
      chain === "56"
        ? process.env.INTELLIGENCE_BSC_RPC_URL
        : process.env.INTELLIGENCE_ETH_RPC_URL;
    return url && !fresh.has(chain) ? [{ chain, url }] : [];
  });
  if (pending.length && !(await reserveIntelligence("portfolio")))
    return { snapshots: cached, rateLimited: true, unavailable: [] };
  const completed = await Promise.all(
    pending.map(async ({ chain, url }) => {
      try {
        const known = [
          ...new Set(
            (await walletTransfers(wallet, chain, new Date())).map(
              (row) => row.contract as string,
            ),
          ),
        ].slice(0, 4);
        const registry =
          await sqlClient()`SELECT contract, metadata->>'decimals' AS decimals FROM alpha_tokens WHERE chain_id=${chain}`;
        const tokens = new Map<string, number | null>(
          registry.map((row) => [
            row.contract,
            typeof row.decimals === "string" &&
            /^\d{1,3}$/.test(row.decimals) &&
            Number(row.decimals) <= 255
              ? Number(row.decimals)
              : null,
          ]),
        );
        await savePortfolio(
          await withRequestPolicy(workerRequestPolicy(), () =>
            discoverPortfolio(
              portfolioRpc(chain, url),
              chain,
              wallet,
              tokens,
              known,
            ),
          ),
          false,
        );
        return null;
      } catch {
        return chain;
      }
    }),
  );
  const unconfigured = intelligenceChains.filter((chain) =>
    chain === "56"
      ? !process.env.INTELLIGENCE_BSC_RPC_URL
      : !process.env.INTELLIGENCE_ETH_RPC_URL,
  );
  return {
    snapshots: await portfolioRows(wallet, false),
    rateLimited: false,
    unavailable: [
      ...new Set([
        ...unconfigured,
        ...completed.filter((chain) => chain !== null),
      ]),
    ],
  };
}

export async function describePortfolio(
  snapshots: PortfolioSnapshot[],
  asOf = new Date(),
  publicOnly = false,
) {
  if (!snapshots.length) return [];
  const sql = sqlClient();
  return Promise.all(
    snapshots.map(async (snapshot) => {
      const contracts = snapshot.assets.flatMap((asset) =>
        asset.contract ? [asset.contract] : [],
      );
      const [registry, history, activity] = await Promise.all([
        sql`SELECT t.contract,t.symbol,t.name,t.status,q.price,q.quote_asset,q.source,q.observed_at,q.provider_time,q.liquidity
        FROM alpha_tokens t LEFT JOIN LATERAL (
          SELECT price,quote_asset,source,observed_at,provider_time,liquidity FROM market_snapshots
          WHERE token_id=t.id AND source_kind='alpha_market' AND provider_time IS NOT NULL AND quote_asset IN ('USD','USDT','USDC')
          AND observed_at<=${asOf} AND price>0 ORDER BY observed_at DESC LIMIT 1
        ) q ON true WHERE t.chain_id=${snapshot.chainId} AND t.contract=ANY(${contracts}::text[])`,
        sql`SELECT snapshot FROM intelligence_portfolios WHERE chain_id=${snapshot.chainId} AND wallet=${snapshot.wallet}
        AND captured_at<${snapshot.capturedAt} AND (${!publicOnly} OR published_at IS NOT NULL)
        ORDER BY captured_at DESC LIMIT 8`,
        describeWalletActivity(snapshot, asOf, publicOnly),
      ]);
      const alpha = new Map(registry.map((row) => [row.contract, row]));
      const previous = history.map((row) => row.snapshot as PortfolioSnapshot);
      return {
        ...snapshot,
        stale: +asOf - Date.parse(snapshot.capturedAt) > 900_000,
        historicalCoverage: "sampled_snapshots_only",
        assets: snapshot.assets.map((asset) => {
          const identity = alpha.get(asset.contract);
          const observations = activity.filter(
            (row) => row.contract === asset.contract,
          );
          const receipt =
            observations.filter((row) => row.inbound).at(-1) ?? null;
          const latest = observations[0] ?? null;
          const acquisition =
            observations.find(
              (row) => row.classification === "verified_swap_purchase",
            ) ?? null;
          const older = previous.find((entry) =>
            entry.assets.some(
              (row) =>
                row.contract === asset.contract &&
                row.source === "canonical_rpc" &&
                row.raw !== null,
            ),
          );
          const prior = older?.assets.find(
            (row) => row.contract === asset.contract,
          );
          const change =
            asset.source === "canonical_rpc" &&
            asset.raw !== null &&
            prior?.raw != null
              ? {
                  raw: (BigInt(asset.raw) - BigInt(prior.raw)).toString(),
                  from: older?.block,
                  to: snapshot.block,
                }
              : null;
          const quoteAt: Date | null =
            identity?.provider_time ?? identity?.observed_at ?? null;
          const canShowPrice =
            !publicOnly || process.env.INTELLIGENCE_PUBLIC_QUOTES === "true";
          const price =
            canShowPrice && identity?.price && quoteAt
              ? {
                  amount: identity.price as string,
                  currency: identity.quote_asset as string,
                  source: "Binance Alpha ticker",
                  timestamp: quoteAt.toISOString(),
                  stale: +asOf - +quoteAt > 3_600_000 || +quoteAt > +asOf,
                  liquidity: identity.liquidity as string | null,
                }
              : null;
          const usable =
            asset.source === "canonical_rpc" &&
            snapshot.block &&
            +asOf - Date.parse(snapshot.block.time) <= 3600_000 &&
            asset.balance !== null &&
            price &&
            !price.stale &&
            price.liquidity !== null &&
            new Decimal(price.liquidity).gte(100_000);
          return {
            ...asset,
            name:
              asset.contract === null
                ? snapshot.chainId === "56"
                  ? "BNB"
                  : "Ether"
                : (identity?.name ?? null),
            symbol:
              asset.contract === null
                ? snapshot.chainId === "56"
                  ? "BNB"
                  : "ETH"
                : (identity?.symbol ?? null),
            alpha:
              asset.contract === null
                ? null
                : (identity?.status ?? "unlisted_in_local_registry"),
            quality:
              asset.contract !== null && !identity
                ? "unclassified_token"
                : asset.source,
            price,
            estimatedValue:
              usable && price && asset.balance !== null
                ? {
                    amount: new Decimal(asset.balance)
                      .mul(price.amount)
                      .toFixed(2),
                    currency: price.currency,
                  }
                : null,
            change,
            firstObservedReceipt: receipt?.time ?? null,
            lastObservedTransaction: latest?.time ?? null,
            activity: {
              receipt,
              latest,
              acquisition,
              coverage: publicOnly
                ? "published_cases"
                : "30_day_bounded_canonical_sample",
            },
            historicalChanges: { "24h": null, "7d": null, "30d": null },
          };
        }),
      };
    }),
  );
}

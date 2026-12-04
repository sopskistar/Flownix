import { createHash, createHmac, randomUUID } from "node:crypto";
import { isIP } from "node:net";
import {
  alphaWalletContractLimit,
  evidenceAddress,
  portfolioRpc,
  readBscAlphaWallet,
  tokenUnits,
  withRequestPolicy,
} from "@flownix/core";
import { jsonParam, sqlClient, workerRequestPolicy } from "@flownix/db";
import type { DisplayPortfolio } from "../components/intelligence-portfolio-table";
import { reserveIntelligence } from "./intelligence-access";

export function publicAlphaDiscoveryEnabled() {
  return process.env.INTELLIGENCE_PUBLIC_ALPHA_DISCOVERY === "true";
}

function callerKey(request: Request) {
  if (process.env.NODE_ENV !== "production") return "local";
  const ip = request.headers.get("x-vercel-forwarded-for")?.trim() ?? "";
  const secret = process.env.NEXTAUTH_SECRET;
  if (process.env.VERCEL !== "1" || !secret || !isIP(ip))
    throw Error("ALPHA_CLIENT_ID_UNAVAILABLE");
  return createHmac("sha256", secret)
    .update("flownix-alpha-wallet/1:" + ip)
    .digest("hex");
}

export async function publicAlphaWallet(wallet: string, request: Request) {
  const address = evidenceAddress.parse(wallet);
  const key = callerKey(request);
  const sql = sqlClient();
  const lease = randomUUID();
  const acquired = await sql.begin(async (tx) => {
    // Serialize budget claims and lease creation only. RPC work runs outside
    // the transaction, so concurrent clients may retrieve cached data safely.
    await tx`SELECT pg_advisory_xact_lock(726098)`;
    const [existing] = await tx`SELECT snapshot FROM public_alpha_wallet_cache
      WHERE wallet=${address} AND expires_at>now()`;
    if (existing)
      return existing.snapshot
        ? ({
            status: "ready",
            snapshot: existing.snapshot as DisplayPortfolio,
          } as const)
        : ({ status: "pending" } as const);

    if (
      !(await reserveIntelligence("wallet-client", tx, key)) ||
      !(await reserveIntelligence("wallet-public", tx)) ||
      !(await reserveIntelligence("wallet-public-day", tx))
    )
      throw Error("ALPHA_WALLET_RATE_LIMITED");

    await tx`DELETE FROM public_alpha_wallet_cache WHERE expires_at<now()-interval '1 day'`;
    await tx`DELETE FROM api_rate_limits WHERE key LIKE 'intelligence:wallet-client:%'
      AND window_start<now()-interval '1 day'`;
    await tx`INSERT INTO public_alpha_wallet_cache(wallet,lease,expires_at)
      VALUES(${address},${lease},now()+interval '30 seconds')
      ON CONFLICT(wallet) DO UPDATE SET lease=excluded.lease,
        expires_at=excluded.expires_at,snapshot=NULL`;
    return { status: "claimed" } as const;
  });
  if (acquired.status !== "claimed") return acquired;

  try {
    const [rows, [catalog]] = await Promise.all([
      sql`SELECT contract,symbol,name,metadata->>'decimals' AS decimals
        FROM alpha_tokens WHERE chain_id='56' AND status='current'
        AND contract ~ '^0x[0-9a-f]{40}$' ORDER BY contract LIMIT ${alphaWalletContractLimit}`,
      sql`SELECT count(*)::int AS total,max(last_seen) AS observed_at FROM alpha_tokens
        WHERE chain_id='56' AND status='current' AND contract ~ '^0x[0-9a-f]{40}$'`,
    ]);
    const rpc = portfolioRpc("56", "https://bsc-rpc.publicnode.com");
    const result = await withRequestPolicy(workerRequestPolicy(), () =>
      readBscAlphaWallet(
        rpc,
        address,
        rows.map((row) => row.contract),
      ),
    );
    const assets = rows.flatMap((row, index) => {
      const raw = result.balances[index];
      if (raw === "0" || raw === null) return [];
      const decimals =
        typeof row.decimals === "string" &&
        /^\d{1,3}$/.test(row.decimals) &&
        Number(row.decimals) <= 255
          ? Number(row.decimals)
          : null;
      return [
        {
          name: row.name as string,
          symbol: row.symbol as string,
          contract: row.contract as string,
          raw,
          decimals,
          balance: decimals === null ? null : tokenUnits(raw, decimals),
          alpha: "current",
        },
      ];
    });
    const unavailable = result.balances.filter((raw) => raw === null).length;
    if (unavailable === rows.length && result.nativeRaw === null)
      throw Error("ALPHA_WALLET_RPC_UNAVAILABLE");
    const snapshot: DisplayPortfolio = {
      chainId: "56",
      capturedAt: new Date().toISOString(),
      stale: false,
      block: result.block,
      entity: "unavailable",
      indexStatus: "alpha_direct",
      indexedPages: 0,
      alphaCoverage: {
        scopeHash: createHash("sha256")
          .update(rows.map((row) => row.contract).join("\n"))
          .digest("hex"),
        catalogSize: catalog.total,
        catalogObservedAt: catalog.observed_at?.toISOString() ?? null,
        attempted: rows.length,
        verified: rows.length - unavailable,
        unavailable,
      },
      failures:
        result.nativeRaw === null ? ["BNB native balance unavailable"] : [],
      assets: [
        {
          name: "BNB",
          symbol: "BNB",
          contract: null,
          raw: result.nativeRaw,
          decimals: 18,
          balance:
            result.nativeRaw === null ? null : tokenUnits(result.nativeRaw, 18),
          alpha: null,
        },
        ...assets,
      ].map((asset) => ({
        ...asset,
        source: "canonical_rpc",
        quality: asset.raw === null ? "unavailable" : "canonical_rpc",
        change: null,
        estimatedValue: null,
        price: null,
        firstObservedReceipt: null,
        lastObservedTransaction: null,
        activity: {
          latest: null,
          receipt: null,
          acquisition: null,
          coverage: "direct_balance_only",
        },
      })),
    };
    await sql`UPDATE public_alpha_wallet_cache SET snapshot=${jsonParam(snapshot)},
      expires_at=now()+interval '15 minutes' WHERE wallet=${address} AND lease=${lease}`;
    return { status: "ready", snapshot } as const;
  } catch {
    // The original 30-second lease doubles as a cooldown after RPC failure.
    throw Error("ALPHA_WALLET_RPC_UNAVAILABLE");
  }
}

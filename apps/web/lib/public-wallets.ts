import firstCapture from "../../../docs/evidence/INTELLIGENCE_WALLET_RPC_2026_12_01.json";
import secondCapture from "../../../docs/evidence/INTELLIGENCE_WALLET_091D_RPC_2026_12_01.json";
import secondResearch from "../../../docs/evidence/WALLET_091D_CASE_2026_11_26.json";
import alphaCapture from "../../../docs/evidence/BSC_ALPHA_WALLET_5437_2026_12_02.json";
import { tokenUnits } from "@flownix/core";
import type { DisplayPortfolio } from "../components/intelligence-portfolio-table";
import { portfolioRows } from "./intelligence-data";
import { describePortfolio } from "./intelligence-portfolio";

export const curatedWallets = [
  {
    address: firstCapture.wallet,
    title: "PIEVERSE and cross-chain holdings",
    assets: "BNB Chain Alpha balance survey and Ethereum sample",
  },
  {
    address: secondCapture.wallet,
    title: "EVAA, AKE and Q wallet",
    assets: "BNB Chain balances with a prior observation",
  },
];

type Capture = (typeof firstCapture.results)[number] | typeof secondCapture;
export function curatedAlphaComparison(address: string) {
  if (address !== alphaCapture.wallet) return null;
  const earlier = firstCapture.results.find(
    (capture) => capture.chainId === "56",
  );
  if (!earlier || earlier.block.number >= alphaCapture.block.number)
    return null;
  const later = new Map(alphaCapture.assets.map((row) => [row.contract, row]));
  const positions = earlier.assets.flatMap((row) => {
    const match = row.contract ? later.get(row.contract) : null;
    const raw = row.contract === null ? alphaCapture.nativeRaw : match?.raw;
    if (
      row.source !== "canonical_rpc" ||
      raw == null ||
      (row.contract !== null && row.decimals !== match?.decimals)
    )
      return [];
    const delta = BigInt(raw) - BigInt(row.raw);
    return [
      {
        contract: row.contract,
        symbol: row.symbol ?? "BNB",
        before: row.balance,
        after: tokenUnits(raw, row.decimals),
        change:
          delta === 0n
            ? "Unchanged"
            : (delta > 0n ? "+" : "−") +
              tokenUnits(
                (delta < 0n ? -delta : delta).toString(),
                row.decimals,
              ),
      },
    ];
  });
  return { before: earlier.block, after: alphaCapture.block, positions };
}

function verifiedAlphaCapture(asOf: Date): DisplayPortfolio {
  const assets = [
    {
      contract: null,
      symbol: "BNB",
      raw: alphaCapture.nativeRaw,
      amount: tokenUnits(alphaCapture.nativeRaw, 18),
      current: null,
    },
    ...alphaCapture.assets
      .filter((asset) => asset.raw !== null && asset.raw !== "0")
      .map((asset) => ({ ...asset, current: "current" })),
  ];
  return {
    chainId: "56",
    capturedAt: alphaCapture.observedAt,
    stale: +asOf - Date.parse(alphaCapture.observedAt) > 900_000,
    block: alphaCapture.block,
    entity: "unavailable",
    indexStatus: "alpha_direct",
    indexedPages: 0,
    failures: [],
    alphaCoverage: {
      catalogSize: alphaCapture.tested,
      catalogObservedAt: alphaCapture.observedAt,
      attempted: alphaCapture.tested,
      verified: alphaCapture.successful,
      unavailable: alphaCapture.unknownContracts.length,
    },
    assets: assets.map((asset) => ({
      contract: asset.contract,
      symbol: asset.symbol,
      name: asset.symbol,
      raw: asset.raw,
      balance: asset.amount,
      alpha: asset.current,
      source: "canonical_rpc",
      quality: "canonical_rpc",
      price: null,
      estimatedValue: null,
      change: null,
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
}

function fixedBlockView(capture: Capture, asOf: Date): DisplayPortfolio {
  return {
    chainId: capture.chainId,
    capturedAt: capture.capturedAt,
    stale: +asOf - Date.parse(capture.capturedAt) > 900_000,
    block: capture.block,
    entity: capture.entity,
    indexStatus: "curated",
    indexedPages: 0,
    failures: [],
    assets: capture.assets.map((asset) => {
      const native = asset.contract === null;
      const earlier =
        capture.wallet === secondCapture.wallet
          ? secondResearch.currentBalanceSamples.find(
              (row) =>
                row.contract === asset.contract &&
                row.decimals === asset.decimals &&
                row.block < capture.block.number,
            )
          : undefined;
      const movement = earlier
        ? secondResearch.verifiedMovements
            .filter(
              (row) =>
                row.tokenId === earlier.tokenId &&
                "txHash" in row &&
                typeof row.txHash === "string" &&
                /^0x[0-9a-f]{64}$/.test(row.txHash),
            )
            .sort((left, right) => right.blockNumber - left.blockNumber)[0]
        : undefined;
      return {
        ...asset,
        name: native
          ? capture.chainId === "56"
            ? "BNB"
            : "Ether"
          : asset.symbol,
        symbol: native
          ? capture.chainId === "56"
            ? "BNB"
            : "ETH"
          : asset.symbol,
        alpha: null,
        quality: "canonical_rpc",
        price: null,
        estimatedValue: null,
        change: earlier
          ? {
              raw: (BigInt(asset.raw) - BigInt(earlier.raw)).toString(),
              from: {
                number: earlier.block,
                hash: earlier.blockHash,
                time: earlier.blockTime,
              },
              to: capture.block,
            }
          : null,
        firstObservedReceipt: null,
        lastObservedTransaction: movement?.eventTime ?? null,
        activity: {
          receipt: null,
          acquisition: null,
          coverage: "curated_fixed_block",
          latest:
            movement && typeof movement.txHash === "string"
              ? {
                  transaction: movement.txHash,
                  logIndex: movement.logIndex,
                  time: movement.eventTime,
                  classification: "transfer",
                }
              : null,
        },
      };
    }),
  };
}

export async function publicWalletPortfolio(
  address: string,
  asOf = new Date(),
) {
  const captures =
    address === firstCapture.wallet
      ? firstCapture.results
      : address === secondCapture.wallet
        ? [secondCapture]
        : [];
  const fixed = captures.map((capture) =>
    address === alphaCapture.wallet && capture.chainId === "56"
      ? verifiedAlphaCapture(asOf)
      : fixedBlockView(capture, asOf),
  );
  if (process.env.INTELLIGENCE_PUBLIC_PORTFOLIOS !== "true") return fixed;
  try {
    const published = await describePortfolio(
      await portfolioRows(address, true),
      asOf,
      true,
    );
    return [
      ...published,
      ...fixed.filter(
        (snapshot) =>
          !published.some((row) => row.chainId === snapshot.chainId),
      ),
    ];
  } catch (error) {
    if (fixed.length) return fixed;
    throw error;
  }
}

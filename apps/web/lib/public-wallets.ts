import firstCapture from "../../../docs/evidence/INTELLIGENCE_WALLET_RPC_2026_12_01.json";
import secondCapture from "../../../docs/evidence/INTELLIGENCE_WALLET_091D_RPC_2026_12_01.json";
import secondResearch from "../../../docs/evidence/WALLET_091D_CASE_2026_11_26.json";
import type { DisplayPortfolio } from "../components/intelligence-portfolio-table";
import { portfolioRows } from "./intelligence-data";
import { describePortfolio } from "./intelligence-portfolio";

export const curatedWallets = [
  {
    address: firstCapture.wallet,
    title: "PIEVERSE and cross-chain holdings",
    assets: "BNB Chain and Ethereum samples",
  },
  {
    address: secondCapture.wallet,
    title: "EVAA, AKE and Q wallet",
    assets: "BNB Chain balances with a prior observation",
  },
];

type Capture = (typeof firstCapture.results)[number] | typeof secondCapture;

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
  const fixed = captures.map((capture) => fixedBlockView(capture, asOf));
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

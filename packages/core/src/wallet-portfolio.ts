import { z } from "zod";
import { EvmProvider, tokenUnits } from "./evm";
import { HttpClient, ProviderError } from "./providers";
import { evidenceAddress, intelligenceChains } from "./research-proof";

const quantity = z.string().regex(/^0x[0-9a-fA-F]{1,64}$/);
export const assetTransferPage = z.object({
  transfers: z
    .array(
      z.object({
        hash: z
          .string()
          .toLowerCase()
          .pipe(z.string().regex(/^0x[0-9a-f]{64}$/)),
      }),
    )
    .max(8),
  pageKey: z.string().optional(),
});
const indexedPage = z.object({
  address: z.string(),
  pageKey: z.string().min(1).max(8192).nullish(),
  tokenBalances: z
    .array(
      z.object({
        contractAddress: z.string(),
        tokenBalance: z.unknown(),
      }),
    )
    .max(100),
});
export type PortfolioChain = (typeof intelligenceChains)[number];
export type PortfolioAsset = {
  contract: string | null;
  raw: string | null;
  decimals: number | null;
  balance: string | null;
  source:
    "canonical_rpc" | "alchemy_token_index" | "observed_contract_unavailable";
};
type PortfolioBlock = { number: number; hash: string; time: string };
export type PortfolioSnapshot = {
  chainId: PortfolioChain;
  wallet: string;
  capturedAt: string;
  block: PortfolioBlock | null;
  entity: "smart_contract" | "unidentified" | "unavailable";
  indexStatus: "exhausted" | "partial" | "unavailable";
  indexedPages: number;
  failures: string[];
  assets: PortfolioAsset[];
};
const maxIndexPages = 2;
const maxDirectTokenReads = 12;
export function portfolioRpc(
  chainId: PortfolioChain,
  url: string,
  audit?: ConstructorParameters<typeof HttpClient>[2],
) {
  return new EvmProvider(
    chainId,
    url,
    new HttpClient(
      `wallet-portfolio:${chainId}`,
      240,
      audit,
      undefined,
      undefined,
      1,
      4000,
    ),
  );
}

export async function discoverPortfolio(
  rpc: EvmProvider,
  chainId: PortfolioChain,
  address: string,
  alphaDecimals: ReadonlyMap<string, number | null>,
  knownContracts: readonly string[] = [],
): Promise<PortfolioSnapshot> {
  const wallet = evidenceAddress.parse(address.toLowerCase());
  if (rpc.chain !== chainId) throw Error("CHAIN_ID_MISMATCH");
  const assets = new Map<string | null, PortfolioAsset>();
  const failures: string[] = [];
  const capturedAt = new Date().toISOString();
  const deadline = Date.parse(capturedAt) + 18_000;
  const head = await rpc.head();
  const blockNumber = head - (chainId === "56" ? 20 : 16);
  const { data: startBlock } = await rpc.block(blockNumber);
  const block = {
    number: blockNumber,
    hash: startBlock.hash.toLowerCase(),
    time: new Date(Number(BigInt(startBlock.timestamp)) * 1000).toISOString(),
  };
  const [native, code] = await Promise.allSettled([
    rpc.rpc(
      "eth_getBalance",
      [wallet, "0x" + blockNumber.toString(16)],
      quantity,
    ),
    rpc.code(wallet, blockNumber),
  ]);
  const entity =
    code.status === "rejected"
      ? "unavailable"
      : code.value.data === "0x"
        ? "unidentified"
        : "smart_contract";
  if (native.status === "fulfilled") {
    const raw = BigInt(native.value.data).toString();
    assets.set(null, {
      contract: null,
      raw,
      decimals: 18,
      balance: tokenUnits(raw, 18),
      source: "canonical_rpc",
    });
  } else failures.push("Native balance unavailable");
  if (entity === "unavailable") failures.push("Account code unavailable");

  let cursor: string | undefined;
  let indexStatus: PortfolioSnapshot["indexStatus"] = "unavailable";
  let indexedPages = 0;
  let invalidBalance = false;
  const seenCursors = new Set<string>();
  const discovered = new Set<string>();
  for (let page = 0; page < maxIndexPages; page++) {
    try {
      const { data } = await rpc.rpc(
        "alchemy_getTokenBalances",
        [
          wallet,
          "erc20",
          { maxCount: 100, ...(cursor ? { pageKey: cursor } : {}) },
        ],
        indexedPage,
      );
      if (data.address.toLowerCase() !== wallet)
        throw new ProviderError("INDEX_WALLET_MISMATCH");
      indexedPages++;
      for (const row of data.tokenBalances) {
        const contract = row.contractAddress.toLowerCase();
        if (
          !evidenceAddress.safeParse(contract).success ||
          assets.has(contract)
        )
          continue;
        const indexed = quantity.safeParse(row.tokenBalance);
        const raw = indexed.success ? BigInt(indexed.data).toString() : null;
        if (!indexed.success && row.tokenBalance != null) invalidBalance = true;
        if (raw === "0") continue;
        discovered.add(contract);
        const decimals = alphaDecimals.get(contract) ?? null;
        assets.set(contract, {
          contract,
          raw,
          decimals,
          source: "alchemy_token_index",
          balance:
            raw !== null && decimals !== null
              ? tokenUnits(raw, decimals)
              : null,
        });
      }
      cursor = data.pageKey ?? undefined;
      indexStatus = cursor ? "partial" : "exhausted";
      if (!cursor) break;
      if (seenCursors.has(cursor)) {
        failures.push("Index repeated a continuation");
        break;
      }
      seenCursors.add(cursor);
    } catch {
      failures.push(
        "Indexed token inventory unavailable for at least one page",
      );
      break;
    }
  }

  if (invalidBalance)
    failures.push(
      "Some indexed balances were malformed and could not be interpreted",
    );
  const known = knownContracts.filter(
    (contract) =>
      alphaDecimals.has(contract) &&
      evidenceAddress.safeParse(contract).success,
  );
  const candidates = [
    ...new Set([
      ...known,
      ...[...discovered].filter((contract) => alphaDecimals.has(contract)),
      ...[...discovered].filter((contract) => !alphaDecimals.has(contract)),
    ]),
  ].slice(0, maxDirectTokenReads);
  for (const contract of candidates) {
    if (Date.now() >= deadline) {
      failures.push("Fixed-block reconciliation time budget reached");
      break;
    }
    try {
      // A one-word return at a fixed block is required for a verified ERC-20 balance.
      const result = await rpc.callWord(
        contract,
        "0x70a08231" + wallet.slice(2).padStart(64, "0"),
        blockNumber,
      );
      const raw = BigInt(result.data).toString();
      if (raw === "0") {
        assets.delete(contract);
        continue;
      }
      let decimals: number | null = null;
      try {
        const result = await rpc.callWord(contract, "0x313ce567", blockNumber);
        const value = BigInt(result.data);
        if (value <= 255n) decimals = Number(value);
      } catch {
        // Raw atomic quantities remain useful when a token has no decimals method.
      }
      assets.set(contract, {
        contract,
        raw,
        decimals,
        balance: decimals === null ? null : tokenUnits(raw, decimals),
        source: "canonical_rpc",
      });
    } catch {
      if (!assets.has(contract))
        assets.set(contract, {
          contract,
          raw: null,
          balance: null,
          decimals: null,
          source: "observed_contract_unavailable",
        });
      if (!failures.includes("Some token balances could not be reconciled"))
        failures.push("Some token balances could not be reconciled");
    }
  }
  const { data: endBlock } = await rpc.block(blockNumber);
  if (endBlock.hash.toLowerCase() !== block.hash)
    throw new ProviderError("PORTFOLIO_BLOCK_REORGANIZED");
  return {
    chainId,
    wallet,
    capturedAt,
    block,
    entity,
    indexStatus,
    indexedPages,
    failures,
    assets: [...assets.values()],
  };
}

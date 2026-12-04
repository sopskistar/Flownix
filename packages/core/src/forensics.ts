import type { EvidenceReference } from "./research-proof";

type Chain = EvidenceReference["chainId"];
export type ResearchTransfer = EvidenceReference & {
  time: string;
  block: number;
  blockHash: string;
  from: string;
  to: string;
  raw: string;
  decimals?: number;
  classification: "transfer" | "mint" | "burn" | "self_transfer";
};
export type ForensicSwap = EvidenceReference & {
  blockHash: string;
  side: "buy" | "sell";
};
export type ForensicBalance = {
  block: number;
  blockHash: string;
  time: string;
  raw: string;
};
type Result =
  "observed" | "not_observed" | "inconclusive" | "insufficient_data";

export function sharedReceiptEvidence(
  transfers: ResearchTransfer[],
  wallet: string,
) {
  const receipts = new Map<string, ResearchTransfer[]>();
  for (const transfer of transfers) {
    if (
      transfer.classification !== "transfer" ||
      transfer.from === transfer.to ||
      transfer.from === "0x" + "0".repeat(40)
    )
      continue;
    const key = `${transfer.transaction}:${transfer.from}`;
    const logs = receipts.get(key) ?? [];
    logs.push(transfer);
    receipts.set(key, logs);
  }
  return Array.from(receipts.values())
    .flatMap((logs) => {
      const recipients = new Set(logs.map((log) => log.to));
      if (recipients.size < 2 || !recipients.has(wallet)) return [];
      const [first] = logs;
      return [
        {
          transaction: first.transaction,
          source: first.from,
          observedAt: first.time,
          observedRecipientCount: recipients.size,
          evidence: logs.map(({ transaction, logIndex }) => ({
            transaction,
            logIndex,
          })),
        },
      ];
    })
    .slice(0, 8);
}

export function runForensics(
  input: {
    chainId: Chain;
    token: string;
    wallet: string;
    from: string;
    to: string;
    transfers: ResearchTransfer[];
    swaps: ForensicSwap[];
    balances: ForensicBalance[];
    truncated: boolean;
  },
  generatedAt: string,
) {
  const { chainId, token, wallet, from, to, truncated } = input;
  const transfers = input.transfers
    .filter(
      (row) => row.chainId === chainId && row.time >= from && row.time <= to,
    )
    .sort((a, b) => a.block - b.block || a.logIndex - b.logIndex);
  const receipts = transfers.filter(
    (row) => row.to === wallet && row.from !== wallet,
  );
  const swaps = input.swaps.filter(
    (swap) =>
      swap.chainId === chainId &&
      receipts.some(
        (row) =>
          row.transaction === swap.transaction &&
          row.blockHash === swap.blockHash,
      ),
  );
  const buys = swaps.filter((swap) => swap.side === "buy");
  const balances = input.balances
    .filter((sample) => sample.time >= from && sample.time <= to)
    .sort((a, b) => a.block - b.block);
  const coverage = {
    status: "partial" as const,
    transfers: transfers.length,
    matchedSwapEvents: swaps.length,
    balances: balances.length,
    truncated,
    scope: "Collected canonical Alpha evidence",
  };
  function check(
    id: string,
    result: Result,
    observation: string,
    evidence: EvidenceReference[],
    limitations: string[],
    balanceEvidence: ForensicBalance[] = [],
  ) {
    return {
      id,
      methodology: "flownix-forensics/1",
      chainId,
      token,
      wallet,
      window: { from, to },
      result,
      observation,
      coverage,
      limitations,
      generatedAt,
      balanceEvidence,
      evidence: evidence.map(({ chainId, transaction, logIndex }) => ({
        chainId,
        transaction,
        logIndex,
      })),
    };
  }

  const ordinary = transfers.filter((row) => row.classification === "transfer");
  const walletTransfers = ordinary.filter(
    (row) => row.from === wallet || row.to === wallet,
  );
  const groups = new Map<string, ResearchTransfer[]>();
  for (const row of walletTransfers) {
    const direction = row.to === wallet ? "in" : "out";
    const counterparty = row.to === wallet ? row.from : row.to;
    for (const key of [
      `${direction}:amount:${row.raw}`,
      `${direction}:counterparty:${counterparty}`,
    ]) {
      const group = groups.get(key) ?? [];
      group.push(row);
      groups.set(key, group);
    }
  }
  const repeated = [...groups.values()].filter(
    (group) => new Set(group.map((row) => row.transaction)).size >= 3,
  );
  const repeatedReferences = [...new Set(repeated.flat())].slice(0, 30);

  // Keep the earliest path from the investigated wallet to each address for
  // each hop count. Later edges can extend a path only in canonical log order.
  const paths = [
    new Map<string, ResearchTransfer[]>(),
    new Map<string, ResearchTransfer[]>(),
  ];
  let cycle: ResearchTransfer[] = [];
  for (const edge of ordinary) {
    if (edge.to === wallet) {
      const path = paths[0].get(edge.from) ?? paths[1].get(edge.from);
      if (path) {
        cycle = [...path, edge];
        break;
      }
    } else {
      const prefix = paths[0].get(edge.from);
      if (prefix && prefix[0].from !== edge.to && !paths[1].has(edge.to))
        paths[1].set(edge.to, [...prefix, edge]);
      if (edge.from === wallet && !paths[0].has(edge.to))
        paths[0].set(edge.to, [edge]);
    }
  }

  const receipt = receipts.at(-1);
  const before =
    receipt && balances.filter((sample) => sample.block < receipt.block).at(-1);
  const first =
    receipt && balances.find((sample) => sample.block >= receipt.block);
  const last = balances.at(-1);
  const samples =
    before && first && last && last.block > first.block
      ? [before, first, last]
      : [];
  const persistence =
    samples.length > 0 &&
    BigInt(first!.raw) > BigInt(before!.raw) &&
    BigInt(last!.raw) >= BigInt(first!.raw);

  return [
    check(
      "transfer-versus-purchase",
      buys.length
        ? "observed"
        : receipts.length
          ? "inconclusive"
          : "insufficient_data",
      buys.length
        ? "A verified wallet-attributed swap buy matches an observed receipt transaction."
        : "Available data do not establish a swap purchase for these receipts.",
      [...buys, ...receipts.slice(-12)],
      [
        "A token receipt can also result from a transfer, mint, distribution or other mechanism.",
      ],
    ),
    check(
      "circular-transfers",
      cycle.length
        ? "observed"
        : ordinary.length
          ? "not_observed"
          : "insufficient_data",
      cycle.length
        ? "A time-ordered transfer path returns to this wallet."
        : "No two- or three-edge return path was observed in the sample.",
      cycle,
      [
        "Paths use this contract and chronological log order. Amount continuity and common control are unverified.",
      ],
    ),
    check(
      "repeated-patterns",
      repeated.length
        ? "observed"
        : walletTransfers.length
          ? "not_observed"
          : "insufficient_data",
      repeated.length
        ? "At least three different transactions repeat an amount or counterparty in the same direction."
        : "The sample did not meet the three-transaction repetition rule.",
      repeatedReferences,
      ["Repetition alone has no attribution or behavioral classification."],
    ),
    check(
      "balance-persistence",
      !samples.length
        ? "insufficient_data"
        : persistence
          ? "observed"
          : "not_observed",
      !samples.length
        ? "The latest receipt requires a prior and two subsequent canonical samples."
        : persistence
          ? "The observed balance increase remained present at the latest sample."
          : "The required increase and persistence conditions were not both observed.",
      receipt ? [receipt] : [],
      [
        "Snapshots do not establish intermediate balances, purchase history or the cause of the increase.",
      ],
      samples,
    ),
    check(
      "evidence-sufficiency",
      transfers.length ? "inconclusive" : "insufficient_data",
      "This dataset can support specific observed events. It leaves broader acquisition, intent and full-window activity unresolved.",
      transfers.slice(-10),
      [
        "Full transfer reconciliation, venue attribution and complete historical balances are unavailable.",
      ],
    ),
  ];
}

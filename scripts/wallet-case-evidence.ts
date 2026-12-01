import { writeFile } from "node:fs/promises";
import {
  assetTransferPage,
  decodeTransfer,
  evidenceAddress,
  portfolioRpc,
  TRANSFER_TOPIC,
} from "../packages/core/src/index";

const wallet = evidenceAddress.parse(process.argv[2]?.toLowerCase());
const token = evidenceAddress.parse(process.argv[3]?.toLowerCase());
const url = process.env.INTELLIGENCE_BSC_RPC_URL;
if (!url || !process.argv[4])
  throw Error("A configured BNB data source and an output file are required");
const rpc = portfolioRpc("56", url);
const head = (await rpc.head()) - 20;
const span = Number(process.argv[5] ?? 86_400);
if (!Number.isSafeInteger(span) || span < 1 || span > 1_500_000)
  throw Error("Invalid block span");
const from = Math.max(1, head - span + 1);
const decimals = await rpc.decimals(token, head);
const blockArg = (block: number) => "0x" + block.toString(16);
const indexed = await Promise.all(
  ["fromAddress", "toAddress"].map(async (key) => {
    const result = await rpc.rpc(
      "alchemy_getAssetTransfers",
      [
        {
          [key]: wallet,
          contractAddresses: [token],
          fromBlock: blockArg(from),
          toBlock: blockArg(head),
          category: ["erc20"],
          maxCount: "0x8",
          order: "desc",
          excludeZeroValue: true,
        },
      ],
      assetTransferPage,
    );
    return result.data;
  }),
);
const hashes = [
  ...new Set(indexed.flatMap((page) => page.transfers.map((row) => row.hash))),
].slice(0, 12);
const events = [];
const failures = [];
for (const tx of hashes) {
  try {
    const { data: receipt, observedAt } = await rpc.receipt(tx);
    const number = Number(BigInt(receipt.blockNumber));
    if (number < from || number > head) continue;
    const { data: block } = await rpc.block(number);
    if (block.hash.toLowerCase() !== receipt.blockHash.toLowerCase()) continue;
    const time = new Date(Number(BigInt(block.timestamp)) * 1000).toISOString();
    for (const log of receipt.logs) {
      if (
        log.address.toLowerCase() !== token ||
        log.topics[0]?.toLowerCase() !== TRANSFER_TOPIC ||
        log.transactionHash.toLowerCase() !== tx ||
        log.blockHash.toLowerCase() !== block.hash.toLowerCase() ||
        Number(BigInt(log.blockNumber)) !== number
      )
        continue;
      const event = decodeTransfer(
        log,
        "56",
        token,
        decimals,
        time,
        "canonical_receipt",
        observedAt,
      );
      if (event && (event.from === wallet || event.to === wallet))
        events.push(event);
    }
  } catch {
    failures.push(tx);
  }
}
const balance = await rpc.balance(wallet, token, head);
const block = await rpc.block(head);
const snapshot = {
  block: head,
  hash: block.data.hash,
  time: new Date(Number(BigInt(block.data.timestamp)) * 1000).toISOString(),
  raw: balance.data,
  decimals,
  observedAt: balance.observedAt,
};
const artifact = {
  wallet,
  token,
  chainId: "56",
  fromBlock: from,
  throughBlock: head,
  capturedAt: new Date().toISOString(),
  status: "partial",
  source:
    "Directional Alchemy discovery, canonical BNB receipts and fixed-block balanceOf",
  indexedTransactions: hashes.length,
  pagesRemaining: indexed.some((page) => !!page.pageKey),
  failures,
  snapshot,
  events,
};
await writeFile(process.argv[4], JSON.stringify(artifact, null, 2) + "\n", {
  flag: "wx",
  mode: 0o600,
});
console.log(`Verified ${events.length} wallet transfer logs at ${head}.`);

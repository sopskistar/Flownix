import { createHash } from "node:crypto";
import { decodeTransfer, portfolioRpc, TRANSFER_TOPIC } from "@flownix/core";
import { closeDb, sqlClient } from "@flownix/db";
import capture from "../../../docs/evidence/INTELLIGENCE_PIEVERSE_BNB_2026_12_01.json";
import { alphaIdentity, publishCase } from "../lib/intelligence-data";

const scope = {
  chainId: "56" as const,
  wallet: capture.wallet,
  token: capture.token,
};

async function main() {
  const mode = process.argv[2] ?? "--dry-run";
  if (!["--dry-run", "--apply"].includes(mode)) throw Error("INVALID_MODE");
  const direct = process.env.DATABASE_URL_WORKER ?? process.env.DATABASE_URL;
  if (!direct) throw Error("DATABASE_TARGET_UNAVAILABLE");
  const target = new URL(direct);
  const fingerprint = createHash("sha256")
    .update(target.hostname.replace(/-pooler(?=\.)/, "") + target.pathname)
    .digest("hex")
    .slice(0, 12);
  const local = ["127.0.0.1", "localhost"].includes(target.hostname);
  if (
    mode === "--apply" &&
    !local &&
    (process.env.FLOWNIX_LAUNCH_CASE_APPROVED !== "yes" ||
      process.env.FLOWNIX_LAUNCH_DATABASE_TAG !== fingerprint ||
      target.hostname.includes("-pooler") ||
      target.searchParams.get("sslmode") !== "require")
  )
    throw Error("APPROVED_DIRECT_DATABASE_REQUIRED");

  const expected = capture.events[0];
  const snapshot = capture.snapshot;
  // The operator selects the archive RPC. Public requests never reach it.
  process.env.DATABASE_URL = direct;
  delete process.env.DATABASE_URL_WORKER;
  const rpc = portfolioRpc(
    "56",
    process.env.INTELLIGENCE_BSC_ARCHIVE_RPC_URL ??
      "https://bsc-rpc.publicnode.com",
  );
  if ((await rpc.head()) < snapshot.block + 20)
    throw Error("CONFIRMATIONS_PENDING");
  const [
    { data: receipt },
    { data: eventBlock },
    { data: balanceBlock },
    balance,
    decimals,
  ] = await Promise.all([
    rpc.receipt(expected.txHash),
    rpc.block(expected.blockNumber),
    rpc.block(snapshot.block),
    rpc.balance(scope.wallet, scope.token, snapshot.block),
    rpc.decimals(scope.token, snapshot.block),
  ]);
  const log = receipt.logs.find(
    (row) =>
      Number(BigInt(row.logIndex)) === expected.logIndex &&
      row.address.toLowerCase() === scope.token &&
      row.topics[0]?.toLowerCase() === TRANSFER_TOPIC &&
      row.blockHash.toLowerCase() === expected.blockHash,
  );
  const observed =
    log &&
    decodeTransfer(
      log,
      scope.chainId,
      scope.token,
      expected.decimals,
      expected.eventTime,
      expected.source,
      expected.availableAt,
    );
  if (
    !observed ||
    observed.txHash !== expected.txHash ||
    observed.blockNumber !== expected.blockNumber ||
    observed.from !== expected.from ||
    observed.to !== expected.to ||
    observed.rawQuantity !== expected.rawQuantity ||
    observed.kind !== expected.kind ||
    receipt.blockHash.toLowerCase() !== expected.blockHash ||
    eventBlock.hash.toLowerCase() !== expected.blockHash ||
    Number(BigInt(eventBlock.timestamp)) * 1000 !==
      Date.parse(expected.eventTime) ||
    Number(BigInt(balanceBlock.timestamp)) * 1000 !==
      Date.parse(snapshot.time) ||
    balanceBlock.hash.toLowerCase() !== snapshot.hash ||
    balance.data !== snapshot.raw ||
    decimals !== snapshot.decimals ||
    decimals !== expected.decimals
  )
    throw Error("CAPTURE_DOES_NOT_MATCH_CANONICAL_CHAIN");
  const token = await alphaIdentity(scope);
  if (!token) throw Error("PIEVERSE_ALPHA_IDENTITY_REQUIRED");

  if (mode === "--dry-run") {
    console.log(
      JSON.stringify({
        mode,
        fingerprint,
        token: scope.token,
        transaction: expected.txHash,
        verifiedTransferBlock: expected.blockNumber,
        verifiedSnapshotBlock: snapshot.block,
      }),
    );
    return;
  }
  await sqlClient().begin(async (tx) => {
    await tx`INSERT INTO token_transfers(chain_id,tx_hash,log_index,token_id,block_number,block_hash,event_time,available_at,from_address,to_address,raw_quantity,decimals,kind,source)
      VALUES('56',${expected.txHash},${expected.logIndex},${token.id},${expected.blockNumber},${expected.blockHash},${expected.eventTime},${expected.availableAt},${expected.from},${expected.to},${expected.rawQuantity},${expected.decimals},${expected.kind},'canonical_receipt')
      ON CONFLICT DO NOTHING`;
    await tx`INSERT INTO wallet_balance_snapshots(chain_id,address,token_id,block_number,block_hash,raw_quantity,observed_at,source,block_time,decimals)
      VALUES('56',${scope.wallet},${token.id},${snapshot.block},${snapshot.hash},${snapshot.raw},${snapshot.observedAt},'canonical_rpc',${snapshot.time},${snapshot.decimals})
      ON CONFLICT DO NOTHING`;
    const [transfer] =
      await tx`SELECT 1 FROM token_transfers WHERE chain_id='56' AND tx_hash=${expected.txHash}
      AND log_index=${expected.logIndex} AND token_id=${token.id} AND block_hash=${expected.blockHash} AND canonical
      AND raw_quantity=${expected.rawQuantity} AND from_address=${expected.from} AND to_address=${expected.to}`;
    const [position] =
      await tx`SELECT 1 FROM wallet_balance_snapshots WHERE chain_id='56' AND token_id=${token.id}
      AND address=${scope.wallet} AND block_hash=${snapshot.hash} AND raw_quantity=${snapshot.raw} AND canonical`;
    if (!transfer || !position) throw Error("CANONICAL_LEDGER_CONFLICT");
  });
  const published = await publishCase(
    scope,
    "What does the available PIEVERSE evidence establish about this wallet’s holdings?",
    168,
    new Date(capture.capturedAt),
  );
  if (!published) throw Error("PIEVERSE_CASE_PUBLICATION_FAILED");
  console.log(
    JSON.stringify({
      mode,
      fingerprint,
      caseId: published.id,
      transaction: expected.txHash,
    }),
  );
}

void main()
  .catch((error) => {
    const code = error?.code ?? error?.message;
    console.error(
      typeof code === "string" && /^[A-Z0-9_]+$/.test(code)
        ? code
        : "LAUNCH_CASE_FAILED",
    );
    process.exitCode = 1;
  })
  .finally(closeDb);

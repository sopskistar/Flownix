// Loads real captured observations into a disposable, explicitly configured database.
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { z } from "zod";
import {
  evidenceAddress,
  evidenceHash,
  tokenKey,
  type PortfolioSnapshot,
} from "@flownix/core";
import { closeDb, jsonParam, sqlClient } from "@flownix/db";
import { publishCase, savePortfolio } from "../lib/intelligence-data";

async function main() {
  const db = new URL(process.env.DATABASE_URL ?? "");
  if (
    !["127.0.0.1", "localhost"].includes(db.hostname) ||
    process.env.DATABASE_URL_WORKER
  )
    throw Error("Use an isolated loopback database with no worker override.");
  const [registryFile, registryObservedAt, portfolioFile, eventFile] =
    process.argv.slice(2);
  const raw = await readFile(registryFile, "utf8");
  const stamp = z.iso.datetime().parse(registryObservedAt);
  const registry = z
    .object({
      data: z.array(
        z.object({
          chainId: z.coerce.string(),
          contractAddress: z.string(),
          tokenId: z.coerce.string(),
          symbol: z.string(),
          name: z.string(),
          offline: z.boolean().optional(),
          decimals: z.coerce.number().int().min(0).max(255).optional(),
        }),
      ),
    })
    .parse(JSON.parse(raw));
  const event = z
    .object({
      chainId: z.literal("56"),
      wallet: evidenceAddress,
      token: evidenceAddress,
      snapshot: z.object({
        block: z.number().int().positive(),
        hash: evidenceHash,
        time: z.iso.datetime(),
        raw: z.string().regex(/^\d{1,78}$/),
        decimals: z.number().int().min(0).max(255),
        observedAt: z.iso.datetime(),
      }),
      events: z
        .array(
          z.object({
            txHash: evidenceHash,
            logIndex: z.number().int().nonnegative(),
            blockHash: evidenceHash,
            blockNumber: z.number().int().positive(),
            eventTime: z.iso.datetime(),
            availableAt: z.iso.datetime(),
            from: evidenceAddress,
            to: evidenceAddress,
            rawQuantity: z.string().regex(/^\d{1,78}$/),
            decimals: z.number().int().min(0).max(255),
            kind: z.enum(["unknown_transfer", "mint", "burn", "self_transfer"]),
          }),
        )
        .max(150),
    })
    .parse(JSON.parse(await readFile(eventFile, "utf8")));
  const portfolio = JSON.parse(await readFile(portfolioFile, "utf8")) as {
    address: string;
    snapshots: PortfolioSnapshot[];
  };
  if (
    portfolio.address !== event.wallet ||
    portfolio.snapshots.some((row) => row.wallet !== event.wallet)
  )
    throw Error(
      "The captured portfolios must belong to the investigation wallet",
    );
  const responseHash = createHash("sha256").update(raw).digest("hex");
  const sql = sqlClient();
  try {
    await sql.begin(async (tx) => {
      for (const token of registry.data) {
        const contract = token.contractAddress.toLowerCase();
        if (
          !["1", "56"].includes(token.chainId) ||
          !evidenceAddress.safeParse(contract).success
        )
          continue;
        const tokenId = tokenKey(token.chainId, contract);
        await tx`INSERT INTO alpha_tokens(id,chain_id,contract,symbol,name,token_id,status,first_seen,last_seen,source,response_hash,metadata)
        VALUES(${tokenId},${token.chainId},${contract},${token.symbol},${token.name},${token.tokenId},
        ${token.offline ? "offline" : "current"},${stamp},${stamp},'official Alpha registry capture',${responseHash},
        ${jsonParam({ decimals: token.decimals ?? null })}) ON CONFLICT DO NOTHING`;
      }
      const tokenId = tokenKey(event.chainId, event.token);
      const snapshot = event.snapshot;
      await tx`INSERT INTO wallet_balance_snapshots(chain_id,address,token_id,block_number,block_hash,raw_quantity,observed_at,source,block_time,decimals)
      VALUES(${event.chainId},${event.wallet},${tokenId},${snapshot.block},${snapshot.hash},${snapshot.raw},
        ${snapshot.observedAt},'canonical_rpc',${snapshot.time},${snapshot.decimals}) ON CONFLICT DO NOTHING`;
      for (const row of event.events) {
        if (row.from !== event.wallet && row.to !== event.wallet)
          throw Error("Wallet mismatch");
        await tx`INSERT INTO token_transfers(chain_id,tx_hash,log_index,token_id,block_number,block_hash,event_time,available_at,
        from_address,to_address,raw_quantity,decimals,kind,source)
        VALUES(${event.chainId},${row.txHash},${row.logIndex},${tokenId},${row.blockNumber},${row.blockHash},${row.eventTime},${row.availableAt},
          ${row.from},${row.to},${row.rawQuantity},${row.decimals},${row.kind},'canonical_receipt') ON CONFLICT DO NOTHING`;
      }
    });
    for (const snapshot of portfolio.snapshots)
      await savePortfolio(snapshot, true);
    const scope = {
      chainId: event.chainId,
      wallet: event.wallet,
      token: event.token,
    };
    const identity = registry.data.find(
      (row) =>
        row.chainId === scope.chainId &&
        row.contractAddress.toLowerCase() === scope.token,
    );
    if (!identity)
      throw Error("Investigation token is absent from the registry capture.");
    const investigation = await publishCase(
      scope,
      `What does the available ${identity.symbol} evidence establish about this wallet’s holdings?`,
      168,
    );
    if (!investigation)
      throw Error("The observation window contains no applicable evidence.");
    console.log(investigation.id);
  } finally {
    await closeDb();
  }
}

void main().catch(() => {
  console.error(
    "Intelligence command failed. Check the local configuration and input artifacts.",
  );
  process.exitCode = 1;
});

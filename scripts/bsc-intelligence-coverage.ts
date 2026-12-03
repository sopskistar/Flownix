import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import {
  normalizeRegistry,
  parseRegistry,
  ALPHA_BASE,
  REGISTRY_PATH,
} from "../packages/core/src/index";
import { closeDb, sqlClient } from "../packages/db/src/index";

const [capture] = process.argv.slice(2);
if (!capture) throw Error("Pass a saved official registry JSON response.");
const response = readFileSync(capture);
const bsc = parseRegistry(JSON.parse(response.toString())).filter(
  (row) => row.chainId === "56",
);
const normalized = normalizeRegistry(bsc);
const current = normalized.filter((row) => row.status === "current");
const uniqueContracts = current.map(({ contractAddress }) => contractAddress);
const url = process.env.DATABASE_URL ?? process.env.DATABASE_URL_WORKER;
if (!url) throw Error("Coverage requires read-only database access.");
process.env.DATABASE_URL = url;
const sql = sqlClient();

try {
  const report = await sql.begin("read only", async (tx) => {
    await tx`SET LOCAL statement_timeout = '20s'`;
    const [clock] = await tx`SELECT now() AS as_of`;
    const rows = await tx`
      SELECT requested.contract, a.id, a.symbol, a.status, a.last_seen,
        j.status AS job_status, j.run_after, c.scanned_at,
        live.block_number AS live_block, live.source_time AS live_through,
        w.collected_at, w.windows_24h, w.block_ranges_24h, w.covered_blocks_24h,
        r.latest_transfer, s.sampled_swap_transactions, p.public_scopes
      FROM unnest(${uniqueContracts}::text[]) requested(contract)
      LEFT JOIN alpha_tokens a ON a.chain_id='56' AND a.contract=requested.contract
      LEFT JOIN worker_jobs j ON j.key='scan:'||a.id
      LEFT JOIN block_cursors c ON c.token_id=a.id
      LEFT JOIN live_scan_checkpoints live ON live.token_id=a.id
      LEFT JOIN LATERAL (
        SELECT max(available_at) AS collected_at,
          count(*) FILTER (WHERE end_time>=now()-interval '24 hours')::int AS windows_24h,
          (range_agg(int8range(from_block,to_block+1,'[)')) FILTER (WHERE end_time>=now()-interval '24 hours'))::text AS block_ranges_24h,
          coalesce(sum(to_block-from_block+1) FILTER (WHERE end_time>=now()-interval '24 hours'),0)::text AS covered_blocks_24h
        FROM scan_windows WHERE token_id=a.id AND complete AND end_time>=now()-interval '7 days'
      ) w ON true
      LEFT JOIN LATERAL (
        SELECT event_time AS latest_transfer FROM token_transfers
        WHERE token_id=a.id AND canonical AND event_time>=now()-interval '7 days'
        ORDER BY block_number DESC,log_index DESC LIMIT 1
      ) r ON true
      LEFT JOIN LATERAL (
        SELECT count(*)::int AS sampled_swap_transactions FROM (
          SELECT DISTINCT tx_hash FROM verified_swaps WHERE token_id=a.id AND canonical
            AND event_time>=now()-interval '7 days' LIMIT 3
        ) hits
      ) s ON true
      LEFT JOIN LATERAL (
        SELECT count(DISTINCT wallet)::int AS public_scopes FROM intelligence_cases WHERE token_id=a.id
      ) p ON true ORDER BY requested.contract`;
    const counts = (filter: (row: (typeof rows)[number]) => boolean) =>
      rows.filter(filter).length;
    const day = +clock.as_of - 86400000;
    const due = rows.filter(
      (row) =>
        row.status === "current" &&
        row.run_after &&
        row.run_after <= clock.as_of,
    );
    const productionOnly =
      await tx`SELECT contract FROM alpha_tokens WHERE chain_id='56' AND status='current'
      AND NOT(contract=ANY(${uniqueContracts}::text[])) ORDER BY contract`;
    const scopes =
      await tx`SELECT DISTINCT c.wallet,a.contract,a.symbol,a.status FROM intelligence_cases c
      JOIN alpha_tokens a ON a.id=c.token_id WHERE a.chain_id='56' ORDER BY a.contract,c.wallet`;
    return {
      asOf: clock.as_of,
      officialBscEntries: bsc.length,
      officialCurrentIdentities: bsc.filter((row) => row.offline === false)
        .length,
      currentUniqueContracts: current.length,
      offlineUniqueContracts: normalized.filter(
        (row) => row.status === "offline",
      ).length,
      unknownUniqueContracts: normalized.filter(
        (row) => row.status === "unknown",
      ).length,
      dbCurrentMatches: counts((row) => row.status === "current"),
      enabledScopes: counts(
        (row) => row.status === "current" && !!row.job_status,
      ),
      failedOrRetryingScopes: counts(
        (row) => row.job_status === "retry" || row.job_status === "failed",
      ),
      successfulCollection24h: counts(
        (row) => !!row.collected_at && +row.collected_at >= day,
      ),
      canonicalTransfer24h: counts(
        (row) => !!row.latest_transfer && +row.latest_transfer >= day,
      ),
      swapTriageContracts7d: counts(
        (row) => row.sampled_swap_transactions >= 3,
      ),
      anyCompleteWindow24h: counts((row) => row.windows_24h > 0),
      dueScopes: due.length,
      oldestDueAt:
        due.map((row) => row.run_after.toISOString()).sort()[0] ?? null,
      publicScoutContracts: counts((row) => row.public_scopes > 0),
      publicScopes: scopes,
      dbCurrentMissingFromOfficial: productionOnly.map((row) => row.contract),
      contracts: rows,
    };
  });
  console.log(
    JSON.stringify(
      {
        source: ALPHA_BASE + REGISTRY_PATH,
        responseSha256: createHash("sha256").update(response).digest("hex"),
        criteria: {
          collection:
            "Completed bounded window available during the trailing 24 hours",
          transfer: "At least one canonical observation timed within 24 hours",
          swap: "At least three distinct canonical swap transactions in seven days for triage only",
          windows:
            "Individual complete collector windows ending within 24 hours. Union describes actual block coverage. Sum can overcount overlap.",
          scout:
            "Counts published cases only. Scout also supports eligible wallets with recent canonical receipts.",
        },
        ...report,
      },
      null,
      2,
    ),
  );
} finally {
  await closeDb();
}

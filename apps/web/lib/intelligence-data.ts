import {
  evidenceAddress,
  evidenceHash,
  intelligenceChains,
  researchHash,
  runForensics,
  sharedReceiptEvidence,
  type PortfolioSnapshot,
  type ForensicBalance,
  type ForensicSwap,
  type ResearchTransfer,
  type ScoutMandate,
} from "@flownix/core";
import { jsonParam, sqlClient } from "@flownix/db";

export type ResearchScope = {
  chainId: (typeof intelligenceChains)[number];
  token: string;
  wallet: string;
};
export type Investigation = {
  format: "flownix-case/1";
  scope: ResearchScope;
  question: string;
  token: { name: string; symbol: string };
  window: { from: string; to: string };
  status: "open";
  generatedAt: string;
  potentialInterpretations: string[];
  alternativeExplanations: string[];
  missingEvidence: string[];
  transfers: ResearchTransfer[];
  balances: ForensicBalance[];
  forensics: ReturnType<typeof runForensics>;
};

export async function collectEvidence(
  scope: ResearchScope,
  tokenId: string,
  from: string,
  to: string,
  availableThrough = to,
) {
  const sql = sqlClient();
  const [rows, swaps, snapshots] = await Promise.all([
    // Sample around the focal wallet and its direct counterparties. Both queries
    // are bounded in time and result count, with wallet coverage preferred.
    sql`WITH focal AS MATERIALIZED (
          SELECT tx_hash, log_index, block_number, block_hash, event_time, available_at, from_address, to_address, raw_quantity, decimals, kind
          FROM token_transfers WHERE chain_id=${scope.chainId} AND token_id=${tokenId} AND canonical
          AND (from_address=${scope.wallet} OR to_address=${scope.wallet})
          AND event_time BETWEEN ${from} AND ${to} AND available_at<=${availableThrough}
          ORDER BY event_time DESC,block_number DESC,log_index DESC LIMIT 81
        ), peers AS (
          SELECT DISTINCT CASE WHEN from_address=${scope.wallet} THEN to_address ELSE from_address END AS addr FROM focal
          ORDER BY addr LIMIT 20
        ), nearby AS (
          SELECT e.tx_hash,e.log_index,e.block_number,e.block_hash,e.event_time,e.available_at,e.from_address,e.to_address,e.raw_quantity,e.decimals,e.kind
          FROM peers p CROSS JOIN LATERAL (
            SELECT tx_hash,log_index,block_number,block_hash,event_time,available_at,from_address,to_address,raw_quantity,decimals,kind
            FROM token_transfers WHERE chain_id=${scope.chainId} AND token_id=${tokenId} AND canonical
            AND from_address=p.addr AND to_address<>${scope.wallet}
            AND event_time BETWEEN ${from} AND ${to} AND available_at<=${availableThrough}
            ORDER BY event_time DESC,block_number DESC,log_index DESC LIMIT 6
          ) e WHERE p.addr<>${scope.wallet} AND p.addr<>'0x0000000000000000000000000000000000000000'
        )
        SELECT * FROM focal UNION ALL SELECT * FROM nearby`,
    sql`SELECT tx_hash,log_index,side,block_hash FROM verified_swaps
        WHERE chain_id=${scope.chainId} AND actor=${scope.wallet} AND token_id=${tokenId} AND canonical
        AND event_time BETWEEN ${from} AND ${to} AND available_at<=${availableThrough}
        ORDER BY event_time DESC, log_index DESC LIMIT 81`,
    sql`SELECT block_number,block_hash,block_time,raw_quantity,observed_at FROM wallet_balance_snapshots
        WHERE chain_id=${scope.chainId} AND token_id=${tokenId} AND address=${scope.wallet} AND canonical
        AND block_time BETWEEN ${from} AND ${to} AND observed_at<=${availableThrough}
        ORDER BY block_number DESC LIMIT 81`,
  ]);
  const transfers: ResearchTransfer[] = rows
    .map((row) => ({
      chainId: scope.chainId,
      transaction: row.tx_hash,
      logIndex: row.log_index,
      block: Number(row.block_number),
      blockHash: row.block_hash,
      time: row.event_time.toISOString(),
      from: row.from_address,
      to: row.to_address,
      raw: row.raw_quantity,
      decimals: row.decimals,
      classification: (["mint", "burn", "self_transfer"].includes(row.kind)
        ? row.kind
        : "transfer") as ResearchTransfer["classification"],
    }))
    .sort((a, b) => a.block - b.block || a.logIndex - b.logIndex);
  return {
    transfers,
    swaps: swaps.slice(0, 80).map((row): ForensicSwap => ({
      chainId: scope.chainId,
      transaction: row.tx_hash,
      logIndex: row.log_index,
      side: row.side,
      blockHash: row.block_hash,
    })),
    balances: snapshots.slice(0, 80).map((row): ForensicBalance => ({
      block: Number(row.block_number),
      blockHash: row.block_hash,
      time: row.block_time.toISOString(),
      raw: row.raw_quantity,
    })),
    lastCollectedAt:
      [
        ...rows.map((row) => row.available_at.toISOString()),
        ...snapshots.map((row) => row.observed_at.toISOString()),
      ]
        .sort()
        .at(-1) ?? null,
    truncated:
      rows.length >= 81 || swaps.length === 81 || snapshots.length === 81,
  };
}

export async function alphaIdentity(
  scope: Pick<ResearchScope, "chainId" | "token">,
) {
  const [row] =
    await sqlClient()`SELECT id,symbol,name,status,last_seen FROM alpha_tokens
    WHERE chain_id=${scope.chainId} AND contract=${scope.token}`;
  return row;
}

export async function publishCase(
  scope: ResearchScope,
  question: string,
  windowHours: number,
  observedThrough = new Date(),
) {
  const token = await alphaIdentity(scope);
  if (!token) return null;
  const to = observedThrough.toISOString();
  const from = new Date(Date.parse(to) - windowHours * 3_600_000).toISOString();
  const evidence = await collectEvidence(scope, token.id, from, to);
  if (!evidence.transfers.length && !evidence.balances.length) return null;
  const document: Investigation = {
    format: "flownix-case/1",
    scope,
    question,
    token: { name: token.name, symbol: token.symbol },
    window: { from, to },
    status: "open",
    generatedAt: to,
    potentialInterpretations: evidence.transfers.some(
      (row) => row.from === scope.wallet && row.to !== scope.wallet,
    )
      ? [
          "An outgoing log establishes a contract-level transfer. It leaves the economic purpose unresolved.",
        ]
      : [],
    alternativeExplanations: [
      "A balance increase can result from a transfer, purchase, mint or distribution.",
    ],
    missingEvidence: [
      "Complete wallet history and wallet-owner attribution are unavailable.",
    ],
    transfers: evidence.transfers,
    balances: evidence.balances,
    forensics: runForensics({ ...scope, ...evidence, from, to }, to),
  };
  const id = await researchHash(document);
  await sqlClient()`INSERT INTO intelligence_cases(id,token_id,wallet,document,generated_at)
    VALUES(${id},${token.id},${scope.wallet},${jsonParam(document)},${to}) ON CONFLICT DO NOTHING`;
  return { id, document };
}

export async function publicCase(id: string) {
  if (!evidenceHash.safeParse(id).success) return null;
  const [row] =
    await sqlClient()`SELECT id, document FROM intelligence_cases WHERE id=${id}`;
  return row
    ? { id: row.id as string, document: row.document as Investigation }
    : null;
}

export async function publicCases(limit: number, offset: number) {
  const rows =
    await sqlClient()`SELECT id,document->'scope' AS scope,document->'token' AS token,
    document->>'question' AS question,generated_at FROM intelligence_cases
    ORDER BY generated_at DESC,id DESC OFFSET ${offset} LIMIT ${limit}`;
  return rows;
}

export async function scoutResults(
  configuration: ScoutMandate,
  publicOnly: boolean,
) {
  const token = await alphaIdentity(configuration);
  if (!token) return null;
  if (publicOnly) {
    const [eligibility] = await sqlClient()`SELECT
      EXISTS (SELECT 1 FROM intelligence_cases WHERE token_id=${token.id} AND wallet=${configuration.wallet})
      OR (${configuration.chainId === "56" && token.status === "current"} AND EXISTS (
        SELECT 1 FROM token_transfers WHERE chain_id='56' AND token_id=${token.id} AND canonical
        AND event_time>=now()-interval '7 days' AND available_at<=now()
        AND (from_address=${configuration.wallet} OR to_address=${configuration.wallet})
      )) AS eligible`;
    if (!eligibility?.eligible) return null;
  }
  const to = new Date().toISOString();
  const from = new Date(
    Date.parse(to) - configuration.windowHours * 3_600_000,
  ).toISOString();
  const scope = {
    chainId: configuration.chainId,
    token: configuration.token,
    wallet: configuration.wallet,
  };
  const evidence = await collectEvidence(scope, token.id, from, to);
  const walletTransfers = evidence.transfers.filter(
    (row) =>
      (row.to === scope.wallet || row.from === scope.wallet) &&
      BigInt(row.raw) >= BigInt(configuration.minimumRaw),
  );
  const sharedReceiptObservations = sharedReceiptEvidence(
    evidence.transfers,
    scope.wallet,
  );
  const [collection] = await sqlClient()`SELECT
    max(w.available_at) AS collected_at, max(w.end_time) AS covered_through,
    coalesce(bool_or(w.start_time<=${from} AND w.end_time>=${to}), false) AS covers_window,
    (SELECT status FROM worker_jobs WHERE key='scan:'||${token.id}) AS job_status
    FROM scan_windows w WHERE w.token_id=${token.id} AND w.complete AND w.available_at<=${to}`;
  const coveredThrough = collection.covered_through?.toISOString() ?? null;
  const staleBefore = new Date(
    Math.max(Date.parse(from), Date.parse(to) - 13 * 3600000),
  ).toISOString();
  const collectionStatus =
    token.status !== "current" || !collection.job_status
      ? "unsupported"
      : ["retry", "failed"].includes(collection.job_status)
        ? "failed"
        : !coveredThrough || coveredThrough < staleBefore
          ? "stale"
          : "recent";
  const coverage =
    collection.covers_window && !evidence.truncated ? "complete" : "partial";
  return {
    scope,
    window: { from, to },
    generatedAt: to,
    coverage,
    collectionStatus,
    coveredThrough,
    source: "Flownix canonical Alpha transfer, swap and balance observations",
    lastSuccessfulUpdate: collection.collected_at?.toISOString() ?? null,
    mode: "on_demand",
    monitoring: "on_demand",
    transfers: walletTransfers,
    sharedReceiptObservations,
    forensics: runForensics({ ...scope, ...evidence, from, to }, to),
  };
}

export async function recentScoutOpportunities() {
  return sqlClient()`SELECT a.symbol,a.contract,r.to_address AS wallet,r.tx_hash AS transaction,r.event_time,r.available_at,r.raw_quantity::text AS raw,r.decimals,r.log_index AS "logIndex"
    FROM alpha_tokens a CROSS JOIN LATERAL (
      SELECT to_address,from_address,tx_hash,event_time,available_at,raw_quantity,decimals,kind,log_index FROM token_transfers
      WHERE token_id=a.id AND canonical AND available_at<=now() ORDER BY block_number DESC,log_index DESC LIMIT 4
    ) r WHERE a.chain_id='56' AND a.status='current' AND r.kind='unknown_transfer'
      AND r.to_address<>r.from_address AND r.event_time>=now()-interval '7 days'
    ORDER BY r.event_time DESC, a.contract LIMIT 8`;
}

export async function portfolioRows(address: string, publicOnly: boolean) {
  if (!evidenceAddress.safeParse(address).success) return [];
  const rows = await sqlClient()`SELECT DISTINCT ON (chain_id) snapshot
    FROM intelligence_portfolios WHERE wallet=${address} AND (${!publicOnly} OR published_at IS NOT NULL)
    ORDER BY chain_id,captured_at DESC`;
  return rows
    .map((row) => row.snapshot as PortfolioSnapshot)
    .sort(
      (left, right) =>
        intelligenceChains.indexOf(left.chainId) -
        intelligenceChains.indexOf(right.chainId),
    );
}

export async function savePortfolio(
  snapshot: PortfolioSnapshot,
  publish: boolean,
) {
  if (!snapshot.block) return;
  await sqlClient()`INSERT INTO intelligence_portfolios(chain_id,wallet,block_number,block_hash,captured_at,snapshot,published_at)
    VALUES(${snapshot.chainId},${snapshot.wallet},${snapshot.block.number},${snapshot.block.hash},${snapshot.capturedAt},
      ${jsonParam(snapshot)},CASE WHEN ${publish} THEN now() END)
    ON CONFLICT(chain_id,wallet,block_hash) DO UPDATE SET
      published_at=coalesce(intelligence_portfolios.published_at,excluded.published_at)`;
}

export async function tokenCatalog(
  chainId: string,
  limit: number,
  offset: number,
) {
  return sqlClient()`SELECT chain_id AS "chainId",contract,name,symbol,status,last_seen AS "lastSeen",
    'Binance Alpha registry' AS source FROM alpha_tokens
    WHERE chain_id=${chainId} ORDER BY contract LIMIT ${limit} OFFSET ${offset}`;
}

export async function setOwnerWalletMonitor(
  scope: ResearchScope,
  active: boolean,
) {
  const token = await alphaIdentity(scope);
  if (!token || (active && token.status !== "current")) return null;
  return sqlClient().begin(async (tx) => {
    // Owner additions are separately bounded. The existing worker independently
    // caps monitored wallets for a token and enforces collection budgets.
    await tx`SELECT pg_advisory_xact_lock(726096)`;
    if (!active) {
      await tx`UPDATE wallet_monitoring SET active=false
        WHERE token_id=${token.id} AND chain_id=${scope.chainId} AND address=${scope.wallet} AND added_by='owner'`;
      return { active: false };
    }
    const [current] = await tx`SELECT active,added_by FROM wallet_monitoring
      WHERE token_id=${token.id} AND chain_id=${scope.chainId} AND address=${scope.wallet}`;
    if (current?.active) return { active: true };
    const [count] =
      await tx`SELECT count(*) FILTER(WHERE added_by='owner')::int total,
      count(*) FILTER(WHERE token_id=${token.id})::int token_wallets FROM wallet_monitoring WHERE active`;
    if (count.total >= 50 || (!current?.active && count.token_wallets >= 20))
      return { active: false, limited: true };
    await tx`INSERT INTO wallet_monitoring(token_id,chain_id,address,reason,added_by)
      VALUES(${token.id},${scope.chainId},${scope.wallet},'Owner selected in Wallet Detective','owner')
      ON CONFLICT(token_id,chain_id,address) DO UPDATE SET active=true,added_by='owner',reason=excluded.reason`;
    return { active: true };
  });
}

export async function caseFollowUp(
  investigation: { id: string; document: Investigation },
  now = new Date(),
) {
  const { scope, window } = investigation.document;
  const from = window.to;
  const to = new Date(Date.parse(from) + 24 * 3_600_000).toISOString();
  const generatedAt = now.toISOString();
  if (generatedAt < to)
    return {
      from,
      to,
      generatedAt,
      status: "awaiting_window" as const,
      transfers: [],
      balances: [],
      receiptComparison: null,
      forensicResults: [],
    };
  const sql = sqlClient();
  const [source] =
    await sql`SELECT token_id FROM intelligence_cases WHERE id=${investigation.id}`;
  if (!source) return null;
  // Window membership is based on the later event time. Availability can be
  // later than the window if a delayed recovery supplied the event.
  const evidence = await collectEvidence(
    scope,
    source.token_id,
    from,
    to,
    generatedAt,
  );
  const later = evidence.transfers.filter((row) => row.time > from);
  const transfers = later.filter(
    (row) => row.from === scope.wallet || row.to === scope.wallet,
  );
  const originalFrom = new Date(
    Math.max(Date.parse(window.from), Date.parse(from) - 24 * 3_600_000),
  ).toISOString();
  const earlier = sharedReceiptEvidence(
    investigation.document.transfers.filter(
      (row) => row.time >= originalFrom && row.time <= from,
    ),
    scope.wallet,
  );
  const laterReceipts = sharedReceiptEvidence(later, scope.wallet);
  const repeatedSources = [
    ...new Set(earlier.map((item) => item.source)),
  ].filter((source) => laterReceipts.some((item) => item.source === source));
  return {
    from,
    to,
    generatedAt,
    status:
      transfers.length || evidence.balances.length
        ? ("observed_in_partial_coverage" as const)
        : ("insufficient_data" as const),
    transfers,
    balances: evidence.balances,
    receiptComparison: {
      originalFrom,
      originalThrough: from,
      comparableDuration:
        Date.parse(from) - Date.parse(originalFrom) === 24 * 3_600_000,
      coverage: "partial" as const,
      earlier,
      later: laterReceipts,
      repeatedSources,
    },
    forensicResults: runForensics(
      {
        ...scope,
        ...evidence,
        transfers: later,
        from,
        to,
      },
      generatedAt,
    ),
  };
}

export async function publishWalletSnapshots(wallet: string) {
  const sql = sqlClient();
  const rows = await sql`WITH latest AS (
    SELECT DISTINCT ON(chain_id) chain_id,block_hash FROM intelligence_portfolios
    WHERE wallet=${wallet} ORDER BY chain_id,captured_at DESC,block_number DESC
  )
  UPDATE intelligence_portfolios p SET published_at=coalesce(p.published_at,now())
  FROM latest WHERE p.wallet=${wallet} AND p.chain_id=latest.chain_id AND p.block_hash=latest.block_hash
  RETURNING p.chain_id`;
  return rows.map((row) => row.chain_id as string);
}

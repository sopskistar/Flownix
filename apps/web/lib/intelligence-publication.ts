import {
  caseAttestation,
  caseRegistrationData,
  confirmAttestation,
  evidenceAddress,
  evidenceHash,
  decodeRegistryEvent,
  registryEventTopics,
  validateRegistry,
  findingAttestation,
  findingData,
  mandateTransaction,
  officialAgentId,
  portfolioRpc,
  researchDocument,
  researchHash,
  scoutMandate,
  withRequestPolicy,
  type ConfirmedAttestation,
} from "@flownix/core";
import {
  jsonParam,
  sqlClient,
  workerRequestPolicy,
  type DbTransaction,
} from "@flownix/db";
import { z } from "zod";
import { publicCase, scoutResults } from "./intelligence-data";
import { reviewAgenticFee } from "./agentic-fee-review";

export const mandateEnvelope = z
  .object({
    type: z.literal("mandate"),
    action: z.enum(["mandate_create", "mandate_update", "mandate_deactivate"]),
    reference: evidenceHash,
    version: z.number().int().min(1).max(0x7fffffff),
    document: scoutMandate,
  })
  .strict();
export const publicationInput = z.discriminatedUnion("type", [
  z
    .object({ type: z.literal("research"), document: researchDocument })
    .strict(),
  mandateEnvelope,
  z
    .object({
      type: z.literal("case"),
      caseId: evidenceHash,
      author: evidenceAddress,
    })
    .strict(),
]);
type Publication = z.infer<typeof publicationInput>;
export type ScoutMandateReview = {
  sender: string;
  recipient: string;
  researchChainId: string;
  token: string;
  wallet: string;
  windowHours: number;
  minimumRaw: string;
  selector: string;
  reference: string;
  commitment: string;
  mandateId: string;
};

function scoutMandateReview(
  input: Publication,
  prepared: { hash: string; id: string; data: string },
  registry: string,
): ScoutMandateReview | null {
  if (input.type !== "mandate" || input.action !== "mandate_create")
    return null;
  const { author, chainId, token, wallet, windowHours, minimumRaw } =
    input.document;
  return {
    sender: author,
    recipient: registry,
    researchChainId: chainId,
    token,
    wallet,
    windowHours,
    minimumRaw,
    selector: prepared.data.slice(0, 10),
    reference: input.reference,
    commitment: prepared.hash,
    mandateId: prepared.id,
  };
}

export function configuredRegistry() {
  const parsed = evidenceAddress.safeParse(
    process.env.INTELLIGENCE_REGISTRY?.toLowerCase(),
  );
  return parsed.success && parsed.data !== "0x" + "0".repeat(40)
    ? parsed.data
    : null;
}

async function prepare(input: Publication) {
  const hash =
    input.type === "case" ? input.caseId : await researchHash(input.document);
  const registry = configuredRegistry();
  const sql = sqlClient();
  if (input.type === "case") {
    if (!(await publicCase(input.caseId))) return null;
    return {
      hash,
      registry,
      id: input.caseId,
      data: caseRegistrationData(input.caseId),
      expectation: caseAttestation(input.caseId, input.author),
      preview: null,
    };
  }
  if (input.type === "research") {
    const document = input.document;
    const investigation = await publicCase(document.caseId);
    if (
      !investigation ||
      document.evidence.some(
        (item) => item.chainId !== investigation.document.scope.chainId,
      )
    )
      return null;
    const references = new Set(
      investigation.document.forensics
        .flatMap((check) => check.evidence)
        .concat(investigation.document.transfers)
        .map((row) => `${row.transaction}:${row.logIndex}`),
    );
    for (const item of document.evidence) {
      if (references.has(`${item.transaction}:${item.logIndex}`)) continue;
      const [found] =
        await sql`SELECT 1 FROM intelligence_cases c JOIN token_transfers e ON e.token_id=c.token_id
        WHERE c.id=${document.caseId} AND e.chain_id=${item.chainId} AND e.tx_hash=${item.transaction}
        AND e.log_index=${item.logIndex} AND e.canonical AND (e.from_address=c.wallet OR e.to_address=c.wallet)`;
      if (!found) return null;
    }
    if (document.kind !== "finding") {
      const [target] =
        await sql`SELECT d.case_id,d.document->>'kind' kind,a.author FROM intelligence_documents d
        JOIN intelligence_attestations a USING(registry,tx_hash,log_index)
        WHERE a.canonical AND d.registry=${registry} AND d.hash=${document.kind === "review" ? document.target : document.previous}`;
      const author =
        document.kind === "review" ? document.targetAuthor : document.author;
      if (
        target?.case_id !== document.caseId ||
        target.kind === "review" ||
        target.author !== author
      )
        return null;
    }
    return {
      hash,
      registry,
      id: document.caseId,
      data: findingData(document, hash),
      expectation: findingAttestation(document, hash),
      preview: null,
    };
  }
  const preview = await scoutResults(
    input.document,
    input.action !== "mandate_deactivate",
  );
  if (!preview || (input.version === 1) !== (input.action === "mandate_create"))
    return null;
  if (input.version > 1) {
    const [previous] =
      await sql`SELECT a.author,a.commitment,m.active FROM intelligence_mandates m
      JOIN intelligence_attestations a USING(registry,tx_hash,log_index)
      WHERE a.canonical AND m.registry=${registry} AND m.id=${input.reference} AND m.version=${input.version - 1}`;
    if (
      !previous?.active ||
      previous.author !== input.document.author ||
      (input.action === "mandate_deactivate" && previous.commitment !== hash)
    )
      return null;
  }
  const mandate = mandateTransaction({
    action: input.action,
    author: input.document.author,
    reference: input.reference,
    commitment: hash,
    version: input.version,
  });
  return { hash, registry, ...mandate, preview };
}

export async function publicationPreview(input: Publication) {
  const prepared = await prepare(input);
  if (!prepared) return null;
  const { hash, registry, id, data, preview } = prepared;
  const transaction =
    verifiedRegistryConfiguration() && registry
      ? { chainId: 56, to: registry, value: "0x0", data }
      : null;
  return {
    hash,
    id,
    agentId: officialAgentId,
    preview,
    transaction,
    mandateReview: transaction
      ? scoutMandateReview(input, prepared, transaction.to)
      : null,
    authorization: "external_explicit_confirmation_required",
  };
}

export function verifiedRegistryConfiguration() {
  const registry = configuredRegistry();
  const url = process.env.INTELLIGENCE_BSC_RPC_URL;
  const runtime = evidenceHash.safeParse(
    process.env.INTELLIGENCE_REGISTRY_RUNTIME_SHA256?.toLowerCase(),
  );
  return registry && url && runtime.success
    ? { registry, url, runtime: runtime.data }
    : null;
}

export function pilotAvailable() {
  return (
    process.env.INTELLIGENCE_AGENT_ID_PILOT === "true" &&
    !!verifiedRegistryConfiguration()
  );
}

export async function publicationFeeReview(input: Publication) {
  const configuration = verifiedRegistryConfiguration();
  const primary = process.env.INTELLIGENCE_BSC_FEE_PRIMARY_RPC_URL;
  const secondary = process.env.INTELLIGENCE_BSC_FEE_SECONDARY_RPC_URL;
  if (
    !configuration ||
    !primary ||
    !secondary ||
    !/^https:\/\//.test(primary) ||
    !/^https:\/\//.test(secondary) ||
    new URL(primary).hostname === new URL(secondary).hostname
  )
    return { status: "unavailable" } as const;
  const prepared = await prepare(input);
  if (!prepared) return null;
  const { registry, runtime } = configuration;
  const feeReview = await withRequestPolicy(workerRequestPolicy(), () =>
    reviewAgenticFee({
      providers: [portfolioRpc("56", primary), portfolioRpc("56", secondary)],
      registry,
      runtime,
      author: prepared.expectation.author,
      transaction: {
        chainId: 56,
        to: registry,
        value: "0x0",
        data: prepared.data,
      },
      expectedData: prepared.data,
      expectedReturn:
        input.type === "mandate" && input.action === "mandate_create"
          ? prepared.id
          : "0x",
    }),
  );
  return { ...feeReview, commitment: prepared.hash };
}

export async function prepareAgenticPilot(input: Publication) {
  return withRequestPolicy(workerRequestPolicy(), () =>
    preparePilotWithPolicy(input),
  );
}

async function preparePilotWithPolicy(input: Publication) {
  const configuration = verifiedRegistryConfiguration();
  if (!configuration || !pilotAvailable()) throw Error("PILOT_DISABLED");
  const prepared = await prepare(input);
  if (!prepared) return null;
  const provider = portfolioRpc("56", configuration.url);
  const block = (await provider.head()) - 20;
  const author = prepared.expectation.author;
  const [ownership] = await Promise.all([
    provider.callWord(
      officialAgentId,
      "0x70a08231" + author.slice(2).padStart(64, "0"),
      block,
    ),
    validateRegistry(
      provider,
      configuration.registry,
      block,
      configuration.runtime,
    ),
  ]);
  if (BigInt(ownership.data) === 0n) throw Error("AGENT_ID_REQUIRED");
  return {
    id: prepared.id,
    hash: prepared.hash,
    author,
    block,
    registry: configuration.registry,
    action: prepared.expectation.action,
    mandateReview: scoutMandateReview(input, prepared, configuration.registry),
    previewCommand: `baw contract-call preview --binanceChainId 56 --from ${author} --to ${configuration.registry} --value 0 --inputData ${prepared.data} --json`,
  };
}

async function persistAttestation(
  tx: DbTransaction,
  proof: ConfirmedAttestation,
) {
  await tx`INSERT INTO intelligence_attestations(registry,tx_hash,log_index,block_number,block_hash,block_time,author,action,subject,commitment)
    VALUES(${proof.registry},${proof.transaction},${proof.logIndex},${proof.blockNumber},${proof.blockHash},${proof.blockTime},
      ${proof.author},${proof.action},${proof.subject},${proof.commitment}) ON CONFLICT DO NOTHING`;
  const [stored] =
    await tx`SELECT block_hash,author,action,subject,commitment FROM intelligence_attestations
    WHERE registry=${proof.registry} AND tx_hash=${proof.transaction} AND log_index=${proof.logIndex}`;
  if (
    stored?.block_hash !== proof.blockHash ||
    stored.author !== proof.author ||
    stored.action !== proof.action ||
    stored.subject !== proof.subject ||
    stored.commitment !== proof.commitment
  )
    throw Error("INDEXED_EVENT_CONFLICT");
  await tx`UPDATE intelligence_attestations SET canonical=true,canonical_checked_at=now()
    WHERE registry=${proof.registry} AND tx_hash=${proof.transaction} AND log_index=${proof.logIndex}
    AND NOT canonical`;
}

export async function syncRegistryWindow(from: number, to: number) {
  return withRequestPolicy(workerRequestPolicy(), () =>
    syncRegistryWithPolicy(from, to),
  );
}

async function syncRegistryWithPolicy(from: number, to: number) {
  const { registry, url, runtime } = verifiedRegistryConfiguration() ?? {};
  if (!registry || !url || !runtime) throw Error("REGISTRY_UNAVAILABLE");
  if (
    !Number.isSafeInteger(from) ||
    !Number.isSafeInteger(to) ||
    from < 1 ||
    to < from ||
    to - from > 999
  )
    throw Error("INVALID_INDEX_WINDOW");
  const provider = portfolioRpc("56", url);
  if (to > (await provider.head()) - 20) throw Error("CONFIRMATIONS_PENDING");
  await validateRegistry(provider, registry, to, runtime);
  const logResult = await provider.eventLogs(registry, from, to, [
    registryEventTopics(),
  ]);
  if (logResult.data.length > 50) throw Error("SPLIT_INDEX_WINDOW");
  const complete: ConfirmedAttestation[] = [];
  for (const log of logResult.data) {
    if (log.removed || log.address.toLowerCase() !== registry) continue;
    const expected = decodeRegistryEvent(
      log.topics.map((topic) => topic.toLowerCase()),
      log.data.toLowerCase(),
    );
    if (!expected) throw Error("UNKNOWN_REGISTRY_EVENT");
    const proof = await confirmAttestation(
      provider,
      registry,
      log.transactionHash.toLowerCase(),
      expected,
    );
    if (proof.logIndex !== Number(BigInt(log.logIndex)))
      throw Error("ATTESTATION_EVENT_MISMATCH");
    complete.push(proof);
  }
  const sql = sqlClient();
  const previouslyIndexed =
    await sql`SELECT DISTINCT block_number,block_hash FROM intelligence_attestations
    WHERE registry=${registry} AND canonical AND block_number BETWEEN ${from} AND ${to} LIMIT 51`;
  if (previouslyIndexed.length > 50) throw Error("SPLIT_INDEX_WINDOW");
  const observedBlocks = new Map(
    complete.map((proof) => [proof.blockNumber, proof.blockHash]),
  );
  const orphaned = [];
  for (const previous of previouslyIndexed) {
    const number = Number(previous.block_number);
    const hash =
      observedBlocks.get(number) ??
      (await provider.block(number)).data.hash.toLowerCase();
    if (hash !== previous.block_hash)
      orphaned.push({ number, hash: previous.block_hash });
  }
  // Preserve documents and original receipts when a previously indexed block is replaced.
  for (const block of orphaned)
    await sql`UPDATE intelligence_attestations SET canonical=false,canonical_checked_at=now()
      WHERE registry=${registry} AND block_number=${block.number} AND block_hash=${block.hash}`;
  await sql.begin(async (tx) => {
    for (const proof of complete) await persistAttestation(tx, proof);
  });
  return {
    from,
    to,
    confirmedEvents: complete.length,
    orphanedBlocks: orphaned.length,
  };
}

export async function indexPublication(
  input: Publication,
  transaction: string,
) {
  const configuration = verifiedRegistryConfiguration();
  if (!configuration) throw Error("REGISTRY_UNAVAILABLE");
  const prepared = await prepare(input);
  if (!prepared?.registry) return null;
  const registry = prepared.registry;
  const rpc = portfolioRpc("56", configuration.url);
  const proof = await withRequestPolicy(workerRequestPolicy(), async () => {
    const confirmed = await confirmAttestation(
      rpc,
      registry,
      transaction,
      prepared.expectation,
    );
    await validateRegistry(
      rpc,
      registry,
      confirmed.blockNumber,
      configuration.runtime,
    );
    return confirmed;
  });
  const sql = sqlClient();
  await sql.begin(async (tx) => {
    await persistAttestation(tx, proof);
    if (input.type === "research") {
      const document = input.document;
      await tx`INSERT INTO intelligence_documents(registry,hash,case_id,previous,target,document,tx_hash,log_index)
        VALUES(${proof.registry},${prepared.hash},${document.caseId},${document.kind === "correction" ? document.previous : null},
          ${document.kind === "review" ? document.target : null},${jsonParam(document)},${transaction},${proof.logIndex})
        ON CONFLICT(registry,hash) DO NOTHING`;
      const [record] =
        await tx`SELECT tx_hash,log_index FROM intelligence_documents
        WHERE registry=${proof.registry} AND hash=${prepared.hash}`;
      if (
        record?.tx_hash !== transaction ||
        record.log_index !== proof.logIndex
      )
        throw Error("DOCUMENT_CONFLICT");
    }
    if (input.type === "mandate") {
      await tx`INSERT INTO intelligence_mandates(registry,id,version,active,configuration,tx_hash,log_index)
        VALUES(${proof.registry},${prepared.id},${input.version},${input.action !== "mandate_deactivate"},
          ${jsonParam(input.document)},${transaction},${proof.logIndex}) ON CONFLICT(registry,id,version) DO NOTHING`;
      const [record] =
        await tx`SELECT tx_hash,log_index FROM intelligence_mandates
        WHERE registry=${proof.registry} AND id=${prepared.id} AND version=${input.version}`;
      if (
        record?.tx_hash !== transaction ||
        record.log_index !== proof.logIndex
      )
        throw Error("MANDATE_CONFLICT");
    }
  });
  return {
    proof,
    hash: prepared.hash,
    id: prepared.id,
    results: proof.action === "mandate_deactivate" ? null : prepared.preview,
  };
}

export async function findingsForCase(
  caseId: string,
  limit: number,
  offset: number,
) {
  const registry = configuredRegistry();
  if (!registry) return [];
  return sqlClient()`SELECT d.hash,d.document,d.previous,d.target,a.tx_hash,a.block_time,a.author
    FROM intelligence_documents d JOIN intelligence_attestations a USING(registry,tx_hash,log_index)
    WHERE a.canonical AND d.registry=${registry} AND d.case_id=${caseId}
    ORDER BY a.block_number DESC, a.log_index DESC LIMIT ${limit} OFFSET ${offset}`;
}

export async function verifyResearch(hash: string) {
  const registry = configuredRegistry();
  if (!registry) return null;
  const sql = sqlClient();
  const [record] =
    await sql`SELECT a.registry,a.tx_hash,a.log_index,a.block_number,a.block_hash,a.block_time,
    a.author,a.action,a.commitment,a.canonical,d.document,d.previous,d.target
    FROM intelligence_attestations a LEFT JOIN intelligence_documents d USING(registry,tx_hash,log_index)
    WHERE a.registry=${registry} AND a.commitment=${hash} AND a.action IN ('finding','correction','review')
    ORDER BY a.canonical DESC,(d.document IS NOT NULL) DESC,a.block_number DESC,a.log_index DESC LIMIT 1`;
  if (!record) return null;
  const history =
    await sql`SELECT d.hash,d.previous,d.target,a.author,a.tx_hash,a.block_time,a.action
    FROM intelligence_documents d JOIN intelligence_attestations a USING(registry,tx_hash,log_index)
    WHERE a.canonical AND d.registry=${registry} AND (d.target=${hash} OR d.previous=${hash})
    ORDER BY a.block_number DESC,a.log_index DESC LIMIT 50`;
  const calculatedHash = record.document
    ? await researchHash(record.document)
    : null;
  return {
    record,
    history,
    calculatedHash,
    integrity: !record.canonical
      ? "orphaned_commitment"
      : !calculatedHash
        ? "content_unavailable"
        : calculatedHash === record.commitment
          ? "matched_indexed_commitment"
          : "hash_mismatch",
  };
}

export async function publicMandates(
  limit: number,
  offset: number,
  id?: string,
) {
  const registry = configuredRegistry();
  if (!registry) return [];
  const sql = sqlClient();
  return sql`SELECT m.id,m.version,
    CASE WHEN ${!!id} THEN m.active ELSE m.active AND latest.tx_hash=m.tx_hash END AS active,
    CASE WHEN latest.action='mandate_deactivate' THEN 'deactivated'
      WHEN latest.tx_hash<>m.tx_hash THEN 'configuration_pending' ELSE 'on_demand' END AS service_status,
    m.configuration,a.tx_hash,a.block_time,a.author
    FROM intelligence_mandates m JOIN intelligence_attestations a USING(registry,tx_hash,log_index)
    JOIN LATERAL (
      SELECT tx_hash,action FROM intelligence_attestations
      WHERE registry=m.registry AND subject=m.id AND canonical
      AND action IN ('mandate_create','mandate_update','mandate_deactivate')
      ORDER BY block_number DESC,log_index DESC LIMIT 1
    ) latest ON true
    WHERE a.canonical AND m.registry=${registry} AND (${id ?? null}::text IS NULL OR m.id=${id ?? null})
    AND (${!!id} OR NOT EXISTS(SELECT 1 FROM intelligence_mandates newer
      JOIN intelligence_attestations newer_event USING(registry,tx_hash,log_index)
      WHERE newer_event.canonical AND newer.registry=m.registry AND newer.id=m.id AND newer.version>m.version))
    ORDER BY a.block_number DESC,a.log_index DESC LIMIT ${limit} OFFSET ${offset}`;
}

export function participantSummary(registry: string) {
  return sqlClient()`SELECT author,count(DISTINCT tx_hash)::int AS transactions,
    count(*) FILTER(WHERE action='mandate_create')::int AS mandates_created,
    count(*) FILTER(WHERE action IN ('finding','correction'))::int AS findings_published,
    count(*) FILTER(WHERE action='review')::int AS reviews_submitted,
    (array_agg(tx_hash ORDER BY block_number DESC,log_index DESC))[1] AS latest_transaction
    FROM intelligence_attestations WHERE canonical AND registry=${registry}
    AND block_time>='2026-11-18 08:00:00+00' AND block_time<'2026-12-09 08:00:00+00'
    GROUP BY author ORDER BY transactions DESC,author LIMIT 500`;
}

export type { ConfirmedAttestation };

import { keccak_256 } from "@noble/hashes/sha3.js";
import { z } from "zod";
import { EvmProvider } from "./evm";
import {
  evidenceAddress,
  evidenceHash,
  reviewKinds,
  type ResearchDocument,
} from "./research-proof";

export const officialAgentId = "0x60b9262456de011f7d15a54cdd8c48baaa8b022f";
const zeroWord = "0".repeat(64);
const keccak = (bytes: Uint8Array) =>
  Buffer.from(keccak_256(bytes)).toString("hex");
const signatureHash = (signature: string) =>
  keccak(new TextEncoder().encode(signature));
const word = (input: string) => input.slice(2).padStart(64, "0");
const registryKey = (author: string, hash: string) =>
  "0x" + keccak(Buffer.from(word(author) + word(hash), "hex"));
const signatures = {
  finding: "FindingPublished(bytes32,address,bytes32,bytes32)",
  review: "FindingReviewed(bytes32,address,bytes32,uint8)",
  mandate: "MandateVersion(bytes32,address,bytes32,uint32,bool)",
  case: "CaseRegistered(bytes32,address)",
};
const topic = (signature: string) => "0x" + signatureHash(signature);
const calldata = (signature: string, ...args: string[]) =>
  "0x" + signatureHash(signature).slice(0, 8) + args.map(word).join("");
export const caseRegistrationData = (caseId: string) =>
  calldata("registerCase(bytes32)", evidenceHash.parse(caseId));
export function findingData(document: ResearchDocument, hash: string) {
  if (document.kind === "finding")
    return calldata("submitFinding(bytes32,bytes32)", document.caseId, hash);
  if (document.kind === "correction")
    return calldata(
      "correctFinding(bytes32,bytes32)",
      registryKey(document.author, document.previous),
      hash,
    );
  const kind = reviewKinds.indexOf(document.reviewKind);
  return calldata(
    "reviewFinding(bytes32,bytes32,uint8)",
    registryKey(document.targetAuthor, document.target),
    hash,
    "0x" + kind.toString(16),
  );
}

type ResearchAction =
  | "finding"
  | "correction"
  | "review"
  | "case"
  | "mandate_create"
  | "mandate_update"
  | "mandate_deactivate";
export type ExpectedAttestation = {
  action: ResearchAction;
  author: string;
  subject: string;
  commitment: string;
  topics: string[];
  data: string;
};

export const findingAttestation = (
  document: ResearchDocument,
  hash: string,
): ExpectedAttestation => {
  const authorTopic = "0x" + word(document.author);
  if (document.kind === "review") {
    return {
      action: "review",
      author: document.author,
      subject: registryKey(document.targetAuthor, document.target),
      commitment: hash,
      topics: [
        topic(signatures.review),
        hash,
        authorTopic,
        registryKey(document.targetAuthor, document.target),
      ],
      data:
        "0x" +
        reviewKinds.indexOf(document.reviewKind).toString(16).padStart(64, "0"),
    };
  }
  return {
    action: document.kind,
    author: document.author,
    subject: document.caseId,
    commitment: hash,
    topics: [topic(signatures.finding), hash, authorTopic, document.caseId],
    data:
      "0x" +
      (document.kind === "correction"
        ? word(registryKey(document.author, document.previous))
        : zeroWord),
  };
};

export function mandateTransaction(input: {
  action: "mandate_create" | "mandate_update" | "mandate_deactivate";
  author: string;
  reference: string;
  commitment: string;
  version: number;
}) {
  const author = evidenceAddress.parse(input.author);
  const reference = evidenceHash.parse(input.reference);
  const commitment = evidenceHash.parse(input.commitment);
  const version = z.number().int().min(1).max(0x7fffffff).parse(input.version);
  const create = input.action === "mandate_create";
  const deactivate = input.action === "mandate_deactivate";
  if ((version === 1) !== create) throw Error("INVALID_MANDATE_VERSION");
  const id = create ? registryKey(author, reference) : reference;
  const selector = create
    ? "createMandate(bytes32,bytes32)"
    : deactivate
      ? "deactivateMandate(bytes32)"
      : "updateMandate(bytes32,bytes32)";
  const data = deactivate
    ? calldata(selector, reference)
    : calldata(selector, reference, commitment);
  return {
    id,
    data,
    expectation: {
      action: input.action,
      author,
      subject: id,
      commitment,
      topics: [topic(signatures.mandate), id, "0x" + word(author), commitment],
      data:
        "0x" +
        version.toString(16).padStart(64, "0") +
        String(Number(!deactivate)).padStart(64, "0"),
    } satisfies ExpectedAttestation,
  };
}

export function caseAttestation(
  caseId: string,
  author: string,
): ExpectedAttestation {
  return {
    action: "case",
    author,
    subject: caseId,
    commitment: caseId,
    topics: [topic(signatures.case), caseId, "0x" + word(author)],
    data: "0x",
  };
}

export function registryEventTopics() {
  return Object.values(signatures).map(topic);
}

export function decodeRegistryEvent(
  topics: string[],
  data: string,
): ExpectedAttestation | null {
  const [event, first, authorWord, fourth] = topics;
  if (
    !evidenceHash.safeParse(first).success ||
    !/^0x0{24}[a-f0-9]{40}$/.test(authorWord ?? "")
  )
    return null;
  const author = "0x" + authorWord.slice(-40);
  const entry = (
    action: ResearchAction,
    subject: string,
    commitment: string,
  ): ExpectedAttestation => ({
    action,
    author,
    subject,
    commitment,
    topics,
    data,
  });
  if (event === topic(signatures.case) && topics.length === 3 && data === "0x")
    return entry("case", first, first);
  if (topics.length !== 4 || !evidenceHash.safeParse(fourth).success)
    return null;
  if (
    event === topic(signatures.finding) &&
    evidenceHash.safeParse(data).success
  )
    return entry(
      data === "0x" + zeroWord ? "finding" : "correction",
      fourth,
      first,
    );
  if (event === topic(signatures.review) && /^0x0{63}[0-3]$/.test(data))
    return entry("review", fourth, first);
  if (
    event === topic(signatures.mandate) &&
    /^0x0{56}[a-f0-9]{8}0{63}[01]$/.test(data)
  ) {
    const version = Number.parseInt(data.slice(2, 66), 16);
    if (version === 0 || (version === 1 && data.endsWith("0"))) return null;
    return entry(
      data.endsWith("0")
        ? "mandate_deactivate"
        : version === 1
          ? "mandate_create"
          : "mandate_update",
      first,
      fourth,
    );
  }
  return null;
}

export async function validateRegistry(
  rpc: EvmProvider,
  registry: string,
  block: number,
  runtimeSha256: string,
) {
  const [{ data: token }, { data: code }] = await Promise.all([
    rpc.callWord(registry, calldata("agentId()"), block),
    rpc.code(registry, block),
  ]);
  const digest = await globalThis.crypto.subtle.digest(
    "SHA-256",
    Buffer.from(code.slice(2), "hex"),
  );
  if (
    token.toLowerCase() !== "0x" + word(officialAgentId) ||
    code === "0x" ||
    "0x" + Buffer.from(digest).toString("hex") !== runtimeSha256
  )
    throw Error("REGISTRY_IDENTITY_MISMATCH");
}

export async function confirmAttestation(
  rpc: EvmProvider,
  registry: string,
  transaction: string,
  expected: ExpectedAttestation,
) {
  if (rpc.chain !== "56") throw Error("INVALID_REGISTRY_CHAIN");
  evidenceAddress.parse(registry);
  evidenceHash.parse(transaction);
  const [head, { data: receipt }] = await Promise.all([
    rpc.head(),
    rpc.receipt(transaction),
  ]);
  const blockNumber = Number(BigInt(receipt.blockNumber));
  if (!Number.isSafeInteger(blockNumber) || head - blockNumber < 20)
    throw Error("CONFIRMATIONS_PENDING");
  if (
    receipt.to?.toLowerCase() !== registry ||
    receipt.from.toLowerCase() !== expected.author
  )
    throw Error("TRANSACTION_SENDER_OR_DESTINATION_MISMATCH");
  const logs = receipt.logs.filter(
    (log) =>
      !log.removed &&
      log.address.toLowerCase() === registry &&
      log.transactionHash.toLowerCase() === transaction &&
      log.blockHash.toLowerCase() === receipt.blockHash.toLowerCase() &&
      Number(BigInt(log.blockNumber)) === blockNumber &&
      log.data.toLowerCase() === expected.data &&
      log.topics.length === expected.topics.length &&
      log.topics.every(
        (value, index) => value.toLowerCase() === expected.topics[index],
      ),
  );
  if (logs.length !== 1) throw Error("ATTESTATION_EVENT_MISMATCH");
  const { data: block } = await rpc.block(blockNumber);
  if (block.hash.toLowerCase() !== receipt.blockHash.toLowerCase())
    throw Error("ATTESTATION_BLOCK_REORGANIZED");
  const logIndex = Number(BigInt(logs[0].logIndex));
  if (!Number.isSafeInteger(logIndex) || logIndex > 0x7fffffff)
    throw Error("INVALID_ATTESTATION_LOG_INDEX");
  return {
    registry,
    transaction,
    logIndex,
    blockNumber,
    blockHash: block.hash.toLowerCase(),
    blockTime: new Date(Number(BigInt(block.timestamp)) * 1000).toISOString(),
    author: expected.author,
    action: expected.action,
    subject: expected.subject,
    commitment: expected.commitment,
  };
}
export type ConfirmedAttestation = Awaited<
  ReturnType<typeof confirmAttestation>
>;

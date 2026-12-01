import { z } from "zod";

export const evidenceHash = z.string().regex(/^0x[0-9a-f]{64}$/);
export const evidenceAddress = z.string().regex(/^0x[0-9a-f]{40}$/);
export const intelligenceChains = ["56", "1"] as const;
const statement = z.string().trim().min(1).max(2000);
export const evidenceReference = z
  .object({
    chainId: z.enum(intelligenceChains),
    transaction: evidenceHash,
    logIndex: z.number().int().nonnegative().max(0xffffffff),
  })
  .strict();

const common = {
  format: z.literal("flownix-research/1"),
  author: evidenceAddress,
  caseId: evidenceHash,
  category: z.enum(["observation", "interpretation", "insufficient_evidence"]),
  claim: statement,
  methodology: statement,
  limitations: statement,
  alternatives: z.array(statement).max(5),
  evidence: z.array(evidenceReference).min(1).max(20),
};
export const reviewKinds = [
  "substantiation",
  "additional_evidence",
  "challenge",
  "missing_evidence",
] as const;
export const researchDocument = z
  .discriminatedUnion("kind", [
    z.object({ ...common, kind: z.literal("finding") }).strict(),
    z
      .object({
        ...common,
        kind: z.literal("correction"),
        previous: evidenceHash,
      })
      .strict(),
    z
      .object({
        ...common,
        kind: z.literal("review"),
        target: evidenceHash,
        targetAuthor: evidenceAddress,
        reviewKind: z.enum(reviewKinds),
      })
      .strict(),
  ])
  .superRefine((value, context) => {
    if (value.kind === "review" && value.author === value.targetAuthor)
      context.addIssue({
        code: "custom",
        message: "Independent review requires a different author",
      });
  });
export type ResearchDocument = z.infer<typeof researchDocument>;
export type EvidenceReference = z.infer<typeof evidenceReference>;

export const scoutMandate = z
  .object({
    format: z.literal("flownix-mandate/1"),
    author: evidenceAddress,
    wallet: evidenceAddress,
    token: evidenceAddress,
    chainId: z.enum(intelligenceChains),
    windowHours: z.number().int().min(1).max(168),
    minimumRaw: z.string().regex(/^(0|[1-9][0-9]{0,77})$/),
    visibility: z.literal("public"),
  })
  .strict();
export type ScoutMandate = z.infer<typeof scoutMandate>;

// Flownix canonical JSON v1. Integers only, sorted UTF-16 keys, JSON string
// escaping, no insignificant whitespace. All supported documents are JSON trees.
export function canonicalResearchJson(value: unknown): string {
  if (value === null || typeof value === "string" || typeof value === "boolean")
    return JSON.stringify(value);
  if (typeof value === "number" && Number.isSafeInteger(value))
    return JSON.stringify(value);
  if (Array.isArray(value)) {
    return "[" + Array.from(value, canonicalResearchJson).join(",") + "]";
  }
  if (
    value &&
    typeof value === "object" &&
    [Object.prototype, null].includes(Object.getPrototypeOf(value))
  ) {
    const record = value as Record<string, unknown>;
    return (
      "{" +
      Object.keys(record)
        .sort()
        .map(
          (key) =>
            JSON.stringify(key) + ":" + canonicalResearchJson(record[key]),
        )
        .join(",") +
      "}"
    );
  }
  throw new TypeError("Unsupported canonical JSON value");
}

export async function researchHash(value: unknown) {
  const canonical = canonicalResearchJson(value);
  const digest = await globalThis.crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(canonical),
  );
  return (
    "0x" +
    Array.from(new Uint8Array(digest), (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join("")
  );
}

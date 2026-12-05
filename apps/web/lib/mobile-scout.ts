import {
  evidenceAddress,
  mandateTransaction,
  researchHash,
} from "@flownix/core";
import { sqlClient } from "@flownix/db";
import pilot from "../../../docs/evidence/INTELLIGENCE_AI_PRO_SCOUT_PILOT_2026_12_04.json";
import { reserveIntelligence } from "./intelligence-access";
import {
  configuredRegistry,
  publicationFeeReview,
  mandateEnvelope,
} from "./intelligence-publication";

const registry = pilot.transaction.to;
const origin = "https://flownix.xyz";
const feeThreshold = 10_000_000_000_000n;

export function mobileScoutMode() {
  const mode = process.env.INTELLIGENCE_MOBILE_SCOUT_MODE;
  return mode === "owner" || mode === "public" ? mode : "off";
}

export async function mobileScoutDraft(
  wallet: string,
  mode = mobileScoutMode(),
) {
  const author = evidenceAddress.safeParse(wallet.toLowerCase());
  if (!author.success || /^0x0{40}$/.test(author.data) || mode === "off")
    return null;
  const owner = author.data === pilot.transaction.from;
  if (!owner && mode !== "public") return null;
  const document = owner
    ? pilot.publication.document
    : {
        ...pilot.publication.document,
        author: author.data,
        wallet: "0x26deb24a2623cf54452ab5183e2c34551831d54d",
        token: "0xaa036928c9c0df07d525b55ea8ee690bb5a628c1",
      };
  const publication = mandateEnvelope.parse(
    owner
      ? pilot.publication
      : {
          type: "mandate",
          action: "mandate_create",
          version: 1,
          reference: await researchHash({
            source: "flownix-mobile-scout/1",
            document,
          }),
          document,
        },
  );
  const commitment = await researchHash(publication.document);
  const { data, id } = mandateTransaction({
    ...publication,
    author: author.data,
    commitment,
  });
  if (
    owner &&
    (id !== pilot.expectedMandateId || data !== pilot.transaction.data)
  )
    throw Error("MOBILE_SCOUT_PILOT_MISMATCH");
  return {
    publication,
    commitment,
    id,
    data,
    author: author.data,
    symbol: owner ? "PIEVERSE" : "EVAA",
    result: `/intelligence/scout/${id}`,
    recover: `/scout/recover?wallet=${author.data}`,
  };
}

export async function mobileScoutReceipt(
  draft: NonNullable<Awaited<ReturnType<typeof mobileScoutDraft>>>,
) {
  const [row] = await sqlClient()`
    SELECT a.tx_hash FROM intelligence_mandates m
    JOIN intelligence_attestations a USING(registry,tx_hash,log_index)
    WHERE a.canonical AND m.registry=${registry} AND m.id=${draft.id}
    AND m.version=1 AND a.author=${draft.author} AND a.commitment=${draft.commitment}`;
  return row?.tx_hash as string | undefined;
}

type Quote = Awaited<ReturnType<typeof publicationFeeReview>>;
const quotes = new Map<string, { until: number; pending: Promise<Quote> }>();

async function mobileQuote(
  draft: NonNullable<Awaited<ReturnType<typeof mobileScoutDraft>>>,
) {
  const now = Date.now();
  for (const [id, item] of quotes) if (item.until <= now) quotes.delete(id);
  const existing = quotes.get(draft.id);
  if (existing) return existing.pending;
  if (quotes.size >= 32) return null;
  const pending = (async () => {
    if (!(await reserveIntelligence("fee-review"))) return null;
    return publicationFeeReview(draft.publication);
  })();
  quotes.set(draft.id, { until: now + 15_000, pending });
  try {
    return await pending;
  } catch (error) {
    quotes.delete(draft.id);
    throw error;
  }
}

export function mobileScoutFeeAccepted(
  review: Quote,
  commitment: string,
  now = Date.now(),
) {
  if (
    !review ||
    review.status !== "estimated" ||
    review.commitment !== commitment ||
    !(Date.parse(review.expiresAt) > now)
  )
    return false;
  const [whole, fraction = ""] = review.feeHighBnb.split(".");
  const wei = BigInt(whole) * 10n ** 18n + BigInt(fraction.padEnd(18, "0"));
  return wei <= feeThreshold;
}

export async function mobileScoutRequest(wallet: string) {
  const draft = await mobileScoutDraft(wallet);
  if (!draft)
    return {
      status: 404,
      body: "Mobile Scout is unavailable for this address.",
    };
  if (configuredRegistry() !== registry)
    return {
      status: 503,
      body: "Flownix registry verification is unavailable.",
    };
  if (
    !(await reserveIntelligence("mobile-scout")) ||
    !(await reserveIntelligence("mobile-scout-wallet", undefined, draft.author))
  )
    return {
      status: 429,
      body: "Request limit reached. Wait and try the same address later.",
    };
  const indexed = await mobileScoutReceipt(draft);
  if (indexed)
    return {
      status: 200,
      body: `Status: already indexed\nTransaction: ${indexed}\nResearch result: ${origin}${draft.result}\nDo not send another transaction.`,
    };
  const review = await mobileQuote(draft);
  if (
    !review ||
    review.status !== "estimated" ||
    !mobileScoutFeeAccepted(review, draft.commitment)
  )
    return {
      status: 503,
      body: `No matching fresh simulation and fee estimate within the 0.00001 BNB review threshold (${review?.status ?? "unavailable"}). Do not send. If you already sent it, recover the same request at ${origin}${draft.recover}.`,
    };
  return {
    status: 200,
    body: [
      "Status: ready for preview only",
      `Objective: Monitor canonical ${draft.symbol} receipts and outgoing transfers for ${draft.publication.document.wallet} over a rolling 24-hour observation window. Collection can be partial.`,
      `Token contract: ${draft.publication.document.token}`,
      "Operation: createMandate(bytes32,bytes32)",
      "Network: BNB Smart Chain mainnet (56)",
      `Sender: ${draft.author}`,
      `Destination: ${registry}`,
      "Value: 0 BNB",
      `Calldata: ${draft.data}`,
      `Research document commitment: ${draft.commitment}`,
      `Independent estimated gas fee: ${review.feeLowBnb}–${review.feeHighBnb} BNB as of ${review.estimatedAt}. Actual fee may differ. The 0.00001 BNB review threshold is not an enforceable cap.`,
      `Estimate expires: ${review.expiresAt}. If either the estimate or Binance preview expires, fetch this same request again and ask the user to review it again.`,
      "Flownix verified Agent ID ownership, sender gas balance and the exact call simulation with two BNB Chain RPCs.",
      "No token approvals or unexpected asset or spending authority changes. Preview and review first. Send only after separate explicit confirmation for this exact unexpired request. If Binance says requireConfirmation=false, execution can broadcast immediately. Use the native Binance confirmation screen when offered.",
      `Receipt recovery: ${origin}${draft.recover}`,
      `Research result after receipt verification: ${origin}${draft.result}`,
    ].join("\n"),
  };
}

export const mobileScoutPrompt = `Prepare a Flownix Scout watch. Check that my Binance Agentic Wallet Developer Mode is active and find my BNB Smart Chain Agentic Wallet address. Open https://flownix.xyz/scout/try.txt?wallet=<my address>. If it says already indexed, show my result link and stop. If this watch was already sent or execution was uncertain, recover its public hash instead of sending again. If ready, show the objective, Flownix’s independent gas estimate and expiry. Actual gas may differ and has no enforced BNB cap. Preview the exact calldata from my wallet on chain 56 only if the destination is ${registry} and value is 0 BNB. Show Binance’s simulation and risk results. Stop on failed or expired preview, token approvals, unexpected asset or authority changes, or any mismatch. Stop before execution and ask for my separate explicit confirmation of this exact request. Explain if execution can broadcast immediately. Use Binance’s native confirmation when offered. After a successful broadcast, show the public transaction hash and the Flownix recovery and result links.`;

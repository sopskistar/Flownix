import { evidenceHash } from "@flownix/core";
import { z } from "zod";
import {
  readIntelligenceJson,
  reserveIntelligence,
  sameIntelligenceOrigin,
} from "../../../../lib/intelligence-access";
import { indexPublication } from "../../../../lib/intelligence-publication";
import {
  mobileScoutDraft,
  mobileScoutReceipt,
} from "../../../../lib/mobile-scout";

const input = z
  .object({
    wallet: z.string().regex(/^0x[0-9a-f]{40}$/i),
    transaction: z
      .string()
      .transform((value) => value.toLowerCase())
      .pipe(evidenceHash),
  })
  .strict();

export async function POST(request: Request) {
  const reply = (status: number, body: Record<string, string>) =>
    Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  if (!sameIntelligenceOrigin(request))
    return reply(403, {
      message: "Open the Flownix recovery page before submitting.",
    });
  const parsed = input.safeParse(
    await readIntelligenceJson(request).catch(() => null),
  );
  if (!parsed.success)
    return reply(400, { message: "Enter a valid public transaction hash." });
  try {
    const draft = await mobileScoutDraft(parsed.data.wallet);
    if (!draft)
      return reply(404, {
        message: "Mobile Scout is unavailable for this address.",
      });
    if (
      !(await reserveIntelligence("mobile-scout")) ||
      !(await reserveIntelligence(
        "mobile-scout-wallet",
        undefined,
        draft.author,
      ))
    )
      return reply(429, {
        message: "Request limit reached. Try again later using the same hash.",
      });
    const indexed = await mobileScoutReceipt(draft);
    if (indexed === parsed.data.transaction)
      return reply(200, { result: draft.result });
    if (indexed)
      return reply(422, {
        message:
          "A different transaction already activated this request. Open your existing result.",
      });
    if (!(await reserveIntelligence("anchor")))
      return reply(429, {
        message: "Receipt quota reached. Save the hash and try again later.",
      });
    const saved = await indexPublication(
      draft.publication,
      parsed.data.transaction,
    );
    return saved
      ? reply(200, { result: draft.result })
      : reply(422, {
          message: "The receipt could not be matched to this Scout request.",
        });
  } catch {
    return reply(422, {
      message:
        "The receipt may be pending or may not match this request. Check the hash and try again without sending another transaction.",
    });
  }
}

import { describe, expect, test } from "vitest";
import pilot from "../docs/evidence/INTELLIGENCE_AI_PRO_SCOUT_PILOT_2026_12_04.json";
import {
  mobileScoutDraft,
  mobileScoutFeeAccepted,
} from "../apps/web/lib/mobile-scout";
import { GET } from "../apps/web/app/scout/try.txt/route";

const owner = pilot.transaction.from;
const participant = "0x" + "ab".repeat(20);

describe("mobile Scout signing handoff", () => {
  test("reuses the exact owner draft and restricts the owner pilot", async () => {
    const draft = await mobileScoutDraft(owner.toUpperCase(), "owner");
    expect(draft?.publication).toEqual(pilot.publication);
    expect(draft?.data).toBe(pilot.transaction.data);
    expect(draft?.id).toBe(pilot.expectedMandateId);
    expect(await mobileScoutDraft(participant, "owner")).toBeNull();
    expect(await mobileScoutDraft(owner, "off")).toBeNull();
  });

  test("prepares one deterministic mandate per wallet for the reconciled EVAA research scope", async () => {
    const draft = await mobileScoutDraft(participant, "public");
    expect(draft?.publication.document.author).toBe(participant);
    expect(draft?.publication.document.windowHours).toBe(24);
    expect(draft?.symbol).toBe("EVAA");
    expect(draft?.data).toMatch(/^0x8d04af57[0-9a-f]{128}$/);
    expect(await mobileScoutDraft(participant.toUpperCase(), "public")).toEqual(
      draft,
    );
    expect(
      (await mobileScoutDraft("0x" + "ba".repeat(20), "public"))?.id,
    ).not.toBe(draft?.id);
    expect(await mobileScoutDraft("0x" + "0".repeat(40), "public")).toBeNull();
  });

  test("rejects duplicated or malformed parameters before preparing anything", async () => {
    const url = "https://flownix.xyz/scout/try.txt";
    for (const query of [
      "",
      "?wallet=invalid",
      `?wallet=${owner}&wallet=${owner}`,
    ]) {
      const response = await GET(new Request(url + query));
      expect(response.status).toBe(400);
      expect(response.headers.get("cache-control")).toBe("no-store");
      expect(await response.text()).not.toContain("Calldata:");
    }
  });

  test("fails closed on expiry, a changed commitment, or the estimate exceeding the review threshold", () => {
    const now = Date.parse("2026-12-05T07:00:00Z");
    const commitment = pilot.commitment;
    const estimate = {
      status: "estimated" as const,
      commitment,
      expiresAt: "2026-12-05T07:01:00Z",
      estimatedAt: "2026-12-05T07:00:00Z",
      block: 1,
      blockHash: "0x12",
      gasUnits: "98521",
      gasPricesGwei: ["0.05", "0.05"],
      feeLowBnb: "0.00000492605",
      feeHighBnb: "0.00001",
      balanceBnb: "1",
    };
    expect(mobileScoutFeeAccepted(estimate, commitment, now)).toBe(true);
    expect(mobileScoutFeeAccepted(estimate, "different", now)).toBe(false);
    expect(mobileScoutFeeAccepted(estimate, commitment, now + 60000)).toBe(
      false,
    );
    expect(
      mobileScoutFeeAccepted(
        { ...estimate, feeHighBnb: "0.000010000000000001" },
        commitment,
        now,
      ),
    ).toBe(false);
    expect(
      mobileScoutFeeAccepted(
        { ...estimate, status: "insufficient_balance" },
        commitment,
        now,
      ),
    ).toBe(false);
  });
});

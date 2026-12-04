import { createHash } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { officialAgentId, portfolioRpc } from "../packages/core/src";
import { reviewAgenticFee } from "../apps/web/lib/agentic-fee-review";

const timestamp = Date.parse("2026-12-04T16:00:00Z");
const registry = "0x" + "a".repeat(40);
const author = "0x" + "b".repeat(40);
const calldata = "0x8d04af57" + "c".repeat(128);
const expectedReturn = "0x" + "d".repeat(64);
const runtime =
  "0x" + createHash("sha256").update(Buffer.from("6000", "hex")).digest("hex");
const quantity = (value: number) => "0x" + value.toString(16);

function provider(
  options: {
    blockTime?: number;
    hash?: string;
    gas?: number;
    price?: number;
    balance?: number;
    holdsAgentId?: boolean;
    failure?: string;
    result?: string;
  } = {},
) {
  const rpc = portfolioRpc("56", "https://rpc.example");
  const blockHash = "0x" + (options.hash ?? "1").repeat(64);
  const observation = {
    source: "fixture",
    observedAt: new Date(timestamp).toISOString(),
    hash: blockHash,
    raw: "",
    serverDate: null,
  };
  vi.spyOn(rpc, "head").mockResolvedValue(25);
  vi.spyOn(rpc, "block").mockResolvedValue({
    data: {
      hash: blockHash,
      number: "0x5",
      timestamp: quantity((options.blockTime ?? timestamp) / 1000),
    },
    ...observation,
  });
  vi.spyOn(rpc, "code").mockResolvedValue({
    data: "0x6000",
    ...observation,
  });
  vi.spyOn(rpc, "callWord").mockImplementation(async (to) => ({
    data:
      to === officialAgentId
        ? "0x" + (options.holdsAgentId === false ? "0" : "1").padStart(64, "0")
        : "0x" + officialAgentId.slice(2).padStart(64, "0"),
    ...observation,
  }));
  vi.spyOn(rpc, "rpc").mockImplementation(async (method, params, schema) => {
    if (method === "eth_call" || method === "eth_estimateGas") {
      expect(params[0]).toEqual({
        from: author,
        to: registry,
        value: "0x0",
        data: calldata,
      });
    }
    if (method === options.failure)
      throw Error(method === "eth_call" ? "RPC_3" : "UNAVAILABLE");
    const values: Record<string, string> = {
      eth_call: options.result ?? expectedReturn,
      eth_estimateGas: quantity(options.gas ?? 98_521),
      eth_gasPrice: quantity(options.price ?? 50_000_000),
      eth_getBalance: quantity(options.balance ?? 1_000_000_000_000_000),
    };
    return { data: schema.parse(values[method]), ...observation };
  });
  return rpc;
}

function input(
  providers: Parameters<typeof reviewAgenticFee>[0]["providers"] = [
    provider(),
    provider(),
  ],
) {
  return {
    providers,
    registry,
    runtime,
    author,
    transaction: { chainId: 56, to: registry, value: "0x0", data: calldata },
    expectedData: calldata,
    expectedReturn,
    now: () => timestamp,
  };
}

describe("independent Agent ID fee review", () => {
  it("matches the exact prepared simulation and prices gas using integer arithmetic", async () => {
    const result = await reviewAgenticFee(
      input([provider(), provider({ price: 55_000_000 })]),
    );
    expect(result).toMatchObject({
      status: "estimated",
      block: 5,
      gasUnits: "98521",
      feeLowBnb: "0.00000492605",
      feeHighBnb: "0.000005418655",
      gasPricesGwei: ["0.05", "0.055"],
      balanceBnb: "0.001",
      expiresAt: new Date(timestamp + 90_000).toISOString(),
    });
  });

  it.each([
    [{ hash: "2" }, "disagreement"],
    [{ gas: 99_000 }, "disagreement"],
    [{ result: "0x" }, "disagreement"],
    [{ price: 80_000_000 }, "disagreement"],
    [{ price: 0 }, "unavailable"],
    [{ failure: "eth_gasPrice" }, "unavailable"],
    [{ failure: "eth_call" }, "simulation_failed"],
    [{ holdsAgentId: false }, "disagreement"],
  ] as const)(
    "blocks review when the second source reports %o",
    async (options, status) => {
      expect(
        await reviewAgenticFee(input([provider(), provider(options)])),
      ).toEqual({ status });
    },
  );

  it("reports insufficient balance and missing Agent ID independently", async () => {
    const low = { balance: 10 };
    expect(
      await reviewAgenticFee(input([provider(low), provider(low)])),
    ).toMatchObject({ status: "insufficient_balance" });
    const missing = { holdsAgentId: false };
    expect(
      await reviewAgenticFee(input([provider(missing), provider(missing)])),
    ).toEqual({ status: "agent_id_required" });
  });

  it("rejects stale block data and expired estimates", async () => {
    const old = { blockTime: timestamp - 91_000 };
    expect(
      await reviewAgenticFee(input([provider(old), provider(old)])),
    ).toEqual({ status: "stale" });
    const elapsed = vi
      .fn()
      .mockReturnValueOnce(timestamp)
      .mockReturnValue(timestamp + 90_000);
    expect(await reviewAgenticFee({ ...input(), now: elapsed })).toEqual({
      status: "stale",
    });
  });

  it.each([
    { data: "0x1234" },
    { to: author },
    { value: "0x1" },
    { chainId: 1 },
  ])(
    "rejects changed transaction fields without making RPC calls",
    async (change) => {
      const request = input();
      await expect(
        reviewAgenticFee({
          ...request,
          transaction: { ...request.transaction, ...change },
        }),
      ).rejects.toThrow("INVALID_FEE_TRANSACTION");
      expect(request.providers[0].head).not.toHaveBeenCalled();
    },
  );
});

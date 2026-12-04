import {
  evidenceAddress,
  officialAgentId,
  tokenUnits,
  validateRegistry,
  type EvmProvider,
} from "@flownix/core";
import { z } from "zod";

const quantity = z.string().regex(/^0x[0-9a-fA-F]{1,64}$/);
const callResult = z.string().regex(/^0x(?:[0-9a-fA-F]{2}){0,32}$/);
const freshnessMs = 90_000;
const unavailable = (
  status:
    | "unavailable"
    | "disagreement"
    | "simulation_failed"
    | "stale"
    | "agent_id_required",
) => ({ status });

export type AgenticFeeReview = Awaited<ReturnType<typeof reviewAgenticFee>>;

export async function reviewAgenticFee(input: {
  providers: readonly [EvmProvider, EvmProvider];
  registry: string;
  runtime: string;
  author: string;
  transaction: { chainId: number; to: string; value: string; data: string };
  expectedData: string;
  expectedReturn: string;
  now?: () => number;
}) {
  const {
    providers,
    registry,
    runtime,
    author,
    transaction,
    expectedData,
    expectedReturn,
    now = Date.now,
  } = input;
  const startedAt = now();
  if (
    transaction.chainId !== 56 ||
    transaction.to !== registry ||
    transaction.value !== "0x0" ||
    transaction.data !== expectedData ||
    !/^0x(?:[0-9a-f]{8})(?:[0-9a-f]{64})+$/.test(expectedData) ||
    !evidenceAddress.safeParse(author).success
  )
    throw Error("INVALID_FEE_TRANSACTION");

  const call = { from: author, to: registry, value: "0x0", data: expectedData };
  try {
    const heads = await Promise.all(providers.map((rpc) => rpc.head()));
    const block = Math.min(...heads) - 20;
    const blocks = await Promise.all(providers.map((rpc) => rpc.block(block)));
    if (blocks[0].data.hash !== blocks[1].data.hash)
      return unavailable("disagreement");
    const blockTime = Number(BigInt(blocks[0].data.timestamp)) * 1000;
    if (startedAt - blockTime > freshnessMs || blockTime - startedAt > 10_000)
      return unavailable("stale");
    const tag = "0x" + block.toString(16);
    const claims = await Promise.all(
      providers.map(async (rpc) => {
        const [ownership] = await Promise.all([
          rpc.callWord(
            officialAgentId,
            "0x70a08231" + author.slice(2).padStart(64, "0"),
            block,
          ),
          validateRegistry(rpc, registry, block, runtime),
        ]);
        return BigInt(ownership.data);
      }),
    );
    if (claims[0] > 0n !== claims[1] > 0n) return unavailable("disagreement");
    if (claims[0] === 0n) return unavailable("agent_id_required");

    const simulations = await Promise.allSettled(
      providers.map((rpc) => rpc.rpc("eth_call", [call, tag], callResult)),
    );
    if (simulations.some((result) => result.status === "rejected")) {
      return unavailable(
        simulations.some(
          (result) =>
            result.status === "rejected" &&
            result.reason instanceof Error &&
            /^RPC_(3|-32000|-32015|-32603)$/.test(result.reason.message),
        )
          ? "simulation_failed"
          : "unavailable",
      );
    }
    if (
      simulations.some(
        (result) =>
          result.status === "fulfilled" &&
          result.value.data.toLowerCase() !== expectedReturn,
      )
    )
      return unavailable("disagreement");

    const samples = await Promise.all(
      providers.map(async (rpc) => {
        const [gas, price, balance] = await Promise.all([
          rpc.rpc("eth_estimateGas", [call], quantity),
          rpc.rpc("eth_gasPrice", [], quantity),
          rpc.rpc("eth_getBalance", [author, tag], quantity),
        ]);
        return [gas, price, balance].map((sample) => BigInt(sample.data));
      }),
    );
    const [[gasA, priceA, balanceA], [gasB, priceB, balanceB]] = samples;
    if (gasA < 21_000n || gasB < 21_000n || priceA === 0n || priceB === 0n)
      return unavailable("unavailable");
    const low = priceA < priceB ? priceA : priceB;
    const high = priceA > priceB ? priceA : priceB;
    if (gasA !== gasB || balanceA !== balanceB || high * 4n > low * 5n)
      return unavailable("disagreement");
    const capturedAt = now();
    if (
      capturedAt - startedAt >= freshnessMs ||
      capturedAt - blockTime > freshnessMs
    )
      return unavailable("stale");
    return {
      status:
        balanceA < gasA * high
          ? ("insufficient_balance" as const)
          : ("estimated" as const),
      block,
      blockHash: blocks[0].data.hash,
      estimatedAt: new Date(capturedAt).toISOString(),
      expiresAt: new Date(
        Math.min(startedAt, blockTime) + freshnessMs,
      ).toISOString(),
      gasUnits: gasA.toString(),
      gasPricesGwei: [priceA, priceB].map((price) =>
        tokenUnits(price.toString(), 9),
      ),
      feeLowBnb: tokenUnits((gasA * low).toString(), 18),
      feeHighBnb: tokenUnits((gasA * high).toString(), 18),
      balanceBnb: tokenUnits(balanceA.toString(), 18),
    };
  } catch (error) {
    if (
      error instanceof Error &&
      /CHAIN_ID_MISMATCH|REGISTRY_IDENTITY_MISMATCH/.test(error.message)
    )
      return unavailable("disagreement");
    return unavailable("unavailable");
  }
}

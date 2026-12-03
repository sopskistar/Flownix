import { z } from "zod";
import { evidenceAddress } from "./research-proof";
import { portfolioRpc } from "./wallet-portfolio";

export const bscMulticall3 = "0xca11bde05977b3631167028862be2a173976ca11";
const bscMulticallRuntime =
  "2756d7c52baee85cacb504f6ee1df7aad6809ac8d94a4a111d76991f90d36d6e";
export const alphaWalletContractLimit = 384;
const chunkSize = 48;
const word = (number: number) => number.toString(16).padStart(64, "0");
const wordValue = z.string().regex(/^0x[0-9a-fA-F]{1,64}$/);

export function balanceCallBatch(wallet: string, contracts: readonly string[]) {
  evidenceAddress.parse(wallet);
  if (contracts.length < 1 || contracts.length > chunkSize)
    throw Error("INVALID_ALPHA_BATCH");
  const tuple = (contract: string) =>
    evidenceAddress.parse(contract).slice(2).padStart(64, "0") +
    word(1) +
    word(96) +
    word(36) +
    ("70a08231" + wallet.slice(2).padStart(64, "0")).padEnd(128, "0");
  const offsets = contracts.map((_, index) =>
    word(32 * contracts.length + 192 * index),
  );
  return (
    "0x82ad56cb" +
    word(32) +
    word(contracts.length) +
    offsets.join("") +
    contracts.map(tuple).join("")
  );
}

export function decodeBalanceBatch(value: string, count: number) {
  if (!/^0x(?:[0-9a-f]{2})*$/i.test(value) || count < 1 || count > chunkSize)
    throw Error("INVALID_ALPHA_BATCH_RESULT");
  const bytes = value.slice(2);
  const read = (offset: number) => {
    if (
      !Number.isSafeInteger(offset) ||
      offset < 0 ||
      (offset + 32) * 2 > bytes.length
    )
      throw Error("INVALID_ALPHA_BATCH_RESULT");
    return BigInt("0x" + bytes.slice(offset * 2, (offset + 32) * 2));
  };
  const array = Number(read(0));
  if (array !== 32 || read(array) !== BigInt(count))
    throw Error("INVALID_ALPHA_BATCH_RESULT");
  const entries = array + 32;
  return Array.from({ length: count }, (_, index) => {
    const offset = Number(read(entries + index * 32));
    if (offset < count * 32 || offset % 32 !== 0)
      throw Error("INVALID_ALPHA_BATCH_RESULT");
    const start = entries + offset;
    const success = read(start);
    const dataOffset = Number(read(start + 32));
    if (dataOffset !== 64 || (success !== 0n && success !== 1n))
      throw Error("INVALID_ALPHA_BATCH_RESULT");
    if (success === 0n || read(start + dataOffset) !== 32n) return null;
    return read(start + dataOffset + 32).toString();
  });
}

export async function readBscAlphaWallet(
  rpc: ReturnType<typeof portfolioRpc>,
  wallet: string,
  contracts: readonly string[],
  fixedBlock?: number,
) {
  evidenceAddress.parse(wallet);
  if (
    rpc.chain !== "56" ||
    !contracts.length ||
    contracts.length > alphaWalletContractLimit
  )
    throw Error("INVALID_ALPHA_WALLET_SCOPE");
  const head = await rpc.head();
  const number = fixedBlock ?? head - 20;
  if (!Number.isSafeInteger(number) || number < 1 || head - number < 20)
    throw Error("ALPHA_BALANCE_BLOCK_NOT_CONFIRMED");
  const pin = "0x" + number.toString(16);
  const [{ data: start }, { data: code }] = await Promise.all([
    rpc.block(number),
    rpc.code(bscMulticall3, number),
  ]);
  const runtime = await crypto.subtle.digest(
    "SHA-256",
    Buffer.from(code.slice(2), "hex"),
  );
  if (Buffer.from(runtime).toString("hex") !== bscMulticallRuntime)
    throw Error("BSC_MULTICALL_RUNTIME_MISMATCH");
  const chunks = Array.from(
    { length: Math.ceil(contracts.length / chunkSize) },
    (_, index) => contracts.slice(index * chunkSize, (index + 1) * chunkSize),
  );
  const nativeRead = rpc.rpc("eth_getBalance", [wallet, pin], wordValue).then(
    ({ data }) => BigInt(data).toString(),
    () => null,
  );
  const batches: Array<Array<string | null>> = [];
  for (let offset = 0; offset < chunks.length; offset += 4) {
    const wave = await Promise.all(
      chunks.slice(offset, offset + 4).map(async (chunk) => {
        const input = balanceCallBatch(wallet, chunk);
        try {
          const { data } = await rpc.rpc(
            "eth_call",
            [{ to: bscMulticall3, data: input, gas: "0x7a1200" }, pin],
            z
              .string()
              .max(524288)
              .regex(/^0x(?:[0-9a-f]{2})*$/i),
          );
          return decodeBalanceBatch(data, chunk.length);
        } catch {
          return chunk.map(() => null);
        }
      }),
    );
    batches.push(...wave);
  }
  const [nativeRaw, { data: end }] = await Promise.all([
    nativeRead,
    rpc.block(number),
  ]);
  if (start.hash.toLowerCase() !== end.hash.toLowerCase())
    throw Error("ALPHA_BALANCE_BLOCK_REORGANIZED");
  return {
    block: {
      number,
      hash: start.hash.toLowerCase(),
      time: new Date(Number(BigInt(start.timestamp)) * 1000).toISOString(),
    },
    nativeRaw,
    balances: batches.flat(),
  };
}

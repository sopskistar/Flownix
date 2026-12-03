import { describe, expect, it } from "vitest";
import { balanceCallBatch, decodeBalanceBatch } from "../src/alpha-wallet";

const word = (value: bigint | number) => value.toString(16).padStart(64, "0");

describe("Multicall3 Alpha wallet balances", () => {
  it("encodes EVM aggregate3 with an offset from the start of the array heads", () => {
    const wallet = "0x" + "11".repeat(20);
    const target = "0x" + "22".repeat(20);
    const selector = "70a08231" + wallet.slice(2).padStart(64, "0");
    expect(balanceCallBatch(wallet, [target])).toBe(
      "0x82ad56cb" +
        word(32) +
        word(1) +
        word(32) +
        target.slice(2).padStart(64, "0") +
        word(1) +
        word(96) +
        word(36) +
        selector.padEnd(128, "0"),
    );
  });

  it("distinguishes zero, a failed subcall and a balance beyond safe JavaScript numbers", () => {
    const huge = 2n ** 240n;
    const output =
      "0x" +
      [32, 3, 96, 224, 320, 1, 64, 32, 0, 0, 64, 0, 1, 64, 32, huge]
        .map(word)
        .join("");
    expect(decodeBalanceBatch(output, 3)).toEqual(["0", null, huge.toString()]);
    expect(() => decodeBalanceBatch(output.slice(0, -64), 3)).toThrow(
      "INVALID_ALPHA_BATCH_RESULT",
    );
    expect(() => decodeBalanceBatch(output, 2)).toThrow(
      "INVALID_ALPHA_BATCH_RESULT",
    );
  });
});

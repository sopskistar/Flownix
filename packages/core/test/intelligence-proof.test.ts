import { describe, expect, it } from "vitest";
import {
  canonicalResearchJson,
  researchDocument,
  researchHash,
} from "../src/research-proof";
import {
  caseAttestation,
  confirmAttestation,
  decodeRegistryEvent,
  findingAttestation,
  findingData,
  mandateTransaction,
} from "../src/intelligence-registry";
import {
  runForensics,
  sharedReceiptEvidence,
  type ResearchTransfer,
} from "../src/forensics";
import { EvmProvider } from "../src/evm";
import { HttpClient } from "../src/providers";
import { discoverPortfolio } from "../src/wallet-portfolio";

const address = (character: string) => "0x" + character.repeat(40);
const digest = (character: string) => "0x" + character.repeat(64);
const alice = address("a"),
  bob = address("b"),
  carol = address("c"),
  registry = address("d"),
  token = address("e");
const time = (hour: string) => `2026-11-30T${hour}:00:00.000Z`;
const chainId = "56" as const;
const event = { chainId, transaction: digest("b"), logIndex: 17 };
const document = researchDocument.parse({
  format: "flownix-research/1",
  kind: "finding",
  author: alice,
  caseId: digest("c"),
  category: "observation",
  claim: "Receipt observed",
  methodology: "Checked the transaction receipt",
  limitations: "Origin and intent are unknown",
  alternatives: [],
  evidence: [event],
});

describe("Proof formats and attribution", () => {
  it("hashes canonical content deterministically and detects changed claims", async () => {
    const reordered = Object.fromEntries(Object.entries(document).reverse());
    expect(canonicalResearchJson({ z: 1, a: ["b", false] })).toBe(
      '{"a":["b",false],"z":1}',
    );
    expect(await researchHash({})).toBe(
      "0x44136fa355b3678a1146ad16f7e8649e94fb4fc21fe77e8310c060f61caaff8a",
    );
    expect(await researchHash(document)).toBe(await researchHash(reordered));
    expect(await researchHash({ ...document, claim: "Edited" })).not.toBe(
      await researchHash(document),
    );
    expect(() => canonicalResearchJson({ a: undefined })).toThrow();
    expect(() => canonicalResearchJson([1.2])).toThrow();
  });

  it("requires independent review and encodes the matching research and mandate events", async () => {
    expect(
      researchDocument.safeParse({
        ...document,
        kind: "review",
        target: digest("b"),
        targetAuthor: alice,
        reviewKind: "challenge",
      }).success,
    ).toBe(false);
    const hash = await researchHash(document);
    const finding = findingAttestation(document, hash);
    expect(decodeRegistryEvent(finding.topics, finding.data)).toEqual(finding);
    expect(findingData(document, hash)).toMatch(/^0x[a-f0-9]{136}$/);
    const registration = caseAttestation(document.caseId, alice);
    expect(decodeRegistryEvent(registration.topics, registration.data)).toEqual(
      registration,
    );
    const mandate = mandateTransaction({
      action: "mandate_create",
      author: alice,
      reference: digest("f"),
      commitment: hash,
      version: 1,
    });
    expect(
      decodeRegistryEvent(mandate.expectation.topics, mandate.expectation.data),
    ).toEqual(mandate.expectation);
    expect(() =>
      mandateTransaction({
        action: "mandate_update",
        author: alice,
        reference: mandate.id,
        commitment: hash,
        version: 1,
      }),
    ).toThrow();
  });

  it("rejects mismatched destination, shallow confirmations, substituted event and orphaned block", async () => {
    const hash = await researchHash(document);
    const expected = findingAttestation(document, hash);
    let from = alice,
      to = registry,
      blockHash = digest("f"),
      head = "0x200",
      data = expected.data;
    const transaction = digest("a");
    const rpc = fixtureRpc((method) => {
      if (method === "eth_chainId") return "0x38";
      if (method === "eth_blockNumber") return head;
      if (method === "eth_getBlockByNumber")
        return { number: "0x1d0", hash: blockHash, timestamp: "0x602010" };
      return {
        from,
        to,
        status: "0x1",
        transactionHash: transaction,
        blockNumber: "0x1d0",
        blockHash: digest("f"),
        logs: [
          {
            address: registry,
            transactionHash: transaction,
            blockNumber: "0x1d0",
            blockHash: digest("f"),
            topics: expected.topics,
            data,
            logIndex: "0x3",
          },
        ],
      };
    });
    expect(
      await confirmAttestation(rpc, registry, transaction, expected),
    ).toMatchObject({
      author: alice,
      logIndex: 3,
      commitment: hash,
      blockNumber: 464,
    });
    head = "0x1df";
    await expect(
      confirmAttestation(rpc, registry, transaction, expected),
    ).rejects.toThrow("CONFIRMATIONS_PENDING");
    head = "0x200";
    to = bob;
    await expect(
      confirmAttestation(rpc, registry, transaction, expected),
    ).rejects.toThrow("DESTINATION_MISMATCH");
    to = registry;
    from = bob;
    await expect(
      confirmAttestation(rpc, registry, transaction, expected),
    ).rejects.toThrow("SENDER");
    from = alice;
    data = digest("a");
    await expect(
      confirmAttestation(rpc, registry, transaction, expected),
    ).rejects.toThrow("EVENT_MISMATCH");
    data = expected.data;
    blockHash = digest("c");
    await expect(
      confirmAttestation(rpc, registry, transaction, expected),
    ).rejects.toThrow("REORGANIZED");
  });
});

function transfer(
  index: number,
  from: string,
  to: string,
  raw = "10",
): ResearchTransfer {
  return {
    chainId,
    transaction: "0x" + index.toString(16).padStart(64, "0"),
    logIndex: index,
    block: 100 + index,
    blockHash: digest("e"),
    time: time("08"),
    from,
    to,
    raw,
    classification: "transfer",
  };
}
const scope = {
  chainId,
  token,
  wallet: alice,
  from: time("00"),
  to: time("16"),
  truncated: false,
};

describe("Bounded forensic checks", () => {
  it("links shared receipts to exact logs and requires the focal wallet in the transaction", () => {
    const focal = transfer(1, bob, alice);
    const other = { ...focal, logIndex: 2, to: carol };
    const self = { ...focal, logIndex: 3, to: bob };
    const zeroSource = address("0");
    const mint = { ...focal, logIndex: 4, from: zeroSource };
    const otherMint = { ...mint, logIndex: 5, to: carol };
    const unrelated = transfer(6, bob, carol);
    expect(
      sharedReceiptEvidence(
        [focal, other, self, mint, otherMint, unrelated],
        alice,
      ),
    ).toEqual([
      {
        transaction: focal.transaction,
        source: bob,
        observedAt: focal.time,
        observedRecipientCount: 2,
        evidence: [
          { transaction: focal.transaction, logIndex: 1 },
          { transaction: focal.transaction, logIndex: 2 },
        ],
      },
    ]);
    expect(sharedReceiptEvidence([focal, unrelated], alice)).toEqual([]);
  });

  it("shows circular and repeated evidence and leaves unsupported purchases unresolved", () => {
    const transfers = [
      transfer(1, alice, bob),
      transfer(2, bob, carol),
      transfer(3, carol, alice),
      transfer(4, alice, bob),
      transfer(5, alice, bob),
    ];
    const report = runForensics(
      { ...scope, transfers, swaps: [], balances: [] },
      time("17"),
    );
    expect(report.map((check) => check.result)).toEqual([
      "inconclusive",
      "observed",
      "observed",
      "insufficient_data",
      "inconclusive",
    ]);
    expect(report[1].evidence.map((row) => row.logIndex)).toEqual([1, 2, 3]);
    expect(report[2].evidence.map((row) => row.logIndex)).toEqual([1, 4, 5]);
  });

  it("requires a matching canonical swap and three snapshots for persistence", () => {
    const receipt = transfer(2, bob, alice);
    const fixtures = {
      ...scope,
      transfers: [receipt],
      swaps: [{ ...receipt, side: "buy" as const }],
      balances: [
        {
          block: 100,
          blockHash: digest("a"),
          time: time("07"),
          raw: "999999999999999999999",
        },
        {
          block: 102,
          blockHash: digest("b"),
          time: time("08"),
          raw: "1000000000000000000009",
        },
        {
          block: 103,
          blockHash: digest("c"),
          time: time("09"),
          raw: "1000000000000000000010",
        },
      ],
    };
    const results = runForensics(fixtures, time("10"));
    expect(results[0].result).toBe("observed");
    expect(results[3].result).toBe("observed");
    expect(
      runForensics(
        {
          ...fixtures,
          swaps: [{ ...fixtures.swaps[0], blockHash: digest("0") }],
        },
        time("10"),
      )[0].result,
    ).toBe("inconclusive");
  });
});

function fixtureRpc(respond: (method: string, params: unknown[]) => unknown) {
  return new EvmProvider(
    "56",
    "https://fixture.invalid",
    new HttpClient(
      "fixture",
      10000,
      async () => {},
      async (_url, init) => {
        const body = JSON.parse(String(init?.body));
        return Response.json({
          jsonrpc: "2.0",
          id: 1,
          result: respond(body.method, body.params),
        });
      },
      async () => {},
      1,
    ),
  );
}

it("reconciles integer-safe fixed-block balances and preserves unavailable decimals and index coverage", async () => {
  const amount = 987654321012345678901234567890n;
  const walletRpc = fixtureRpc((method, params) => {
    if (method === "eth_chainId") return "0x38";
    if (method === "eth_blockNumber") return "0x200";
    if (method === "eth_getBlockByNumber")
      return { number: "0x1ec", hash: digest("f"), timestamp: "0x602010" };
    if (method === "eth_getBalance") return "0x0";
    if (method === "eth_getCode") return "0x";
    if (method === "alchemy_getTokenBalances")
      return {
        address: alice,
        pageKey: "repeating-cursor",
        tokenBalances: [
          { contractAddress: token, tokenBalance: "0x1" },
          { contractAddress: carol, tokenBalance: "0x" },
        ],
      };
    const { to, data } = params[0] as { to: string; data: string };
    if (to === carol) return "0x";
    const result = data === "0x313ce567" ? 6n : amount;
    return "0x" + result.toString(16).padStart(64, "0");
  });
  const portfolio = await discoverPortfolio(
    walletRpc,
    chainId,
    alice,
    new Map(),
  );
  expect(portfolio.indexStatus).toBe("partial");
  expect(portfolio.failures).toContain("Index repeated a continuation");
  expect(portfolio.failures).toContain(
    "Some indexed balances were malformed and could not be interpreted",
  );
  expect(portfolio.assets).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        contract: null,
        balance: "0",
        source: "canonical_rpc",
      }),
      expect.objectContaining({
        contract: token,
        raw: amount.toString(),
        balance: "987654321012345678901234.56789",
        source: "canonical_rpc",
      }),
      expect.objectContaining({
        contract: carol,
        balance: null,
        raw: null,
        source: "alchemy_token_index",
      }),
    ]),
  );
});

it("reuses the direct-read budget for an observed Alpha contract when the wallet index fails", async () => {
  const calls: string[] = [];
  const rpc = fixtureRpc((method, params) => {
    calls.push(method);
    if (method === "eth_chainId") return "0x38";
    if (method === "eth_blockNumber") return "0x200";
    if (method === "eth_getBlockByNumber")
      return { number: "0x1ec", hash: digest("f"), timestamp: "0x602010" };
    if (method === "eth_getBalance") return "0x0";
    if (method === "eth_getCode") return "0x";
    if (method === "alchemy_getTokenBalances") return null;
    const { data } = params[0] as { data: string };
    return "0x" + (data === "0x313ce567" ? "6" : "f4240").padStart(64, "0");
  });
  const portfolio = await discoverPortfolio(
    rpc,
    chainId,
    alice,
    new Map([[token, 6]]),
    [token, token, bob],
  );
  expect(portfolio.indexStatus).toBe("unavailable");
  expect(portfolio.assets).toContainEqual(
    expect.objectContaining({
      contract: token,
      balance: "1",
      source: "canonical_rpc",
    }),
  );
  expect(calls.filter((method) => method === "eth_call")).toHaveLength(2);
});

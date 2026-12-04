import { randomUUID } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { expect, it, vi } from "vitest";
import {
  compareAlphaSnapshots,
  comparableAlphaSnapshot,
} from "../lib/alpha-wallet-comparison";

const fixture = vi.hoisted(() => ({
  sql: undefined as
    ReturnType<typeof import("@flownix/db").sqlClient> | undefined,
  read: vi.fn(),
}));
vi.mock("@flownix/db", async (original) => ({
  ...(await original<typeof import("@flownix/db")>()),
  sqlClient: () => {
    if (!fixture.sql) throw Error("ISOLATED_SQL_REQUIRED");
    return fixture.sql;
  },
}));
vi.mock("@flownix/core", async (original) => ({
  ...(await original<typeof import("@flownix/core")>()),
  readBscAlphaWallet: fixture.read,
}));
import { publicAlphaWallet } from "../lib/public-alpha-wallet";

const address = (n: number) => "0x" + n.toString(16).padStart(40, "0");
const block = {
  number: 99,
  hash: "0x" + "a".repeat(64),
  time: "2026-12-04T04:00:00Z",
};
const request = (ip: string) =>
  new Request("https://example.com", {
    headers: { "x-vercel-forwarded-for": ip },
  });

it.skipIf(!process.env.DATABASE_URL)(
  "deduplicates an active lease, serves its cache, and isolates trusted client and global scan budgets",
  async () => {
    expect(["localhost", "127.0.0.1"]).toContain(
      new URL(process.env.DATABASE_URL!).hostname,
    );
    const database =
      await vi.importActual<typeof import("@flownix/db")>("@flownix/db");
    const originalUrl = process.env.DATABASE_URL!;
    const schema = "wallet_gate_" + randomUUID().replaceAll("-", "");
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("NEXTAUTH_SECRET", "fixture-only-client-digest");
    try {
      await database.sqlClient().unsafe(`CREATE SCHEMA ${schema}`);
      await database.closeDb();
      const scopedUrl = new URL(originalUrl);
      scopedUrl.searchParams.set("options", `-c search_path=${schema}`);
      vi.stubEnv("DATABASE_URL", scopedUrl.toString());
      fixture.sql = database.sqlClient();
      const sql = fixture.sql;
      for (const migration of (await readdir("packages/db/migrations"))
        .filter((name) => name.endsWith(".sql"))
        .sort()) {
        await sql.unsafe(
          await readFile("packages/db/migrations/" + migration, "utf8"),
        );
      }
      await sql`INSERT INTO alpha_tokens(id,chain_id,contract,symbol,name,token_id,alpha_id,status,first_seen,last_seen,source,response_hash,metadata)
      VALUES ('test-one','56',${address(1)},'A','Alpha A','a','ALPHA_A','current',now(),now(),'fixture','f','{"decimals":18}'),
             ('test-two','56',${address(2)},'B','Alpha B','b','ALPHA_B','current',now(),now(),'fixture','f','{"decimals":18}')`;
      let signal!: () => void;
      let release!: () => void;
      const started = new Promise<void>((resolve) => {
        signal = resolve;
      });
      const proceed = new Promise<void>((resolve) => {
        release = resolve;
      });
      const balances = { block, nativeRaw: "0", balances: ["7", null] };
      fixture.read
        .mockImplementationOnce(async () => {
          signal();
          await proceed;
          return balances;
        })
        .mockResolvedValue(balances);
      const first = request("192.0.2.10");
      const second = request("198.51.100.20");
      const queued = publicAlphaWallet(address(11), first);
      await Promise.race([started, queued]);
      try {
        await expect(publicAlphaWallet(address(11), second)).resolves.toEqual({
          status: "pending",
        });
      } finally {
        release();
      }
      const result = await queued;
      expect(result).toMatchObject({
        status: "ready",
        snapshot: {
          alphaCoverage: { attempted: 2, verified: 1, unavailable: 1 },
          assets: [{ raw: "0" }, { contract: address(1), raw: "7" }],
        },
      });
      expect(await publicAlphaWallet(address(11), second)).toEqual(result);
      expect(fixture.read).toHaveBeenCalledTimes(1);
      await publicAlphaWallet(address(12), first);
      await publicAlphaWallet(address(13), first);
      await expect(publicAlphaWallet(address(14), first)).rejects.toThrow(
        "ALPHA_WALLET_RATE_LIMITED",
      );
      await expect(
        publicAlphaWallet(address(14), second),
      ).resolves.toMatchObject({ status: "ready" });
      expect(fixture.read).toHaveBeenCalledTimes(4);
      await expect(
        publicAlphaWallet(
          address(15),
          new Request("https://example.com", {
            headers: { "x-forwarded-for": "192.0.2.10" },
          }),
        ),
      ).rejects.toThrow("ALPHA_CLIENT_ID_UNAVAILABLE");
      await sql`UPDATE api_rate_limits SET hits=40 WHERE key='intelligence:wallet-public'`;
      await expect(publicAlphaWallet(address(16), second)).rejects.toThrow(
        "ALPHA_WALLET_RATE_LIMITED",
      );
      expect(fixture.read).toHaveBeenCalledTimes(4);
      if (result.status === "ready")
        expect(comparableAlphaSnapshot(result.snapshot)).toBeNull();
    } finally {
      await database.closeDb();
      fixture.sql = undefined;
      vi.stubEnv("DATABASE_URL", originalUrl);
      await database
        .sqlClient()
        .unsafe(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
      await database.closeDb();
      vi.unstubAllEnvs();
    }
  },
);

it("compares only forward observations of equivalent catalogs and distinguishes all five balance outcomes", () => {
  const positions = [1, 2, 3, 4].map((n) => ({
    contract: address(n),
    symbol: String(n),
    raw: "10",
  }));
  const first = { scope: "one", block, positions };
  const second = {
    scope: "one",
    block: { ...block, number: 100 },
    positions: [
      { ...positions[0], raw: "11" },
      { ...positions[1], raw: "9" },
      positions[2],
      { contract: address(5), symbol: "5", raw: "3" },
    ],
  };
  expect(
    compareAlphaSnapshots(first, second)?.differences.map((row) => row.status),
  ).toEqual([
    "Increased",
    "Reduced",
    "Unchanged",
    "No longer held",
    "New holding",
  ]);
  expect(compareAlphaSnapshots(first, { ...second, scope: "two" })).toBeNull();
  expect(compareAlphaSnapshots(second, first)).toBeNull();
});

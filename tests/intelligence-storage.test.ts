import { randomUUID } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { expect, it } from "vitest";
import { claimNextJob } from "../apps/worker/src/scheduler";
import {
  closeDb,
  sqlClient,
  refreshScoutFeed,
  getScoutFeed,
} from "../packages/db/src/index";

it.skipIf(!process.env.DATABASE_URL)(
  "links documents to indexed events and preserves orphaned history",
  async () => {
    const sql = sqlClient();
    const schema = "intel_" + randomUUID().replaceAll("-", "");
    const hash = (digit: string) => "0x" + digit.repeat(64);
    const address = (digit: string) => "0x" + digit.repeat(40);
    try {
      await expect(
        sql.begin(async (tx) => {
          await tx.unsafe(`CREATE SCHEMA ${schema}`);
          await tx.unsafe(`SET LOCAL search_path TO ${schema}`);
          for (const file of (await readdir("packages/db/migrations"))
            .filter((name) => name.endsWith(".sql"))
            .sort())
            await tx.unsafe(
              await readFile(`packages/db/migrations/${file}`, "utf8"),
            );
          await tx`INSERT INTO alpha_tokens(id,chain_id,contract,symbol,name,token_id,status,first_seen,last_seen,source,response_hash,metadata)
        VALUES('fixture','56',${address("1")},'FIXTURE','Rollback fixture','fixture','current',now(),now(),'fixture','fixture','{}')`;
          await tx`INSERT INTO intelligence_cases(id,token_id,wallet,document,generated_at)
        VALUES(${hash("1")},'fixture',${address("2")},'{"fixture":true}',now())`;
          const author = address("3"),
            registry = address("4"),
            transaction = hash("5"),
            document = hash("6");
          const addDocument =
            () => tx`INSERT INTO intelligence_documents(registry,hash,case_id,document,tx_hash,log_index)
        VALUES(${registry},${document},${hash("1")},'{"fixture":true}',${transaction},3)
        ON CONFLICT(registry,hash) DO NOTHING`;
          await expect(
            tx.savepoint(async () => {
              await addDocument();
            }),
          ).rejects.toMatchObject({ code: "23503" });
          const addEvent =
            () => tx`INSERT INTO intelligence_attestations(registry,tx_hash,log_index,block_number,block_hash,block_time,author,action,subject,commitment)
        VALUES(${registry},${transaction},3,10,${hash("7")},now(),${author},'finding',${hash("1")},${document}) ON CONFLICT DO NOTHING`;
          await addEvent();
          await addDocument();
          await addEvent();
          await addDocument();
          expect(await tx`SELECT hash FROM intelligence_documents`).toEqual([
            { hash: document },
          ]);
          await tx`UPDATE intelligence_attestations SET canonical=false WHERE tx_hash=${transaction}`;
          const [entry] =
            await tx`SELECT a.canonical,d.document FROM intelligence_documents d
        JOIN intelligence_attestations a USING(registry,tx_hash,log_index)`;
          expect(entry).toEqual({
            canonical: false,
            document: { fixture: true },
          });
          const mandate = hash("a"),
            transfer = hash("b");
          const configuration = sql.json({
            chainId: "56",
            wallet: address("2"),
            token: address("1"),
            author,
            windowHours: 24,
            minimumRaw: "50",
            visibility: "public",
          });
          await tx`INSERT INTO intelligence_attestations(registry,tx_hash,log_index,block_number,block_hash,block_time,author,action,subject,commitment)
            VALUES(${registry},${hash("c")},0,11,${hash("7")},now()-interval '1 hour',${author},'mandate_create',${mandate},${hash("d")})`;
          await tx`INSERT INTO intelligence_mandates(registry,id,version,active,configuration,tx_hash,log_index)
            VALUES(${registry},${mandate},1,true,${configuration},${hash("c")},0)`;
          await tx`INSERT INTO token_transfers(chain_id,tx_hash,log_index,token_id,block_number,block_hash,event_time,available_at,from_address,to_address,raw_quantity,decimals,kind,source)
            VALUES('56',${transfer},1,'fixture',12,${hash("7")},now()-interval '20 minutes',now(),${address("5")},${address("2")},100,18,'unknown_transfer','fixture')`;
          const adapter = Object.assign(tx, {
            begin: (run: (savepoint: typeof tx) => Promise<unknown>) =>
              tx.savepoint(run),
          }) as unknown as typeof sql;
          await tx`INSERT INTO alpha_tokens(id,chain_id,contract,symbol,name,token_id,status,first_seen,last_seen,source,response_hash,metadata)
            VALUES('other','56',${address("8")},'OTHER','Other stream','other','current',now(),now(),'fixture','fixture','{}')`;
          await tx`INSERT INTO worker_jobs(key,kind,payload,run_after) VALUES
            ('scan:other','scan','{"tokenId":"other","chainId":"56"}',now()-interval '2 hours'),
            ('scan:fixture','scan','{"tokenId":"fixture","chainId":"56"}',now()-interval '1 hour')`;
          expect(
            (
              await claimNextJob(
                "scout",
                ["scan"],
                [],
                adapter,
                false,
                undefined,
                registry,
              )
            )?.key,
          ).toBe("scan:fixture");
          expect(
            (await claimNextJob("baseline", ["scan"], [], adapter))?.key,
          ).toBe("scan:other");
          expect(await refreshScoutFeed(registry, adapter)).toBe(1);
          expect(await refreshScoutFeed(registry, adapter)).toBe(0);
          expect(
            (await getScoutFeed(registry, mandate, 1, adapter))?.events,
          ).toEqual([
            expect.objectContaining({
              transaction: transfer,
              direction: "received",
              raw: "100",
            }),
          ]);
          await tx`UPDATE token_transfers SET canonical=false WHERE tx_hash=${transfer}`;
          expect(
            (await getScoutFeed(registry, mandate, 1, adapter))?.events,
          ).toEqual([]);
          await tx`INSERT INTO intelligence_attestations(registry,tx_hash,log_index,block_number,block_hash,block_time,author,action,subject,commitment)
            VALUES(${registry},${hash("e")},0,13,${hash("7")},now(),${author},'mandate_deactivate',${mandate},${hash("d")})`;
          await tx`UPDATE worker_jobs SET status='done',run_after=now()-interval '1 hour' WHERE key='scan:fixture'`;
          expect(
            await claimNextJob(
              "scout",
              ["scan"],
              [],
              adapter,
              false,
              undefined,
              registry,
            ),
          ).toBeNull();
          await tx`UPDATE intelligence_scout_feed SET refreshed_at=now()-interval '2 hours'`;
          expect(await refreshScoutFeed(registry, adapter)).toBe(0);
          const fresh = sql.json({
            chainId: "56",
            wallet: address("9"),
            token: address("1"),
            author,
            windowHours: 24,
            minimumRaw: "0",
            visibility: "public",
          });
          await tx`INSERT INTO intelligence_attestations(registry,tx_hash,log_index,block_number,block_hash,block_time,author,action,subject,commitment)
            SELECT ${registry},'0x'||lpad(to_hex(200+i),64,'0'),0,100+i,${hash("7")},now()-interval '1 minute',${author},'mandate_create',
              '0x'||lpad(to_hex(300+i),64,'0'),${hash("d")} FROM generate_series(1,50) i`;
          await tx`INSERT INTO intelligence_mandates(registry,id,version,active,configuration,tx_hash,log_index)
            SELECT ${registry},'0x'||lpad(to_hex(300+i),64,'0'),1,true,${fresh},
              '0x'||lpad(to_hex(200+i),64,'0'),0 FROM generate_series(1,50) i`;
          const counts = [];
          for (let batch = 0; batch < 7; batch++)
            counts.push(await refreshScoutFeed(registry, adapter));
          expect(counts).toEqual([8, 8, 8, 8, 8, 8, 2]);
          expect(await refreshScoutFeed(registry, adapter)).toBe(0);
          throw Error("ROLLBACK_INTELLIGENCE_FIXTURE");
        }),
      ).rejects.toThrow("ROLLBACK_INTELLIGENCE_FIXTURE");
    } finally {
      await closeDb();
    }
  },
);

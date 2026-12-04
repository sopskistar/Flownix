import { explorerUrl } from "@flownix/core";
import Link from "next/link";
import { tokenCatalog } from "../../../lib/intelligence-data";
import audit from "../../../../../docs/evidence/INTELLIGENCE_PRODUCTION_SCOUT_2026_12_03.json";

const bscCoverage = audit.registryCoverage;

export const metadata = { title: "Public Alpha intelligence" };

export default async function PublicAlpha({
  searchParams,
}: {
  searchParams: Promise<{ chain?: string; page?: string }>;
}) {
  const input = await searchParams;
  const chain = input.chain === "1" ? "1" : "56";
  const page =
    typeof input.page === "string" && /^\d{1,2}$/.test(input.page)
      ? Number(input.page)
      : 0;
  const rows = await tokenCatalog(chain, 26, page * 25).catch(() => null);
  return (
    <>
      <header className="intel-intro">
        <h1>Alpha intelligence</h1>
        <p>
          Explore Binance Alpha identities by network and exact token contract.
        </p>
        <div className="intel-row">
          <Link
            className="button"
            href="/intelligence/alpha?chain=56"
            aria-current={chain === "56" ? "page" : undefined}
          >
            BNB Chain
          </Link>
          <Link
            className="button"
            href="/intelligence/alpha?chain=1"
            aria-current={chain === "1" ? "page" : undefined}
          >
            Ethereum
          </Link>
          <Link href="/intelligence/cases">Published investigations</Link>
        </div>
      </header>
      {chain === "56" && (
        <section className="intel-section">
          <h2>BNB Chain coverage</h2>
          <p className="intel-muted">
            Measured {bscCoverage.checkedAt}. The collection counts use a
            trailing 24-hour window.
          </p>
          <dl className="intel-kv">
            <dt>Current official Alpha contracts</dt>
            <dd>{bscCoverage.officialCurrent}</dd>
            <dt>Configured collection scopes</dt>
            <dd>{bscCoverage.configured}</dd>
            <dt>Contracts with a successful collection window</dt>
            <dd>{bscCoverage.completeBoundedWindowContracts24h}</dd>
            <dt>Contracts with a canonical transfer observation</dt>
            <dd>{bscCoverage.canonicalTransfersContracts24h}</dd>
            <dt>Maximum recorded blocks for one contract</dt>
            <dd>{bscCoverage.maximumSummedBlocksAcrossOneToken24h} blocks</dd>
            <dt>Contracts with full 24-hour coverage</dt>
            <dd>{bscCoverage.complete24HourCoverageProven}</dd>
          </dl>
          <p>
            The collector has partial recent coverage. The official registry
            reports listing status separately.
          </p>
        </section>
      )}
      {!rows?.length ? (
        <p>
          {rows
            ? "No indexed identities in this view."
            : "Alpha registry is temporarily unavailable."}
        </p>
      ) : (
        <ul className="intel-ledger">
          {rows.slice(0, 25).map((row) => (
            <li key={row.contract}>
              <strong>
                {row.name} ({row.symbol})
              </strong>
              <p>
                <a href={explorerUrl(chain, "token", row.contract) ?? "#"}>
                  <code>{row.contract}</code>
                </a>
              </p>
              <p>
                {row.status} · Last seen {row.lastSeen.toISOString()} · Binance
                Alpha registry
              </p>
            </li>
          ))}
        </ul>
      )}
      <div className="intel-row">
        {page > 0 && (
          <Link className="button" href={`?chain=${chain}&page=${page - 1}`}>
            Previous identities
          </Link>
        )}
        {rows && rows.length > 25 && page < 99 && (
          <Link className="button" href={`?chain=${chain}&page=${page + 1}`}>
            More identities
          </Link>
        )}
      </div>
    </>
  );
}

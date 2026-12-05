import Link from "next/link";
import { AlphaMarketTicker } from "../../../components/alpha-market-ticker";
import { alphaMarketTicker } from "../../../lib/alpha-market-ticker";
import { AlphaResearchTable } from "../../../components/alpha-research-table";
import { alphaResearchLedger } from "../../../lib/alpha-research-ledger";
import audit from "../../../../../docs/evidence/INTELLIGENCE_RENDER_AUTHORIZED_TRIAL_2026_12_05.json";

const measured = audit.coverageAfterTrial;

export const metadata = { title: "Alpha research radar" };

export default async function PublicAlpha({
  searchParams,
}: {
  searchParams: Promise<{
    chain?: string;
    page?: string;
    q?: string;
    offline?: string;
  }>;
}) {
  const input = await searchParams;
  const chain = input.chain === "1" ? "1" : "56";
  const page =
    typeof input.page === "string" && /^\d{1,2}$/.test(input.page)
      ? Number(input.page)
      : 0;
  const search = typeof input.q === "string" ? input.q.trim().slice(0, 80) : "";
  const offline = input.offline === "1";
  const [data, ticker] = await Promise.all([
    alphaResearchLedger(chain, search, offline, page).catch(() => null),
    alphaMarketTicker(chain).catch(() => []),
  ]);
  const href = (nextPage: number, nextChain = chain) => {
    const params = new URLSearchParams({
      chain: nextChain,
      page: String(nextPage),
    });
    if (search) params.set("q", search);
    if (offline) params.set("offline", "1");
    return `?${params}`;
  };

  return (
    <>
      <header className="intel-intro">
        <h1>Alpha research radar</h1>
        <p>
          Search Alpha contracts and open the latest indexed chain evidence.
        </p>
        <div className="intel-row">
          <Link
            className="button"
            href={href(0, "56")}
            aria-current={chain === "56" ? "page" : undefined}
          >
            BNB Chain
          </Link>
          <Link
            className="button"
            href={href(0, "1")}
            aria-current={chain === "1" ? "page" : undefined}
          >
            Ethereum
          </Link>
          <Link href="/intelligence/cases">Published investigations</Link>
        </div>
      </header>

      {data?.quotes && (
        <AlphaMarketTicker
          key={chain}
          chain={chain}
          initial={ticker}
          asOf={Date.now()}
        />
      )}

      {chain === "56" && (
        <section
          className="intel-alpha-coverage"
          aria-label="Audited BNB Chain coverage"
        >
          <div>
            <strong>{measured.coverage.current_bsc}</strong>
            <span>Current BSC Alpha contracts</span>
          </div>
          <div>
            <strong>
              {measured.coverage.with_complete_bounded_window_24h}
            </strong>
            <span>With a completed bounded sample</span>
          </div>
          <div>
            <strong>
              {measured.coverage.contracts_with_canonical_transfers_24h}
            </strong>
            <span>With canonical transfers</span>
          </div>
          <div>
            <strong>{measured.coverage.full_24h_with_5min_lag}</strong>
            <span>With full 24h coverage</span>
          </div>
          <p>
            Audit window ended{" "}
            <time dateTime={measured.asOf}>
              {measured.asOf.slice(0, 16).replace("T", " ")} UTC
            </time>
            . Row timestamps show the latest indexed observations.
          </p>
        </section>
      )}

      <section
        className="intel-section intel-alpha-research"
        aria-label="Alpha contract research"
      >
        <form
          className="intel-form intel-alpha-search"
          action="/intelligence/alpha"
          method="get"
        >
          <input type="hidden" name="chain" value={chain} />
          <label>
            Find a token
            <input
              type="search"
              name="q"
              maxLength={80}
              defaultValue={search}
              placeholder="Symbol, name or contract"
            />
          </label>
          <button type="submit" className="button">
            Search
          </button>
          <label className="check">
            <input
              type="checkbox"
              name="offline"
              value="1"
              defaultChecked={offline}
            />{" "}
            Include historical listings
          </label>
        </form>
        {data?.quotes ? (
          <p className="intel-muted">
            Binance Alpha market observations follow the collector schedule.
            Chain observations have separate timestamps.
          </p>
        ) : (
          <p className="intel-muted">
            Public market quotes are unavailable. Chain timestamps reflect
            indexed evidence.
          </p>
        )}
        {data?.rows.length ? (
          <AlphaResearchTable
            key={href(page)}
            chain={chain}
            rows={data.rows}
            quotes={data.quotes}
            asOf={Date.now()}
          />
        ) : (
          <p>
            {data
              ? "No contracts match these filters."
              : "Alpha evidence is temporarily unavailable."}
          </p>
        )}
        <div className="intel-row">
          {page > 0 && (
            <Link className="button" href={href(page - 1)}>
              Previous contracts
            </Link>
          )}
          {data?.more && page < 99 && (
            <Link className="button" href={href(page + 1)}>
              More contracts
            </Link>
          )}
        </div>
      </section>
    </>
  );
}

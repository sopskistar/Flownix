import Link from "next/link";
import { explorerUrl, tokenUnits } from "@flownix/core";
import rollout from "../../../../docs/evidence/INTELLIGENCE_PRODUCTION_SCOUT_2026_12_03.json";
import finding from "../../../../docs/evidence/INTELLIGENCE_GENUINE_PIEVERSE_FINDING_2026_12_03.json";
import { initialWallet } from "../../lib/intelligence-demo";
import { recentScoutOpportunities } from "../../lib/intelligence-data";
import { CaseList } from "./case-list";

const published = finding.chain.confirmation.proof;
const receipt = finding.publicVerification.canonicalDocument.evidence[0];
const coverage = rollout.registryCoverage;
const walletHref = `/intelligence/wallet?address=${initialWallet}`;
const caseHref = `/intelligence/cases/${published.subject}`;
const proofHref = `/intelligence/proof?hash=${published.commitment}`;
const utc = (value: string | Date) =>
  new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "UTC",
    timeZoneName: "short",
  }).format(new Date(value));

export default async function IntelligenceOverview() {
  const opportunities = await recentScoutOpportunities().catch(() => null);
  return (
    <div className="intel-home">
      <header className="intel-home-hero">
        <div className="intel-home-lede">
          <h1>
            Follow the flow.
            <br />
            Verify the finding.
          </h1>
          <p>
            Investigate Binance Alpha transfers, follow wallets with Scout and
            trace published research back to its evidence and Agent ID.
          </p>
          <div className="intel-row intel-home-actions">
            <Link className="button primary" href="#alpha-radar">
              Browse Alpha intelligence
            </Link>
            <Link className="button" href={walletHref}>
              Investigate a wallet
            </Link>
          </div>
        </div>
        <section
          className="intel-featured-evidence"
          aria-labelledby="featured-evidence"
        >
          <header>
            <h2 id="featured-evidence">PIEVERSE investigation</h2>
            <time dateTime={published.blockTime}>
              Published {utc(published.blockTime)}
            </time>
          </header>
          <div className="intel-evidence-amount">
            <strong>50,000</strong>
            <span>PIEVERSE sent</span>
          </div>
          <dl>
            <div>
              <dt>Observation</dt>
              <dd>Outgoing BNB Chain transfer</dd>
            </div>
            <div>
              <dt>Interpretation</dt>
              <dd>Economic purpose unverified</dd>
            </div>
            <div>
              <dt>Finding author</dt>
              <dd>sopski.ai</dd>
            </div>
          </dl>
          <div className="intel-home-evidence-links">
            <Link href={caseHref}>Inspect the evidence</Link>
            <Link href={proofHref}>Verify the finding</Link>
          </div>
        </section>
      </header>

      <section
        className="intel-coverage-line"
        aria-labelledby="bsc-coverage-heading"
      >
        <div>
          <h2 id="bsc-coverage-heading">BNB Chain coverage</h2>
          <time dateTime={coverage.checkedAt}>
            Audit at {utc(coverage.checkedAt)}
          </time>
        </div>
        <div>
          <strong>{coverage.officialCurrent}</strong>
          <span>Listed Alpha contracts</span>
        </div>
        <div>
          <strong>{coverage.completeBoundedWindowContracts24h}</strong>
          <span>With a bounded window in 24 hours</span>
        </div>
        <div>
          <strong>{coverage.complete24HourCoverageProven}</strong>
          <span>With full 24-hour coverage</span>
        </div>
        <Link href="/intelligence/alpha">View the registry</Link>
      </section>

      <section
        className="intel-home-section"
        id="alpha-radar"
        aria-labelledby="public-radar-title"
      >
        <div className="intel-home-section-head">
          <div>
            <h2 id="public-radar-title">Alpha Radar</h2>
            <p>
              Latest canonical receipts from sampled blocks. Transfer purpose
              and wider activity may be unknown.
            </p>
          </div>
          <Link href="/intelligence/scout">Set a Scout research scope</Link>
        </div>
        {opportunities?.length ? (
          <ul className="intel-radar-list">
            {opportunities.map((row) => (
              <li key={`${row.transaction}:${row.logIndex}`}>
                <div>
                  <Link
                    className="intel-radar-token"
                    href={`/intelligence/scout?wallet=${row.wallet}&token=${row.contract}`}
                  >
                    {tokenUnits(row.raw, row.decimals)} {row.symbol}
                  </Link>
                  <p>Received on BNB Chain</p>
                  <code>{row.contract}</code>
                </div>
                <div>
                  <time dateTime={row.event_time.toISOString()}>
                    {utc(row.event_time)}
                  </time>
                  <p>Collected {utc(row.available_at)}</p>
                  <a href={explorerUrl("56", "tx", row.transaction) ?? "#"}>
                    Transaction, log {row.logIndex}
                  </a>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="intel-home-empty">
            {opportunities
              ? "No canonical receipts are available in the last seven days of collected evidence."
              : "The collection feed is temporarily unavailable."}
          </p>
        )}
      </section>

      <section
        className="intel-home-section intel-home-workflow"
        aria-labelledby="research-workflow-title"
      >
        <div>
          <h2 id="research-workflow-title">Build a research trail</h2>
          <ul className="intel-ledger">
            <li>
              <Link href={walletHref}>Compare verified wallet balances</Link>
              <p>
                Inspect fixed-block Alpha holdings and see where comparable
                reads exist.
              </p>
            </li>
            <li>
              <Link href={`${caseHref}#forensics`}>
                Test interpretations in Forensics
              </Link>
              <p>
                Check repeated receipts, transaction direction and evidence
                gaps.
              </p>
            </li>
            <li>
              <Link href={proofHref}>
                Read or challenge the published finding
              </Link>
              <p>
                Recalculate the document hash and inspect the author and
                publication time.
              </p>
            </li>
            <li>
              <Link href={`${caseHref}#follow-up`}>
                Review subsequent evidence
              </Link>
              <p>
                Check observations after the evidence cutoff while preserving
                the original case.
              </p>
            </li>
          </ul>
        </div>
        <div>
          <h2>Published investigations</h2>
          <CaseList limit={3} />
          <div className="intel-home-evidence-links">
            <Link href="/intelligence/cases">Explore investigations</Link>
            <Link href="/start">
              Agent ID onboarding
            </Link>
            <a href={explorerUrl("56", "tx", receipt.transaction) ?? "#"}>
              Original PIEVERSE receipt
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

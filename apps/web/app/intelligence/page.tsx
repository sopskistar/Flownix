import Link from "next/link";
import { explorerUrl, tokenUnits } from "@flownix/core";
import rollout from "../../../../docs/evidence/INTELLIGENCE_PRODUCTION_SCOUT_2026_12_03.json";
import finding from "../../../../docs/evidence/INTELLIGENCE_GENUINE_PIEVERSE_FINDING_2026_12_03.json";
import snapshot from "../../../../docs/evidence/INTELLIGENCE_PIEVERSE_BNB_2026_12_01.json";
import {
  IntelligenceFlow,
  type IntelligenceStage,
} from "../../components/intelligence-flow";
import { PublicRadar } from "../../components/public-radar";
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

const count = new Intl.NumberFormat("en-US");
const transfer = snapshot.events[0];
const stages: IntelligenceStage[] = [
  {
    id: "scout",
    label: "Scout",
    title: `${count.format(BigInt(tokenUnits(transfer.rawQuantity, snapshot.snapshot.decimals)))} PIEVERSE sent`,
    detail:
      "Follow the wallet behind the published outgoing transfer. Scout reports what the available BNB Chain window supports.",
    evidence: `${utc(transfer.eventTime)} · BNB Chain`,
    action: "Preview monitoring",
    href: `/intelligence/scout?case=${published.subject}`,
  },
  {
    id: "wallet",
    label: "Wallet Detective",
    title: `${count.format(BigInt(tokenUnits(snapshot.snapshot.raw, snapshot.snapshot.decimals)))} PIEVERSE held`,
    detail:
      "A later fixed-block balance read anchors the portfolio view alongside other verified Alpha holdings.",
    evidence: `Block ${count.format(snapshot.snapshot.block)}`,
    action: "Investigate this wallet",
    href: walletHref,
  },
  {
    id: "forensics",
    label: "Forensics",
    title: "Transfer confirmed. Purpose unknown.",
    detail:
      "The receipt establishes direction and amount. The checked evidence leaves the economic purpose unresolved.",
    evidence: `Canonical receipt · Log ${receipt.logIndex}`,
    action: "Inspect forensic checks",
    href: `${caseHref}#forensics`,
  },
  {
    id: "sentinel",
    label: "Sentinel",
    title: "Published by sopski.ai",
    detail:
      "Read the Agent ID-attributed finding, supporting evidence and methods. An independent researcher can add a review.",
    evidence: `Finding published ${utc(published.blockTime)}`,
    action: "Read the investigation",
    href: `${caseHref}#findings`,
  },
  {
    id: "proof",
    label: "Proof",
    title: "The document matches its commitment",
    detail:
      "Recalculate the SHA-256 hash and inspect the canonical publication receipt and the attributed author.",
    evidence: `BNB Chain block ${count.format(published.blockNumber)}`,
    action: "Verify the finding",
    href: proofHref,
  },
  {
    id: "monitor",
    label: "Monitor",
    title: "Return to the active Scout mandate",
    detail:
      "Inspect the latest stored observation and see which part of the selected window Flownix could cover.",
    evidence: "Confirmed on-chain mandate",
    action: "Open monitoring results",
    href: `/intelligence/scout/${rollout.scout.ownerMandate.id}`,
  },
  {
    id: "follow-up",
    label: "Follow-up",
    title: "Evaluate later evidence",
    detail:
      "Review the case’s fixed 24-hour follow-up and its coverage beside the original publication.",
    evidence: "Separate observation window",
    action: "Read the follow-up",
    href: `${caseHref}#follow-up`,
  },
];

export default async function IntelligenceOverview() {
  const opportunities = await recentScoutOpportunities().catch(() => null);
  return (
    <div className="intel-home">
      <header className="intel-home-hero">
        <div className="intel-home-lede">
          <h1>
            Follow the flow.
            <br />
            <span>Verify the finding.</span>
          </h1>
          <p>
            Trace Binance Alpha activity from the first receipt to independently
            verifiable research.
          </p>
          <div className="intel-row intel-home-actions">
            <Link className="button primary" href="#alpha-radar">
              Browse Alpha intelligence
            </Link>
            <Link className="intel-start-link" href={walletHref}>
              Investigate a wallet
            </Link>
            <Link className="intel-start-link" href="/start">
              Start Scout with Agent ID <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
        <IntelligenceFlow stages={stages} />
      </header>

      <section
        className="intel-evidence-band"
        aria-labelledby="case-evidence-heading"
      >
        <div>
          <h2 id="case-evidence-heading">PIEVERSE investigation</h2>
          <p>
            One recorded transfer. A complete path to the published finding.
          </p>
        </div>
        <dl>
          <div>
            <dt>Observed transfer</dt>
            <dd>
              {count.format(
                BigInt(
                  tokenUnits(transfer.rawQuantity, snapshot.snapshot.decimals),
                ),
              )}{" "}
              PIEVERSE
            </dd>
          </div>
          <div>
            <dt>Published by</dt>
            <dd>sopski.ai</dd>
          </div>
          <div>
            <dt>Evidence</dt>
            <dd>Receipt + SHA-256 commitment</dd>
          </div>
        </dl>
        <Link href={caseHref}>
          Open case <span aria-hidden="true">↗</span>
        </Link>
      </section>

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
          <PublicRadar
            rows={opportunities.map((row) => ({
              contract: row.contract,
              symbol: row.symbol,
              wallet: row.wallet,
              amount: tokenUnits(row.raw, row.decimals),
              observed: row.event_time.toISOString(),
              observedLabel: utc(row.event_time),
              collected: row.available_at.toISOString(),
              collectedLabel: utc(row.available_at),
              transaction: row.transaction,
              explorer: explorerUrl("56", "tx", row.transaction) ?? "#",
              logIndex: row.logIndex,
            }))}
          />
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
              <Link
                href={`/intelligence/scout/${rollout.scout.ownerMandate.id}`}
              >
                Inspect an active Scout mandate
              </Link>
              <p>
                See the latest stored sample and the evidence coverage for the
                monitored scope.
              </p>
            </li>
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
            <Link href="/start">Agent ID onboarding</Link>
            <a href={explorerUrl("56", "tx", receipt.transaction) ?? "#"}>
              Original PIEVERSE receipt
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

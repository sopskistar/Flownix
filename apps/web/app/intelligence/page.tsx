import Link from "next/link";
import { CaseList } from "./case-list";
import { initialWallet } from "../../lib/intelligence-demo";

export default function IntelligenceOverview() {
  return (
    <>
      <header className="intel-intro">
        <h1>Proof of Intelligence</h1>
        <p>
          Flownix Sentinel helps you verify what wallets actually did and who
          stood behind each finding.
        </p>
        <Link className="button primary" href="/intelligence/cases">
          Explore investigations
        </Link>
      </header>
      <div className="intel-overview">
        <section className="intel-section" aria-labelledby="public-case-label">
          <h2 id="public-case-label">Published investigations</h2>
          <CaseList limit={5} />
        </section>
        <aside className="intel-section" aria-labelledby="research-tools-label">
          <h2 id="research-tools-label">Research tools</h2>
          <ul className="intel-ledger">
            <li>
              <Link href="/intelligence/alpha">Browse Alpha intelligence</Link>
              <p className="intel-muted">
                Find token identities by chain and contract.
              </p>
            </li>
            <li>
              <Link href={`/intelligence/wallet?address=${initialWallet}`}>
                Inspect the first wallet
              </Link>
              <p className="intel-muted">
                Read published balance snapshots and their coverage.
              </p>
            </li>
            <li>
              <Link href="/intelligence/scout">Preview a Scout mandate</Link>
              <p className="intel-muted">
                Set a wallet, observation window and transfer threshold.
              </p>
            </li>
            <li>
              <Link href="/intelligence/proof">Verify a research record</Link>
              <p className="intel-muted">
                Compare the document with its BNB Chain commitment.
              </p>
            </li>
            <li>
              <Link href="/intelligence/developers#agent-id">
                Agent ID onboarding
              </Link>
            </li>
          </ul>
        </aside>
      </div>
    </>
  );
}

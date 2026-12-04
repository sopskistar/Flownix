import Link from "next/link";
import { notFound } from "next/navigation";
import { explorerUrl, tokenUnits } from "@flownix/core";
import { caseFollowUp, publicCase } from "../../../../lib/intelligence-data";
import { findingsForCase } from "../../../../lib/intelligence-publication";

const statusLabels = {
  observed: "Observed",
  not_observed: "Not observed within coverage",
  inconclusive: "Inconclusive",
  insufficient_data: "Insufficient data",
};

export default async function CasePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const investigation = await publicCase(id);
  if (!investigation) notFound();
  const { document } = investigation;
  const [findings, followUp] = await Promise.all([
    findingsForCase(id, 20, 0),
    caseFollowUp(investigation),
  ]);
  const challenges = new Set(
    findings
      .filter(
        (row) =>
          row.document.kind === "review" &&
          row.document.reviewKind === "challenge",
      )
      .map((row) => row.target),
  );
  return (
    <>
      <header className="intel-intro">
        <Link href="/intelligence/cases">Sentinel investigations</Link>
        <h1>{document.token.symbol} wallet investigation</h1>
        <p>{document.question}</p>
        <p>
          {document.token.name} ({document.token.symbol}) on{" "}
          {document.scope.chainId === "56" ? "BNB Chain" : "Ethereum"}
        </p>
        <details className="intel-case-scope">
          <summary>Case identity and observation window</summary>
          <dl className="intel-kv">
            <dt>Case</dt>
            <dd>
              <code>{id}</code>
            </dd>
            <dt>Wallet</dt>
            <dd>
              <code>{document.scope.wallet}</code>
            </dd>
            <dt>Contract</dt>
            <dd>
              <code>{document.scope.token}</code>
            </dd>
            <dt>Window start</dt>
            <dd>{document.window.from}</dd>
            <dt>Window end</dt>
            <dd>{document.window.to}</dd>
            <dt>Status</dt>
            <dd>Open</dd>
          </dl>
        </details>
        <div className="intel-row">
          <Link
            className="button"
            href={`/intelligence/wallet?address=${document.scope.wallet}`}
          >
            Wallet portfolio
          </Link>
          <Link className="button" href={`/intelligence/scout?case=${id}`}>
            Preview monitoring
          </Link>
          <Link className="button" href={`/intelligence/proof?case=${id}`}>
            Draft a finding or review
          </Link>
        </div>
      </header>
      <div className="intel-overview">
        <section className="intel-section" id="forensics">
          <h2>Forensics</h2>
          <ul className="intel-ledger">
            {document.forensics.map((check) => (
              <li key={check.id}>
                <h3>{check.id.replaceAll("-", " ")}</h3>
                <p
                  className={
                    check.result === "insufficient_data"
                      ? "intel-warn"
                      : "intel-muted"
                  }
                >
                  {statusLabels[check.result]}
                </p>
                <p>{check.observation}</p>
                <details>
                  <summary>Method and evidence</summary>
                  <p>
                    {check.methodology}. {check.coverage.scope}.{" "}
                    {check.coverage.transfers} sampled transfers.
                  </p>
                  {check.limitations.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                  <ul>
                    {check.evidence.map((item) => (
                      <li key={`${item.transaction}:${item.logIndex}`}>
                        <a
                          href={
                            explorerUrl(item.chainId, "tx", item.transaction) ??
                            "#"
                          }
                        >
                          <code>{item.transaction}</code> log {item.logIndex}
                        </a>
                      </li>
                    ))}
                  </ul>
                </details>
              </li>
            ))}
          </ul>
        </section>
        <aside className="intel-case-evidence">
          <section className="intel-section">
            <h2>Canonical observations</h2>
            <ol className="intel-ledger intel-evidence-timeline">
              {document.transfers.slice(0, 12).map((row) => (
                <li key={`${row.transaction}:${row.logIndex}`}>
                  <a
                    href={
                      explorerUrl(row.chainId, "tx", row.transaction) ?? "#"
                    }
                  >
                    {row.to === document.scope.wallet
                      ? "Incoming"
                      : row.from === document.scope.wallet
                        ? "Outgoing"
                        : "Related"}{" "}
                    {row.classification.replaceAll("_", " ")} at block{" "}
                    {row.block}
                  </a>
                  <p className="intel-muted">
                    {row.time} / log {row.logIndex}
                  </p>
                  <p>
                    {row.decimals === undefined
                      ? `${row.raw} atomic units`
                      : `${tokenUnits(row.raw, row.decimals)} ${document.token.symbol}`}
                  </p>
                </li>
              ))}
            </ol>
            {!document.transfers.length && (
              <p>Available evidence consists of balance snapshots.</p>
            )}
            <Link href={`/api/v1/intelligence/cases/${id}`}>
              Download full case JSON
            </Link>
          </section>
          <section className="intel-section">
            <h2>Evidence gaps</h2>
            <ul>
              {document.missingEvidence
                .concat(
                  document.potentialInterpretations,
                  document.alternativeExplanations,
                )
                .map((line) => (
                  <li key={line}>{line}</li>
                ))}
            </ul>
          </section>
        </aside>
      </div>
      {followUp && (
        <section className="intel-section" id="follow-up">
          <h2>24-hour follow-up</h2>
          <p>Observation window ends {followUp.to}.</p>
          <p className="intel-muted">
            {followUp.status === "awaiting_window"
              ? "This window is still open."
              : followUp.status === "insufficient_data"
                ? "The collection has insufficient evidence for this window."
                : `${followUp.transfers.length} wallet transfers observed in partial coverage.`}
          </p>
          <Link href={`/api/v1/intelligence/follow-up/${id}`}>
            Follow-up evidence JSON
          </Link>
        </section>
      )}
      <section className="intel-section" id="findings">
        <h2>Research findings and independent reviews</h2>
        {!findings.length && (
          <p className="intel-muted">
            No confirmed findings have been published for this case.
          </p>
        )}
        <ul className="intel-ledger">
          {findings.map((row) => (
            <li key={row.hash}>
              <h3>
                <Link href={`/intelligence/proof?hash=${row.hash}`}>
                  {row.document.claim}
                </Link>
              </h3>
              <p>
                {row.document.kind === "review"
                  ? row.document.reviewKind.replaceAll("_", " ")
                  : challenges.has(row.hash)
                    ? "Disputed interpretation"
                    : row.document.category === "observation"
                      ? "Researcher observation"
                      : row.document.category.replaceAll("_", " ")}
              </p>
              <code>{row.author}</code>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

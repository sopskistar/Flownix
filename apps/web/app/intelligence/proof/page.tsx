import Link from "next/link";
import { evidenceHash } from "@flownix/core";
import {
  verifyResearch,
  pilotAvailable,
} from "../../../lib/intelligence-publication";
import { publicCase } from "../../../lib/intelligence-data";
import { DraftFinding } from "../../../components/intelligence-forms";

export const metadata = { title: "Proof verification" };
export default async function Proof({
  searchParams,
}: {
  searchParams: Promise<{ hash?: string; case?: string }>;
}) {
  const params = await searchParams;
  const hash =
    typeof params.hash === "string" ? params.hash.trim().toLowerCase() : "";
  const proof = evidenceHash.safeParse(hash).success
    ? await verifyResearch(hash).catch(() => undefined)
    : null;
  const investigation =
    typeof params.case === "string"
      ? await publicCase(params.case).catch(() => null)
      : null;
  const reference = investigation?.document.transfers[0];
  return (
    <>
      <header className="intel-intro">
        <h1>Proof verification</h1>
        <p>
          Retrieve a research document and compare its SHA-256 hash with its
          indexed BNB Chain commitment.
        </p>
      </header>
      <form className="intel-form" method="get">
        <label>
          Research document hash
          <input
            name="hash"
            defaultValue={hash}
            required
            pattern="0x[a-fA-F0-9]{64}"
          />
        </label>
        <button className="button primary">Verify record</button>
      </form>
      {hash && !proof && (
        <p className="intel-warn" role="status">
          {proof === undefined
            ? "The proof index is temporarily unavailable."
            : evidenceHash.safeParse(hash).success
              ? "No indexed record was found for this hash."
              : "Enter a 32-byte research hash."}
        </p>
      )}
      {proof && (
        <section className="intel-section intel-proof-record">
          <h2 className="intel-proof-result" data-integrity={proof.integrity}>
            {proof.integrity === "matched_indexed_commitment"
              ? "Document matches indexed commitment"
              : proof.integrity === "content_unavailable"
                ? "Document unavailable"
                : proof.integrity === "orphaned_commitment"
                  ? "Original block replaced by a chain reorganization"
                  : "Document hash mismatch"}
          </h2>
          <p>
            Integrity verification covers attribution and the published bytes.
            Treat research claims as claims.
          </p>
          <dl className="intel-kv intel-proof-ledger">
            <dt>Author</dt>
            <dd>
              <code>{proof.record.author}</code>
            </dd>
            <dt>Commitment</dt>
            <dd>
              <code>{proof.record.commitment}</code>
            </dd>
            <dt>Recalculated</dt>
            <dd>
              <code>{proof.calculatedHash ?? "Unavailable"}</code>
            </dd>
            <dt>Published</dt>
            <dd>{proof.record.block_time.toISOString()}</dd>
            <dt>Block and log</dt>
            <dd>
              {String(proof.record.block_number)} / {proof.record.log_index}
            </dd>
            <dt>Publication receipt</dt>
            <dd>
              <a href={`https://bscscan.com/tx/${proof.record.tx_hash}`}>
                <code>{proof.record.tx_hash}</code>
              </a>
            </dd>
          </dl>
          {proof.record.document && (
            <details>
              <summary>Research document</summary>
              <pre>{JSON.stringify(proof.record.document, null, 2)}</pre>
            </details>
          )}
          <Link href={`/api/v1/intelligence/proof/${hash}`}>
            Download proof JSON
          </Link>
          {proof.integrity === "matched_indexed_commitment" &&
            proof.record.document.kind !== "review" && (
              <section className="intel-section">
                <h2>Prepare an independent review</h2>
                <DraftFinding
                  pilot={pilotAvailable()}
                  caseId={proof.record.document.caseId}
                  chainId={proof.record.document.evidence[0].chainId}
                  reference={`${proof.record.document.evidence[0].transaction}/${proof.record.document.evidence[0].logIndex}`}
                  target={hash}
                  targetAuthor={proof.record.author}
                />
              </section>
            )}
          <h3>Correction and review history</h3>
          <ul>
            {proof.record.previous && (
              <li>
                <Link href={`?hash=${proof.record.previous}`}>
                  Previous finding
                </Link>
              </li>
            )}
            {proof.record.target && (
              <li>
                <Link href={`?hash=${proof.record.target}`}>
                  Reviewed finding
                </Link>
              </li>
            )}
            {proof.history.map((row) => (
              <li key={row.hash}>
                <Link href={`?hash=${row.hash}`}>
                  {row.action} by {row.author}
                </Link>
              </li>
            ))}
          </ul>
          {!proof.history.length &&
            !proof.record.previous &&
            !proof.record.target && <p>No indexed corrections or reviews.</p>}
        </section>
      )}
      {investigation && (
        <section className="intel-section">
          <h2>Draft research for {investigation.document.token.symbol}</h2>
          <p>{investigation.document.question}</p>
          <DraftFinding
            pilot={pilotAvailable()}
            caseId={investigation.id}
            chainId={investigation.document.scope.chainId}
            reference={
              reference ? `${reference.transaction}/${reference.logIndex}` : ""
            }
          />
        </section>
      )}
    </>
  );
}

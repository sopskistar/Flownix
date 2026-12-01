import Link from "next/link";

export const metadata = { title: "Intelligence API" };
const resources = [
  ["tokens/56", "Alpha universe by chain"],
  ["tokens/{chain}/{contract}", "Alpha token and linked public cases"],
  ["cases", "Case explorer"],
  ["cases/{caseHash}", "Case document"],
  ["portfolios/{address}", "Published portfolio snapshots"],
  ["wallet-activity/{caseHash}", "Transfers in the published case"],
  ["forensics/{caseHash}", "Forensic checks and limitations"],
  ["evidence/{caseHash}/{transaction}", "Published evidence references"],
  ["findings/{caseHash}", "Attributable findings and reviews"],
  ["proof/{hash}", "Research document and indexed proof"],
  ["mandates/{id}", "Mandate version history"],
  ["scout/{id}", "Current on-demand results and latest cached worker sample"],
];
export default function DeveloperApi() {
  return (
    <>
      <header className="intel-intro">
        <h1>Intelligence API</h1>
        <p>
          Fetch structured research and inspect the provenance of each
          observation.
        </p>
      </header>
      <h2>Public reads</h2>
      <p>
        Base path <code>/api/v1/intelligence</code>. Lists accept{" "}
        <code>limit</code> (1–50) and <code>offset</code> (0–9999).
      </p>
      <ul className="intel-ledger">
        {resources.map(([path, label]) => (
          <li key={path}>
            <code>GET /{path}</code>
            <p>{label}</p>
          </li>
        ))}
      </ul>
      <section className="intel-section">
        <h2>Research requests</h2>
        <p>
          <code>POST /scout</code> previews a public mandate.{" "}
          <code>POST /draft</code> normalizes a contribution for preview.{" "}
          <code>POST /submit</code> verifies a confirmed BNB Chain transaction
          and stores its document.
        </p>
        <p>
          Use <code>application/json</code>. The response envelope is{" "}
          <code>flownix-intelligence/1</code>. Rate limits return HTTP 429.
        </p>
        <p>
          Agent ID ownership is checked on-chain. Browser authorization from the
          issuing Agentic Wallet is currently unavailable.
        </p>
        <Link href="/intelligence/proof">Open Proof verification</Link>
      </section>
    </>
  );
}

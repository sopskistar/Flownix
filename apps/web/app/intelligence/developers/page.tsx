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
          and stores its document. <code>POST /wallet-discovery</code> accepts a
          single wallet address for a BNB Chain Alpha balance survey where
          enabled.
        </p>
        <p>
          Use <code>application/json</code>. The response envelope is{" "}
          <code>flownix-intelligence/1</code>. Rate limits return HTTP 429.
        </p>
        <p>
          Agent ID ownership is checked against the official BNB Chain registry.
        </p>
        <Link href="/intelligence/proof">Open Proof verification</Link>
      </section>
      <section className="intel-section" id="agent-id">
        <h2>Agent ID onboarding</h2>
        <ol>
          <li>
            Claim Agent ID using the homepage banner in Binance App Wallet.
          </li>
          <li>Explore a public case or Scout scope without signing in.</li>
          <li>
            Install the official Agentic Wallet CLI. In the Binance App, enable
            Developer Mode for the wallet that holds your Agent ID. Check the
            setting using <code>baw wallet settings --json</code>.
          </li>
          <li>
            Create a personal Scout draft. For a finding, choose a public case
            already registered on-chain and cite its evidence. To challenge a
            finding, select Independent review and reference its hash and author
            using your own Agentic Wallet.
          </li>
          <li>
            Save the original publication JSON. Use <code>POST /draft</code> to
            obtain the registry destination and calldata. Preview the exact call
            with Binance, review the network fee and authorize on your own
            device.
          </li>
          <li>
            Once confirmed, submit the original publication and public
            transaction hash through <code>POST /submit</code>. Open the active
            mandate or the returned research hash in Proof.
          </li>
        </ol>
        <p>
          Browser authorization for the exact Agentic Wallet is unverified. Keep
          wallet credentials and preview request IDs on your own device.
        </p>
        <p>
          <Link href="/intelligence/scout">Open Scout</Link>
          {" · "}
          <a href="https://web3.binance.com/en/dev-docs/products/agentic-wallet/install">
            Official CLI installation
          </a>
          {" · "}
          <a href="https://github.com/binance/binance-skills-hub/blob/main/skills/binance-web3/binance-agentic-wallet/references/external-sign.md">
            Binance external signing guide
          </a>
        </p>
      </section>
    </>
  );
}

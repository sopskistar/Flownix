import Link from "next/link";
import { evidenceAddress } from "@flownix/core";
import proof from "../../../../docs/evidence/INTELLIGENCE_GENUINE_PIEVERSE_FINDING_2026_12_03.json";
import IntelligenceLayout from "../intelligence/layout";
import {
  CopyablePrompt,
  RecoverScoutReceipt,
  ScoutPreview,
} from "../../components/intelligence-forms";
import {
  publicCase,
  recentScoutOpportunities,
} from "../../lib/intelligence-data";

import {
  configuredRegistry,
  participantSummary,
} from "../../lib/intelligence-publication";

import { mobileScoutMode, mobileScoutPrompt } from "../../lib/mobile-scout";

export const metadata = {
  title: "Get started with Scout",
  description:
    "Choose an evidence-backed research objective and prepare a Binance Agentic Wallet operation.",
};
export const dynamic = "force-dynamic";

const finding = proof.chain.confirmation.proof;

export default async function Start({
  searchParams,
}: {
  searchParams: Promise<{ wallet?: string; token?: string }>;
}) {
  const query = await searchParams;
  const registry = configuredRegistry();
  const publicMobile = mobileScoutMode() === "public";
  const [initial, receipts, participation] = await Promise.all([
    publicCase(finding.subject).catch(() => null),
    recentScoutOpportunities().catch(() => null),
    registry
      ? participantSummary(registry)
          .then((rows) => rows.length)
          .catch(() => null)
      : null,
  ]);
  const wallet = evidenceAddress.safeParse(query.wallet);
  const token = evidenceAddress.safeParse(query.token);
  const scope =
    wallet.success && token.success
      ? { chainId: "56", wallet: wallet.data, token: token.data }
      : initial?.document.scope;
  const suggestions = [
    ...new Map(
      (receipts ?? []).map((row) => [`${row.contract}:${row.wallet}`, row]),
    ).values(),
  ].slice(0, 4);
  return (
    <IntelligenceLayout>
      <header className="intel-intro">
        <h1>Start researching with Scout</h1>
        <p>
          Choose a token and wallet, preview the available evidence, then
          optionally activate the research with your Agent ID.
        </p>
        <div className="intel-row">
          <a className="button primary" href="#choose-research">
            Choose a research objective
          </a>
          <a href={publicMobile ? "#mobile-scout" : "#recover-receipt"}>
            {publicMobile
              ? "Start from your phone"
              : "I already have a transaction hash"}
          </a>
        </div>
        {participation !== null && (
          <p className="intel-muted">
            Hackathon progress: {participation === 500 ? "500+" : participation}{" "}
            of 30 distinct Agent ID wallets observed by Flownix. Binance
            determines eligibility.
          </p>
        )}
      </header>
      <section className="intel-section" aria-labelledby="get-wallet">
        <h2 id="get-wallet">Prepare your Agentic Wallet</h2>
        <ol>
          <li>
            In the official Binance app, open Wallet and claim your Agent ID
            from the Agentic Wallet banner if needed.
          </li>
          <li>
            Make sure that exact Agentic Wallet can pay BNB Smart Chain gas.
            Review Binance’s warning before enabling Developer Mode in its
            settings.
          </li>
          <li>
            Keep the Agentic Wallet address handy. Wallet credentials and
            Binance sessions stay on your device.
          </li>
        </ol>
        <p>
          Flownix research calls transfer 0 BNB. The network fee varies. Stop if
          the preview requests token approvals, funds or unrelated permissions.
        </p>
      </section>
      {publicMobile && (
        <section
          className="intel-section"
          id="mobile-scout"
          aria-labelledby="mobile-scout-title"
        >
          <h2 id="mobile-scout-title">Start Scout from your phone</h2>
          <ol>
            <li>
              Use your verified Agentic Wallet with Developer Mode active. Sign
              in to Binance AI Pro in the official app.
            </li>
            <li>
              Paste the prompt below. Review the research objective, the fresh
              independent fee estimate and the exact zero-value request on BNB
              Smart Chain.
            </li>
            <li>
              Confirm the matching, successful preview once while it is valid.
              Binance may broadcast immediately after you confirm. Use its
              native confirmation card when offered.
            </li>
            <li>
              Open the returned recovery link with your public transaction hash
              to verify and open your research.
            </li>
          </ol>
          <p>
            The network fee charged for gas can differ from the estimate. If the
            preview expires, fetch the same request again. If you already
            confirmed, recover the transaction hash before trying again.
          </p>
          <CopyablePrompt
            label="Binance AI Pro Scout prompt"
            value={mobileScoutPrompt}
          />
          <form method="get" action="/scout/recover" className="intel-form">
            <label>
              Agentic Wallet address
              <input
                name="wallet"
                required
                maxLength={42}
                pattern="0[xX][0-9A-Fa-f]{40}"
                spellCheck={false}
                autoCapitalize="none"
              />
            </label>
            <button className="button" type="submit">
              Open mobile receipt recovery
            </button>
          </form>
        </section>
      )}
      <section
        className="intel-section"
        id="choose-research"
        aria-labelledby="objective-label"
      >
        <h2 id="objective-label">Choose a research objective</h2>
        <ul className="intel-ledger">
          <li>
            <Link href="/start#choose-research">
              Follow the wallet in the published PIEVERSE case
            </Link>
            <p>Examine outgoing transfers and the underlying evidence.</p>
          </li>
          {suggestions.map((row) => (
            <li key={`${row.contract}:${row.wallet}`}>
              <Link
                href={`/start?wallet=${row.wallet}&token=${row.contract}#choose-research`}
              >
                Follow a {row.symbol} recipient
              </Link>
              <p>
                <code>{row.wallet}</code>
              </p>
              <time dateTime={row.event_time.toISOString()}>
                {row.event_time.toISOString()}
              </time>
            </li>
          ))}
        </ul>
        {!receipts && (
          <p className="intel-muted">
            Recent receipt suggestions are temporarily unavailable. The
            published case remains available.
          </p>
        )}
        <p>
          Run the evidence preview first. To activate the exact scope, choose{" "}
          <strong>Activate with your Agent ID</strong> after previewing.
        </p>
        <ScoutPreview key={`${scope?.wallet}:${scope?.token}`} scope={scope} />
      </section>
      <section className="intel-section" aria-labelledby="binance-preview">
        <h2 id="binance-preview">Preview, review and authorize</h2>
        <p>
          Save the publication JSON. The generated AI Pro prompts split the
          wallet preview from your separate authorization. Binance documents
          Agentic Wallet support. An owner preview succeeded in AI Pro.
          Authorization and receipt retrieval in AI Pro still need a genuine
          test.
        </p>
        <ol>
          <li>
            Paste the preview prompt into Binance AI Pro. Stop if it cannot
            preview the exact operation. The{" "}
            <Link href="/intelligence/developers#agent-id">
              verified Binance CLI route
            </Link>{" "}
            is available.
          </li>
          <li>
            Compare the exact calldata with Flownix’s transaction details.
            Binance may show a generic contract interaction. Check chain ID
            <code> 56</code>, your Agentic Wallet as sender, verified registry{" "}
            <code>0x583693778D5dE49A48EaD8197fE4C454d931e0ca</code>, value 0
            BNB, simulation, network fee, risks and permissions. Stop if the fee
            is unavailable or the preview differs from the prepared call.
          </li>
          <li>
            If it matches, separately authorize the exact preview in Binance.
            Review any extra confirmation in the official Binance app. If the
            preview expires, preview the same saved operation again. If it was
            already broadcast, use its transaction hash.
          </li>
        </ol>
      </section>
      <section
        className="intel-section"
        id="recover-receipt"
        aria-labelledby="receipt-label"
      >
        <h2 id="receipt-label">Recover a signed Scout draft</h2>
        <p>
          After 20 confirmations, submit the public transaction hash and the
          saved publication. Flownix checks it against the canonical chain
          receipt and opens the matching mandate.
        </p>
        <RecoverScoutReceipt />
      </section>
      <section className="intel-section" id="review">
        <h2>Review an existing finding</h2>
        <p>
          Inspect the evidence and write your own assessment from a different
          genuine Agent ID. The Proof page pre-fills the original finding and
          author. The reviewer supplies the interpretation, evidence and
          authorization.
        </p>
        <Link
          className="button"
          href={`/intelligence/proof?hash=${finding.commitment}`}
        >
          Open the published PIEVERSE finding
        </Link>
      </section>
    </IntelligenceLayout>
  );
}

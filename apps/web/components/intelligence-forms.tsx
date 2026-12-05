"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { ScoutMandateReview } from "../lib/intelligence-publication";
import type { AgenticFeeReview } from "../lib/agentic-fee-review";

const base = "/api/v1/intelligence/";
async function send(path: string, body: unknown) {
  const response = await fetch(base + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) throw Error(result.error?.code ?? "REQUEST_FAILED");
  return result.data;
}

const statuses: Record<string, string> = {
  PILOT_DISABLED: "The optional signing pilot is unavailable.",
  AGENT_ID_REQUIRED:
    "This address had no Agent ID at the checked BNB Chain block.",
  REGISTRY_UNAVAILABLE: "BNB Chain publication is unavailable.",
  SCOPE_NOT_PUBLISHED: "Choose the wallet and token from a published case.",
  DATA_UNAVAILABLE: "The data service is temporarily unavailable.",
  RECEIPT_UNAVAILABLE_OR_PENDING:
    "The receipt is unavailable or has fewer than 20 confirmations. Retry after it confirms.",
  DOCUMENT_SCOPE_OR_REFERENCE_UNAVAILABLE:
    "Check the case, evidence references and the target finding.",
  INVALID_DOCUMENT:
    "The document is missing required fields or contains invalid values.",
  ATTESTATION_REJECTED:
    "The transaction does not match the author, registry or document.",
  NO_SAVED_SNAPSHOT: "Refresh the wallet before publishing its portfolio.",
  PORTFOLIO_PUBLICATION_DISABLED: "Public portfolio sharing is disabled.",
  RATE_LIMITED:
    "The research API has reached its request limit. Try again later.",
  NO_CASE_EVIDENCE:
    "No canonical transfer or balance evidence was found for this scope and window.",
};
function feedback(error: unknown) {
  return error instanceof Error
    ? (statuses[error.message] ?? "Check the form values and try again.")
    : "The request failed.";
}
const text = (fields: FormData, name: string) =>
  String(fields.get(name) ?? "").trim();
const address = (fields: FormData, name: string) =>
  text(fields, name).toLowerCase();
const pendingScoutDraft = "flownix.scout.pending-draft.v1";

export function CopyablePrompt({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  const [status, setStatus] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus("Copied.");
    } catch {
      setStatus("Select the text to copy it manually.");
    }
  }
  return (
    <div className="intel-form">
      <label>
        {label}
        <textarea className="intel-json" value={value} readOnly />
      </label>
      <button type="button" className="button" onClick={copy}>
        Copy {label.toLowerCase()}
      </button>
      {!!status && <p role="status">{status}</p>}
    </div>
  );
}

function TransactionFeeReview({
  publication,
  onReview,
}: {
  publication: unknown;
  onReview?: (review: AgenticFeeReview | undefined) => void;
}) {
  const [review, setReview] = useState<AgenticFeeReview>();
  const [busy, setBusy] = useState(false);
  const [expired, setExpired] = useState(false);
  const [error, setError] = useState("");
  const expiresAt = review && "expiresAt" in review ? review.expiresAt : null;
  useEffect(() => {
    if (!expiresAt) return;
    const timer = setTimeout(
      () => setExpired(true),
      Math.max(0, Date.parse(expiresAt) - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [expiresAt]);
  async function checkFee() {
    setBusy(true);
    setReview(undefined);
    onReview?.(undefined);
    setExpired(false);
    setError("");
    try {
      const document =
        typeof publication === "string" ? JSON.parse(publication) : publication;
      const result: AgenticFeeReview = await send("fee-review", document);
      setReview(result);
      onReview?.(result);
    } catch (cause) {
      setError(
        cause instanceof SyntaxError
          ? statuses.INVALID_DOCUMENT
          : feedback(cause),
      );
    } finally {
      setBusy(false);
    }
  }
  const issue =
    review &&
    {
      unavailable: "The independent fee estimate is unavailable.",
      disagreement:
        "The BNB Chain sources disagreed. Do not rely on this estimate.",
      simulation_failed:
        "The independent transaction simulation failed. Do not authorize this operation.",
      stale:
        "The network data is stale. Refresh the estimate before reviewing the operation.",
      agent_id_required:
        "The checked address did not hold an Agent ID at the verified block.",
      insufficient_balance:
        "The checked balance is below the higher indicative fee.",
      estimated: "",
    }[review.status];
  return (
    <div className="intel-form">
      <button
        className="button"
        type="button"
        disabled={busy}
        onClick={checkFee}
      >
        {busy
          ? "Checking two BNB Chain sources…"
          : review
            ? "Refresh fee estimate"
            : "Check estimated network fee"}
      </button>
      <div aria-live="polite">
        {!!error && <p role="alert">{error}</p>}
        {!!issue && <p>{issue}</p>}
        {expired && <p>Fee estimate expired. Refresh the same saved draft.</p>}
        {review && "gasUnits" in review && (
          <dl className="intel-kv">
            <dt>
              {expired ? "Expired estimated fee" : "Estimated network fee"}
            </dt>
            <dd>
              {review.feeLowBnb === review.feeHighBnb
                ? review.feeHighBnb
                : `${review.feeLowBnb}–${review.feeHighBnb}`}{" "}
              BNB
            </dd>
            <dt>Estimated gas consumption</dt>
            <dd>{review.gasUnits} gas units</dd>
            <dt>Observed gas prices</dt>
            <dd>{review.gasPricesGwei.join(" / ")} gwei</dd>
            <dt>Agent ID and simulation</dt>
            <dd>Both sources passed at BNB Chain block {review.block}</dd>
            <dt>Wallet gas balance</dt>
            <dd>{review.balanceBnb} BNB at the checked block</dd>
            <dt>Estimate time</dt>
            <dd>
              <time dateTime={review.estimatedAt}>{review.estimatedAt}</time>
            </dd>
          </dl>
        )}
        <p>
          Flownix calculates the estimate independently. Binance may charge a
          different network fee. This route has no documented enforceable BNB
          fee cap.
        </p>
      </div>
    </div>
  );
}

function WalletPreviewPrompt({
  command,
  publication,
}: {
  command: string;
  publication: unknown;
}) {
  const [review, setReview] = useState<AgenticFeeReview>();
  const [checked, setChecked] = useState(false);
  const [expired, setExpired] = useState(false);
  const expiresAt = review && "expiresAt" in review ? review.expiresAt : null;
  useEffect(() => {
    if (!expiresAt) return;
    const timer = setTimeout(
      () => setExpired(true),
      Math.max(0, Date.parse(expiresAt) - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [expiresAt]);
  const prompt = [
    "Use the official Binance Agentic Wallet tools. Check whether Developer Mode is active for my exact Agentic Wallet, then use external contract-call preview only. Do not execute, broadcast, approve tokens, send funds, change settings, or ask me for credentials.",
    "If you cannot preview this exact operation with the supported Binance Wallet tools, stop and tell me. Do not substitute another transaction.",
    "If the official tool is available in this chat, use baw wallet gas-price --binanceChainId 56 --json and label the result as network prices per gas unit, separate from any transaction fee returned by Binance. Continue with preview if the gas-price tool is unavailable. Do not invent a gas price or gas limit.",
    command,
    "Show the chain, sender, recipient, value, exact calldata or operation if available, simulation, risks, permission changes, request expiry, requireConfirmation, and the fee actually returned by Binance. If Binance omits the fee, state that it is unavailable. Keep the request ID in this conversation and stop after preview.",
  ].join("\n\n");
  const authorize = [
    "I have reviewed the decoded operation, zero BNB value, fee, risks and permissions. I authorize only the successful, unexpired preview for the exact operation below. Use only the request ID already returned for that preview in this conversation, once.",
    command,
    "If you cannot identify the exact preview, it has expired, Binance did not show a transaction fee, or a transaction hash has already been reported for this draft, stop without execution. If Binance requires App confirmation, tell me to approve in my official Binance App. Return the public BNB Chain transaction hash once available. Do not create or retry another transaction.",
  ].join("\n\n");
  return (
    <details>
      <summary>Try Binance AI Pro</summary>
      <p>
        The Binance CLI path is verified. This exact Flownix operation still
        needs an end-to-end check in Binance AI Pro.
      </p>
      <TransactionFeeReview
        publication={publication}
        onReview={(value) => {
          setReview(value);
          setChecked(false);
          setExpired(false);
        }}
      />
      <CopyablePrompt label="Preview prompt" value={prompt} />
      <details>
        <summary>After reviewing a successful preview</summary>
        <p>
          Review the fee shown by Binance before using this prompt. If Binance
          omits the fee, stop. A preview with{" "}
          <code>requireConfirmation=false</code> can broadcast after your chat
          authorization without an extra app prompt.
        </p>
        <p>
          If Binance says the preview expired, reuse the same prepared
          operation. If you already authorized it, look for its public hash
          before retrying.
        </p>
        <label className="check">
          <input
            type="checkbox"
            checked={checked}
            disabled={expired || review?.status !== "estimated"}
            onChange={(event) => setChecked(event.target.checked)}
          />
          I reviewed the matching, unexpired Binance preview, including the
          transaction fee Binance displayed.
        </label>
        {checked && !expired && review?.status === "estimated" && (
          <CopyablePrompt label="Authorization prompt" value={authorize} />
        )}
      </details>
    </details>
  );
}

function ScoutTransactionReview({ review }: { review: ScoutMandateReview }) {
  return (
    <section className="intel-section" aria-label="Flownix transaction details">
      <h3>Review your Scout transaction</h3>
      <p>
        Flownix derives these details from your saved publication and registry
        call. Check the exact call, simulation and fee in Binance.
      </p>
      <dl className="intel-kv">
        <dt>Operation</dt>
        <dd>Create a Scout mandate on BNB Chain (56)</dd>
        <dt>Signing wallet</dt>
        <dd>
          <code>{review.sender}</code>
        </dd>
        <dt>Flownix registry</dt>
        <dd>
          <code>{review.recipient}</code>
        </dd>
        <dt>Transferred value</dt>
        <dd>0 BNB to Flownix. BNB Chain charges network gas.</dd>
        <dt>Token approvals</dt>
        <dd>
          None expected. A Scout mandate grants no token-spending permission.
        </dd>
        <dt>Research chain</dt>
        <dd>{review.researchChainId}</dd>
        <dt>Monitored wallet</dt>
        <dd>
          <code>{review.wallet}</code>
        </dd>
        <dt>Monitored token</dt>
        <dd>
          <code>{review.token}</code>
        </dd>
        <dt>Observation window</dt>
        <dd>{review.windowHours} hours</dd>
        <dt>Minimum transfer</dt>
        <dd>{review.minimumRaw} atomic units</dd>
      </dl>
      <details>
        <summary>Check the encoded registry arguments</summary>
        <dl className="intel-kv">
          <dt>Selector</dt>
          <dd>
            <code>{review.selector}</code>
          </dd>
          <dt>Reference</dt>
          <dd>
            <code>{review.reference}</code>
          </dd>
          <dt>Document commitment</dt>
          <dd>
            <code>{review.commitment}</code>
          </dd>
          <dt>Resulting mandate ID</dt>
          <dd>
            <code>{review.mandateId}</code>
          </dd>
        </dl>
      </details>
    </section>
  );
}
type Scope = { chainId: string; wallet: string; token: string };
type Preview = {
  hash: string;
  preview: {
    source: string;
    coverage: string;
    collectionStatus?: "recent" | "stale" | "failed" | "unsupported";
    coveredThrough?: string | null;
    lastSuccessfulUpdate: string | null;
    generatedAt: string;
    transfers: { transaction: string; logIndex: number; raw: string }[];
    sharedReceiptObservations?: {
      transaction: string;
      source: string;
      observedRecipientCount: number;
    }[];
    forensics: { id: string; observation: string }[];
  };
};

function AgenticPilot({
  publication,
  mandate = false,
  verifyBeforePreview = true,
}: {
  publication?: unknown;
  mandate?: boolean;
  verifyBeforePreview?: boolean;
}) {
  const [prepared, setPrepared] = useState<{
    block?: number;
    hash: string;
    previewCommand: string;
    mandateReview?: ScoutMandateReview | null;
  }>();
  const [envelope, setEnvelope] = useState<unknown>();
  const [result, setResult] = useState<{ id: string; hash: string }>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState("");
  async function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setPrepared(undefined);
    setResult(undefined);
    setError("");
    setSaved("");
    const document = {
      ...(publication as object),
      author: address(fields, "pilotAuthor"),
    };
    const remembered = (() => {
      try {
        return (
          envelope ??
          JSON.parse(localStorage.getItem(pendingScoutDraft) ?? "null")
        );
      } catch {
        return null;
      }
    })() as {
      type?: string;
      action?: string;
      reference?: string;
      document?: Record<string, unknown>;
    } | null;
    const sameDraft =
      remembered?.type === "mandate" &&
      remembered.action === "mandate_create" &&
      /^0x[0-9a-f]{64}$/.test(remembered.reference ?? "") &&
      remembered.document &&
      Object.keys(remembered.document).length ===
        Object.keys(document).length &&
      Object.entries(document).every(
        ([key, value]) => remembered.document?.[key] === value,
      );
    const next = mandate
      ? {
          type: "mandate",
          action: "mandate_create",
          version: 1,
          reference: sameDraft
            ? remembered.reference
            : "0x" +
              Array.from(crypto.getRandomValues(new Uint8Array(32)), (value) =>
                value.toString(16).padStart(2, "0"),
              ).join(""),
          document,
        }
      : publication;
    try {
      if (verifyBeforePreview) {
        setPrepared(
          await send("pilot", {
            publication: next,
            developerModeChecked: fields.has("modeChecked"),
          }),
        );
      } else {
        const draft = await send("draft", next);
        const author = address(fields, "pilotAuthor");
        const tx = draft.transaction;
        if (
          tx?.chainId !== 56 ||
          tx.value !== "0x0" ||
          !/^0x[0-9a-f]{40}$/.test(tx.to) ||
          !/^0x[0-9a-f]+$/.test(tx.data) ||
          !/^0x[0-9a-f]{40}$/.test(author)
        )
          throw Error("REGISTRY_UNAVAILABLE");
        setPrepared({
          hash: draft.hash,
          mandateReview: draft.mandateReview,
          previewCommand: `baw contract-call preview --binanceChainId 56 --from ${author} --to ${tx.to} --value 0 --inputData ${tx.data} --json`,
        });
      }
      setEnvelope(next);
    } catch (cause) {
      setError(feedback(cause));
    } finally {
      setBusy(false);
    }
  }
  async function index(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      setResult(
        await send("submit", {
          publication: envelope,
          transaction: address(
            new FormData(event.currentTarget),
            "pilotTransaction",
          ),
        }),
      );
    } catch (cause) {
      setError(feedback(cause));
    } finally {
      setBusy(false);
    }
  }
  return (
    <details>
      <summary>
        {verifyBeforePreview
          ? "Optional Agent ID signing pilot"
          : "Activate with your Agent ID"}
      </summary>
      <p>
        Use the exact Agentic Wallet address that holds your Agent ID. On your
        device, check Developer Mode with{" "}
        <code>baw wallet settings --json</code>.
      </p>
      <form className="intel-form" onSubmit={prepare}>
        {mandate && (
          <label>
            Agentic Wallet address
            <input name="pilotAuthor" pattern="0x[a-fA-F0-9]{40}" required />
          </label>
        )}
        <label className="check">
          <input name="modeChecked" type="checkbox" required /> I checked
          Developer Mode on my device
        </label>
        <button className="button" disabled={busy}>
          {verifyBeforePreview
            ? "Check Agent ID and prepare preview"
            : "Prepare wallet preview"}
        </button>
      </form>
      {prepared && (
        <div aria-live="polite">
          <p>
            {prepared.block
              ? `Agent ID balance verified at BNB Chain block ${prepared.block}. `
              : "Confirm Agent ID ownership and simulation in the Binance preview. "}
            The operation carries zero BNB value. Network gas applies.
          </p>
          {prepared.mandateReview && (
            <ScoutTransactionReview review={prepared.mandateReview} />
          )}
          <pre>{prepared.previewCommand}</pre>
          <WalletPreviewPrompt
            command={prepared.previewCommand}
            publication={envelope}
          />
          <details>
            <summary>
              Save your original publication JSON for receipt submission
            </summary>
            <pre>{JSON.stringify(envelope, null, 2)}</pre>
            {mandate && (
              <button
                type="button"
                className="button"
                onClick={() => {
                  try {
                    localStorage.setItem(
                      pendingScoutDraft,
                      JSON.stringify(envelope),
                    );
                    setSaved(
                      "Saved in this browser. Open the Start guide after signing to recover it.",
                    );
                  } catch {
                    setSaved(
                      "Browser storage is unavailable. Copy the publication JSON instead.",
                    );
                  }
                }}
              >
                Remember this draft on this device
              </button>
            )}
            {!!saved && <p role="status">{saved}</p>}
          </details>
          <p>
            Run the preview on your device. Review the parsed call, simulation,
            risks and permission changes with the official wallet, then
            explicitly approve through Binance’s documented flow. Return only
            the public transaction hash once broadcast.
          </p>
          {!result && (
            <form className="intel-form" onSubmit={index}>
              <label>
                Public transaction hash
                <input
                  name="pilotTransaction"
                  pattern="0x[a-fA-F0-9]{64}"
                  required
                />
              </label>
              <button className="button" disabled={busy}>
                {mandate
                  ? "Confirm mandate and activate"
                  : "Verify and publish"}
              </button>
            </form>
          )}
          {result && (
            <p>
              {mandate ? (
                <a href={`/intelligence/scout/${result.id}`}>
                  View active on-demand research
                </a>
              ) : (
                <a href={`/intelligence/proof?hash=${result.hash}`}>
                  View published proof
                </a>
              )}
            </p>
          )}
        </div>
      )}
      {error && (
        <p className="intel-warn" role="alert">
          {error}
        </p>
      )}
    </details>
  );
}

export function RecoverScoutReceipt() {
  const [hydrated, setHydrated] = useState(false);
  const [publication, setPublication] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  useEffect(() => setHydrated(true), []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setError("");
    setBusy(true);
    try {
      const doc = JSON.parse(publication);
      if (!doc || doc.type !== "mandate" || doc.action !== "mandate_create")
        throw Error("INVALID_DOCUMENT");
      const data = await send("submit", {
        publication: doc,
        transaction: address(fields, "transaction"),
      });
      setResult(data.id);
    } catch (cause) {
      setError(
        cause instanceof SyntaxError
          ? statuses.INVALID_DOCUMENT
          : feedback(cause),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      className="intel-form"
      onSubmit={submit}
      aria-busy={!hydrated || busy}
    >
      <button
        type="button"
        className="button"
        disabled={!hydrated || busy}
        onClick={() => {
          setError("");
          try {
            const value = localStorage.getItem(pendingScoutDraft);
            if (value) setPublication(value);
            else
              setError(
                "No draft is saved in this browser. Paste the publication JSON you saved before signing.",
              );
          } catch {
            setError(
              "Browser storage is unavailable. Paste your saved publication JSON.",
            );
          }
        }}
      >
        Load draft from this device
      </button>
      <label>
        Saved publication JSON
        <textarea
          className="intel-json"
          disabled={!hydrated || busy}
          required
          maxLength={19000}
          value={publication}
          onChange={(event) => setPublication(event.target.value)}
        />
      </label>
      {publication.trim() && (
        <TransactionFeeReview key={publication} publication={publication} />
      )}
      <label>
        Public transaction hash
        <input
          name="transaction"
          required
          pattern="0x[a-fA-F0-9]{64}"
          disabled={!hydrated || busy}
        />
      </label>
      <button className="button primary" disabled={!hydrated || busy}>
        {busy ? "Checking receipt…" : "Verify receipt and open Scout"}
      </button>
      {error && (
        <p role="alert" className="intel-warn">
          {error}
        </p>
      )}
      {result && (
        <a href={`/intelligence/scout/${result}`}>
          Open your Scout research results
        </a>
      )}
    </form>
  );
}

export function ScoutPreview({
  scope,
  pilot = false,
}: {
  scope?: Scope;
  pilot?: boolean;
}) {
  const [configuration, setConfiguration] = useState<unknown>();
  const [report, setReport] = useState<Preview>();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setReport(undefined);
    setError("");
    setPending(true);
    const fields = new FormData(event.currentTarget);
    try {
      const config = {
        format: "flownix-mandate/1",
        visibility: "public",
        // Preview creates no ownership or identity state. A zero author
        // cannot match a transaction sender and is only a deterministic preview default.
        author: address(fields, "author") || "0x" + "0".repeat(40),
        wallet: address(fields, "wallet"),
        token: address(fields, "token"),
        chainId: text(fields, "chain"),
        windowHours: Number(text(fields, "hours")),
        minimumRaw: text(fields, "threshold"),
      };
      setReport(await send("scout", config));
      setConfiguration(config);
    } catch (cause) {
      setError(feedback(cause));
    } finally {
      setPending(false);
    }
  }
  return (
    <>
      <form className="intel-form" onSubmit={submit}>
        <label>
          Wallet address
          <input
            name="wallet"
            defaultValue={scope?.wallet}
            pattern="0x[a-fA-F0-9]{40}"
            required
          />
        </label>
        <label>
          Alpha token contract
          <input
            name="token"
            defaultValue={scope?.token}
            pattern="0x[a-fA-F0-9]{40}"
            required
          />
        </label>
        <label>
          Network
          <select name="chain" defaultValue={scope?.chainId ?? "56"}>
            <option value="56">BNB Chain</option>
            <option value="1">Ethereum</option>
          </select>
        </label>
        <div className="intel-row">
          <label>
            Window in hours
            <input
              type="number"
              min="1"
              max="168"
              name="hours"
              defaultValue="24"
              required
            />
          </label>
          <label>
            Minimum transfer in atomic units
            <input
              name="threshold"
              inputMode="numeric"
              pattern="0|[1-9][0-9]{0,77}"
              defaultValue="0"
              required
            />
          </label>
        </div>
        <button className="button primary" disabled={pending}>
          {pending ? "Checking evidence…" : "Preview results"}
        </button>
        {error && (
          <p className="intel-warn" role="alert">
            {error}
          </p>
        )}
      </form>
      {report && (
        <section className="intel-section" aria-live="polite">
          <h2>On-demand results</h2>
          <p>
            {report.preview.source}. Coverage is {report.preview.coverage}.
          </p>
          <dl className="intel-kv">
            <dt>Collection status</dt>
            <dd>{report.preview.collectionStatus ?? "Unavailable"}</dd>
            <dt>Last collection</dt>
            <dd>{report.preview.lastSuccessfulUpdate ?? "Unavailable"}</dd>
            <dt>Collected through</dt>
            <dd>{report.preview.coveredThrough ?? "Unavailable"}</dd>
            <dt>Generated</dt>
            <dd>{report.preview.generatedAt}</dd>
            <dt>Matching transfers</dt>
            <dd>{report.preview.transfers.length} in the available sample</dd>
          </dl>
          {!!report.preview.sharedReceiptObservations?.length && (
            <>
              <h3>Shared-source receipts in the sample</h3>
              <p>
                One transaction can transfer tokens from a single sender to
                several recipients. Wallet ownership remains unverified.
              </p>
              <ul>
                {report.preview.sharedReceiptObservations.map((item) => (
                  <li key={`${item.transaction}:${item.source}`}>
                    <a href={`https://bscscan.com/tx/${item.transaction}`}>
                      {item.observedRecipientCount} observed recipients
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
          <ul>
            {report.preview.forensics.map((check) => (
              <li key={check.id}>{check.observation}</li>
            ))}
          </ul>
          <AgenticPilot
            publication={configuration}
            mandate
            verifyBeforePreview={pilot}
          />
        </section>
      )}
    </>
  );
}

export function DraftFinding({
  caseId,
  chainId,
  reference,
  target,
  targetAuthor,
  pilot = false,
}: {
  caseId: string;
  chainId: string;
  reference: string;
  target?: string;
  targetAuthor?: string;
  pilot?: boolean;
}) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [mode, setMode] = useState(target ? "review" : "finding");
  const [draft, setDraft] = useState<{
    hash: string;
    transaction: {
      to: string;
      chainId: number;
      value: string;
      data: string;
    } | null;
  }>();
  const [draftAuthor, setDraftAuthor] = useState("");
  const [publication, setPublication] = useState<unknown>();
  const [published, setPublished] = useState<string>();
  const previewCommand =
    draft?.transaction?.chainId === 56 && draft.transaction.value === "0x0"
      ? `baw contract-call preview --binanceChainId 56 --from ${draftAuthor} --to ${draft.transaction.to} --value 0 --inputData ${draft.transaction.data} --json`
      : null;
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setDraft(undefined);
    setPublished(undefined);
    setPending(true);
    const fields = new FormData(event.currentTarget);
    try {
      const [transaction, index] = text(fields, "evidence")
        .toLowerCase()
        .split("/");
      if (!index || !/^\d+$/.test(index)) throw Error("INVALID_DOCUMENT");
      const relation =
        mode === "review"
          ? {
              target: address(fields, "target"),
              targetAuthor: address(fields, "targetAuthor"),
              reviewKind: text(fields, "reviewKind"),
            }
          : mode === "correction"
            ? { previous: address(fields, "target") }
            : {};
      const payload = {
        type: "research",
        document: {
          format: "flownix-research/1",
          kind: mode,
          author: address(fields, "author"),
          caseId,
          category: text(fields, "category"),
          claim: text(fields, "claim"),
          methodology: text(fields, "methodology"),
          limitations: text(fields, "limitations"),
          alternatives: text(fields, "alternatives")
            ? [text(fields, "alternatives")]
            : [],
          evidence: [{ chainId, transaction, logIndex: Number(index) }],
          ...relation,
        },
      };
      setDraft(await send("draft", payload));
      setPublication(payload);
      setDraftAuthor(payload.document.author);
    } catch (cause) {
      setError(feedback(cause));
    } finally {
      setPending(false);
    }
  }
  async function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      const fields = new FormData(event.currentTarget);
      const result = await send("submit", {
        publication,
        transaction: address(fields, "transaction"),
      });
      setPublished(result.hash);
    } catch (cause) {
      setError(feedback(cause));
    } finally {
      setPending(false);
    }
  }
  return (
    <>
      <form className="intel-form" onSubmit={submit}>
        <label>
          Contribution
          <select
            name="kind"
            value={mode}
            onChange={(event) => {
              setMode(event.target.value);
              setDraft(undefined);
              setPublished(undefined);
              setError("");
            }}
          >
            <option value="finding">Finding</option>
            <option value="review">Independent review</option>
            <option value="correction">Correction</option>
          </select>
        </label>
        <label>
          Author’s Agent ID address
          <input name="author" pattern="0x[a-fA-F0-9]{40}" required />
        </label>
        {mode !== "finding" && (
          <label>
            Target finding hash
            <input
              name="target"
              defaultValue={target}
              pattern="0x[a-fA-F0-9]{64}"
              required
            />
          </label>
        )}
        {mode === "review" && (
          <>
            <label>
              Target author address
              <input
                name="targetAuthor"
                defaultValue={targetAuthor}
                pattern="0x[a-fA-F0-9]{40}"
                required
              />
            </label>
            <label>
              Review type
              <select name="reviewKind">
                <option value="substantiation">Substantiation</option>
                <option value="additional_evidence">Additional evidence</option>
                <option value="challenge">Challenge</option>
                <option value="missing_evidence">Missing evidence</option>
              </select>
            </label>
          </>
        )}
        <label>
          Claim type
          <select name="category">
            <option value="observation">Researcher observation</option>
            <option value="interpretation">Interpretation</option>
            <option value="insufficient_evidence">Insufficient evidence</option>
          </select>
        </label>
        <label>
          Claim
          <textarea name="claim" required maxLength={2000} />
        </label>
        <label>
          Evidence (transaction hash / log index)
          <input
            name="evidence"
            defaultValue={reference}
            pattern="0x[a-fA-F0-9]{64}/[0-9]+"
            required
          />
        </label>
        <label>
          Methodology
          <textarea name="methodology" required maxLength={2000} />
        </label>
        <label>
          Limitations
          <textarea name="limitations" required maxLength={2000} />
        </label>
        <label>
          Alternative explanation
          <input name="alternatives" maxLength={2000} />
        </label>
        <button className="button primary" disabled={pending}>
          {pending ? "Working…" : "Prepare draft"}
        </button>
      </form>
      {draft && (
        <div className="intel-section" aria-live="polite">
          <h2>Prepared draft</h2>
          <p>
            <code>{draft.hash}</code>
          </p>
          {!draft.transaction && (
            <p className="intel-warn">
              The research registry is not configured.
            </p>
          )}
          {draft.transaction && publication != null && pilot && (
            <AgenticPilot publication={publication} />
          )}
          {draft.transaction && !published && !pilot && (
            <form className="intel-form" onSubmit={confirm}>
              <p>
                Use the Binance CLI on your own device. Check Developer Mode
                with <code>baw wallet settings --json</code>, then review the
                operation, destination, simulation and fee in Binance before
                authorizing.
              </p>
              <details>
                <summary>Wallet preview command and publication JSON</summary>
                {previewCommand && <pre>{previewCommand}</pre>}
                <p>
                  Save this exact publication to recover your draft. If the
                  Binance preview expires, preview the same operation again
                  before authorizing.
                </p>
                <pre>{JSON.stringify(publication, null, 2)}</pre>
              </details>
              {previewCommand && (
                <WalletPreviewPrompt
                  command={previewCommand}
                  publication={publication}
                />
              )}
              <label>
                Confirmed transaction hash
                <input
                  name="transaction"
                  pattern="0x[a-fA-F0-9]{64}"
                  required
                />
              </label>
              <button className="button" disabled={pending}>
                Verify and publish
              </button>
            </form>
          )}
          {published && (
            <a href={`/intelligence/proof?hash=${published}`}>
              View published proof
            </a>
          )}
        </div>
      )}
      {error && (
        <p className="intel-warn" role="alert">
          {error}
        </p>
      )}
    </>
  );
}

export function OwnerPortfolioTools({
  wallet,
  chain,
  publicSnapshots = false,
}: {
  wallet: string;
  chain: string;
  publicSnapshots?: boolean;
}) {
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(
    event: FormEvent<HTMLFormElement>,
    mode:
      | "portfolio-refresh"
      | "portfolio-publish"
      | "case-publish"
      | "watch-wallet",
  ) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    setResult("");
    try {
      const data = await send(
        mode,
        mode === "portfolio-refresh"
          ? { address: wallet }
          : mode === "portfolio-publish"
            ? { address: wallet, confirmed: fields.get("share") === "on" }
            : {
                token: address(fields, "token"),
                wallet,
                chainId: chain,
                ...(mode === "watch-wallet"
                  ? { active: text(fields, "state") === "watch" }
                  : {
                      question: text(fields, "question"),
                      windowHours: Number(text(fields, "hours")),
                    }),
              },
      );
      if (mode === "case-publish")
        window.location.assign(`/intelligence/cases/${data.id}`);
      else if (mode === "portfolio-publish")
        setResult("Published the latest saved snapshots.");
      else if (mode === "watch-wallet")
        setResult(
          data.limited
            ? "The monitor budget is full."
            : data.active
              ? "Watch scope saved. Samples depend on the existing collection schedule."
              : "Owner watch scope disabled.",
        );
      else {
        setResult(
          data.rateLimited
            ? "Daily provider budget reached. Showing saved snapshots."
            : data.unavailable.length
              ? `Refresh unavailable on network(s) ${data.unavailable.join(", ")}. Showing saved snapshots.`
              : "Portfolio refreshed. Reload to see the saved snapshot.",
        );
      }
    } catch (cause) {
      setError(feedback(cause));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      <form
        className="intel-form"
        onSubmit={(event) => submit(event, "portfolio-refresh")}
      >
        <button className="button" disabled={busy}>
          {busy ? "Checking…" : "Refresh current portfolio"}
        </button>
      </form>
      {result && (
        <p role="status">
          {result}{" "}
          <button
            type="button"
            className="button"
            onClick={() => window.location.reload()}
          >
            Reload
          </button>
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      {publicSnapshots && (
        <details>
          <summary>Publish saved wallet snapshots</summary>
          <form
            className="intel-form"
            onSubmit={(event) => submit(event, "portfolio-publish")}
          >
            <label className="check">
              <input name="share" type="checkbox" required /> Share the latest
              saved snapshot per network publicly
            </label>
            <button className="button" disabled={busy}>
              Publish wallet snapshots
            </button>
          </form>
        </details>
      )}
      <details>
        <summary>Watch an Alpha token in this wallet</summary>
        <form
          className="intel-form"
          onSubmit={(event) => submit(event, "watch-wallet")}
        >
          <label>
            Alpha token contract
            <input name="token" pattern="0x[a-fA-F0-9]{40}" required />
          </label>
          <label>
            Watch state
            <select name="state">
              <option value="watch">Enable</option>
              <option value="disabled">Disable</option>
            </select>
          </label>
          <button className="button" disabled={busy}>
            Save watch scope
          </button>
        </form>
      </details>
      <details>
        <summary>Publish a Sentinel case</summary>
        <form
          className="intel-form"
          onSubmit={(event) => submit(event, "case-publish")}
        >
          <label>
            Alpha token contract
            <input name="token" pattern="0x[a-fA-F0-9]{40}" required />
          </label>
          <label>
            Research question
            <input name="question" minLength={10} maxLength={500} required />
          </label>
          <label>
            Window in hours
            <input
              type="number"
              min="1"
              max="168"
              name="hours"
              defaultValue="24"
              required
            />
          </label>
          <label className="check">
            <input type="checkbox" required /> Publish this question and its
            canonical evidence publicly
          </label>
          <button className="button" disabled={busy}>
            Publish case
          </button>
        </form>
      </details>
    </div>
  );
}

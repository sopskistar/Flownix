"use client";

import { useState, type FormEvent } from "react";
import {
  PortfolioTable,
  type DisplayPortfolio,
} from "./intelligence-portfolio-table";

const errors: Record<string, string> = {
  ALPHA_WALLET_RATE_LIMITED:
    "The lookup budget is full. Try again later or open a saved investigation.",
  INVALID_WALLET: "Enter a valid EVM wallet address.",
  ALPHA_CLIENT_ID_UNAVAILABLE:
    "Live lookup is temporarily unavailable on this host.",
  ALPHA_WALLET_RPC_UNAVAILABLE:
    "BNB Chain could not verify these balances. Try again shortly.",
};

export function AlphaWalletLookup({
  initialAddress,
}: {
  initialAddress: string;
}) {
  const [snapshot, setSnapshot] = useState<DisplayPortfolio | null>(null);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");
  async function lookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const address = String(new FormData(event.currentTarget).get("address"))
      .trim()
      .toLowerCase();
    setPending(true);
    setStatus("Checking BNB Chain balances…");
    setSnapshot(null);
    try {
      const reply = await fetch("/api/v1/intelligence/wallet-discovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address }),
        signal: AbortSignal.timeout(25000),
      });
      const result = await reply.json();
      if (reply.status === 202) {
        setStatus(
          "Another lookup is in progress for this address. Try again shortly.",
        );
      } else if (!reply.ok) {
        setStatus(
          errors[result.error?.code] ??
            "Live lookup is temporarily unavailable.",
        );
      } else {
        setSnapshot(result.data.snapshot);
        setStatus("Balance check completed.");
      }
    } catch {
      setStatus("Live lookup is temporarily unavailable.");
    } finally {
      setPending(false);
    }
  }
  return (
    <section className="intel-section" aria-labelledby="bsc-alpha-lookup">
      <h2 id="bsc-alpha-lookup">Check BNB Chain Alpha balances</h2>
      <p className="intel-muted">
        Checks the saved Alpha registry at one confirmed block. Other tokens,
        acquisition history and prices are outside this lookup.
      </p>
      <form className="intel-form" onSubmit={lookup}>
        <label>
          Wallet address for live lookup
          <input
            name="address"
            defaultValue={initialAddress}
            pattern="0x[a-fA-F0-9]{40}"
            required
          />
        </label>
        <div className="intel-row">
          <button className="button primary" disabled={pending}>
            Check BNB Chain
          </button>
        </div>
      </form>
      <p role="status">{status}</p>
      {snapshot && <PortfolioTable snapshot={snapshot} />}
    </section>
  );
}

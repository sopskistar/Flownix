"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  PortfolioTable,
  type DisplayPortfolio,
} from "./intelligence-portfolio-table";
import {
  comparableAlphaSnapshot,
  compareAlphaSnapshots,
  type ComparableAlphaSnapshot,
} from "../lib/alpha-wallet-comparison";

const errors: Record<string, string> = {
  ALPHA_WALLET_RATE_LIMITED:
    "The lookup budget is full. Try again later or open a saved investigation.",
  INVALID_WALLET: "Enter a valid EVM wallet address.",
  ALPHA_CLIENT_ID_UNAVAILABLE:
    "Live lookup is temporarily unavailable on this host.",
  ALPHA_WALLET_RPC_UNAVAILABLE:
    "BNB Chain could not verify these balances. Try again shortly.",
};
type SavedLookup = {
  latest: ComparableAlphaSnapshot;
  previous?: ComparableAlphaSnapshot;
};

export function AlphaWalletLookup({
  initialAddress,
}: {
  initialAddress: string;
}) {
  const [snapshot, setSnapshot] = useState<DisplayPortfolio | null>(null);
  const [checkedAddress, setCheckedAddress] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");
  const [changes, setChanges] =
    useState<ReturnType<typeof compareAlphaSnapshots>>(null);
  useEffect(() => setHydrated(true), []);
  async function lookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const address = String(new FormData(event.currentTarget).get("address"))
      .trim()
      .toLowerCase();
    setPending(true);
    setStatus("Checking BNB Chain balances…");
    setSnapshot(null);
    setChanges(null);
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
        setCheckedAddress(address);
        setStatus("Balance check completed.");
        const comparable = comparableAlphaSnapshot(result.data.snapshot);
        if (comparable) {
          try {
            const key = "flownix.alpha-wallet.snapshots.v1";
            const history = JSON.parse(localStorage.getItem(key) ?? "[]") as [
              string,
              SavedLookup,
            ][];
            const saved = history.find(([wallet]) => wallet === address)?.[1];
            const previous =
              saved?.latest.block.number === comparable.block.number
                ? saved?.previous
                : saved?.latest;
            if (previous)
              setChanges(compareAlphaSnapshots(previous, comparable));
            if (
              !saved ||
              saved.latest.block.number <= comparable.block.number
            ) {
              localStorage.setItem(
                key,
                JSON.stringify([
                  [address, { latest: comparable, previous }],
                  ...history
                    .filter(([wallet]) => wallet !== address)
                    .slice(0, 3),
                ]),
              );
            }
          } catch {
            // The live result is still useful without browser storage.
          }
        }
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
            disabled={!hydrated || pending}
            required
          />
        </label>
        <div className="intel-row">
          <button className="button primary" disabled={!hydrated || pending}>
            Check BNB Chain
          </button>
        </div>
      </form>
      <p role="status">{status}</p>
      {changes && (
        <section className="intel-section" aria-label="Saved wallet comparison">
          <h3>Changes since your last verified lookup</h3>
          <p>
            Blocks {changes.older.number} and {changes.newer.number}. Values are
            raw token units. This browser saves complete Alpha lookups for
            comparison.
          </p>
          <div
            className="table-scroll"
            role="region"
            aria-label="Scrollable Alpha balance comparison"
            tabIndex={0}
          >
            <table>
              <thead>
                <tr>
                  <th>Asset</th>
                  <th>Earlier</th>
                  <th>Latest</th>
                  <th>Change</th>
                </tr>
              </thead>
              <tbody>
                {changes.differences.map((row) => (
                  <tr key={row.contract}>
                    <th scope="row">
                      <a href={"https://bscscan.com/token/" + row.contract}>
                        {row.symbol}
                      </a>
                    </th>
                    <td>
                      <code>{row.oldRaw}</code>
                    </td>
                    <td>
                      <code>{row.newRaw}</code>
                    </td>
                    <td>{row.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {snapshot && (
        <PortfolioTable snapshot={snapshot} scoutWallet={checkedAddress} />
      )}
    </section>
  );
}

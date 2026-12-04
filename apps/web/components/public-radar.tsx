"use client";

import Link from "next/link";
import { useId, useState } from "react";

type RadarRow = {
  contract: string;
  symbol: string;
  wallet: string;
  amount: string;
  observed: string;
  observedLabel: string;
  collected: string;
  collectedLabel: string;
  transaction: string;
  explorer: string;
  logIndex: number;
};

function receiptAmount(amount: string) {
  const [whole, fraction] = amount.split(".");
  if (!fraction || fraction.length <= 4) return amount;
  const abbreviated = fraction.slice(0, 4).replace(/0+$/, "");
  if (whole === "0" && !abbreviated) return "<0.0001";
  return abbreviated ? `≈${whole}.${abbreviated}` : `≈${whole}`;
}

export function PublicRadar({ rows }: { rows: RadarRow[] }) {
  const filterId = useId();
  const [filter, setFilter] = useState("");
  const query = filter.trim().toLowerCase();
  const matches = rows.filter((row) =>
    [row.symbol, row.contract, row.wallet, row.transaction].some((value) =>
      value.toLowerCase().includes(query),
    ),
  );

  return (
    <>
      <div className="intel-radar-toolbar">
        <label htmlFor={filterId}>Filter captured evidence</label>
        <input
          id={filterId}
          type="search"
          placeholder="Token, wallet or transaction"
          autoComplete="off"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        />
        <span role="status">
          {matches.length} of {rows.length} receipts shown
        </span>
      </div>
      {matches.length === 0 ? (
        <p className="intel-home-empty">
          No receipts in this sample match the filter.
        </p>
      ) : (
        <ul className="intel-radar-list">
          {matches.map((row) => (
            <li key={`${row.transaction}:${row.logIndex}`}>
              <details>
                <summary>
                  <span className="intel-radar-token">
                    {receiptAmount(row.amount)} {row.symbol}
                  </span>
                  <time dateTime={row.observed}>{row.observedLabel}</time>
                  <span className="intel-radar-expand" aria-hidden="true" />
                </summary>
                <div className="intel-radar-receipt">
                  <dl className="intel-kv">
                    <dt>Observation</dt>
                    <dd>Received on BNB Chain</dd>
                    <dt>Exact amount</dt>
                    <dd>
                      {row.amount} {row.symbol}
                    </dd>
                    <dt>Token contract</dt>
                    <dd>
                      <code>{row.contract}</code>
                    </dd>
                    <dt>Recipient</dt>
                    <dd>
                      <code>{row.wallet}</code>
                    </dd>
                    <dt>Collected</dt>
                    <dd>
                      <time dateTime={row.collected}>{row.collectedLabel}</time>
                    </dd>
                  </dl>
                  <div className="intel-row">
                    <a href={row.explorer}>Transaction, log {row.logIndex}</a>
                    <Link
                      href={`/intelligence/scout?wallet=${row.wallet}&token=${row.contract}`}
                      prefetch={false}
                    >
                      Preview this scope in Scout
                    </Link>
                  </div>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

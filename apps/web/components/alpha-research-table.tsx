"use client";

import { useState } from "react";
import Link from "next/link";
import { AlphaMarketHistory } from "./alpha-market-history";
import type { AlphaResearchRow } from "../lib/alpha-research-ledger";

type Metric =
  "symbol" | "coveredThrough" | "receiptAt" | "swapAt" | "change24h";

function observationTime(value: string | null) {
  if (!value) return "Unavailable";
  return (
    <time dateTime={value}>{value.slice(0, 16).replace("T", " ")} UTC</time>
  );
}

export function AlphaResearchTable({
  chain,
  rows,
  quotes,
  asOf,
}: {
  chain: "56" | "1";
  rows: AlphaResearchRow[];
  quotes: boolean;
  asOf: number;
}) {
  const [sort, setSort] = useState<{ key: Metric; desc: boolean }>({
    key: "coveredThrough",
    desc: true,
  });
  const columns: [Metric, string][] = [
    ["symbol", "Alpha identity"],
    ["coveredThrough", "Completed chain sample"],
    ["receiptAt", "Canonical transfer"],
    ["swapAt", "Verified swap"],
  ];
  if (quotes) columns.push(["change24h", "24h market change"]);
  const sorted = [...rows].sort((left, right) => {
    const a = left[sort.key],
      b = right[sort.key];
    if (a === null || b === null) return a === b ? 0 : a === null ? 1 : -1;
    const comparison =
      sort.key === "change24h" ? Number(a) - Number(b) : a.localeCompare(b);
    return sort.desc ? -comparison : comparison;
  });

  return (
    <>
      <label className="intel-alpha-mobile-sort">
        Sort visible contracts
        <select
          value={sort.key}
          onChange={(event) => {
            const key = columns.find(
              ([column]) => column === event.target.value,
            )?.[0];
            if (key) setSort({ key, desc: key !== "symbol" });
          }}
        >
          {columns.map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <div
        role="region"
        aria-label="Alpha research rows"
        tabIndex={0}
        className="intel-alpha-scroll"
      >
        <table role="table" className="intel-alpha-table">
          <caption>Alpha evidence by contract</caption>
          <thead role="rowgroup">
            <tr role="row">
              {columns.map(([key, label]) => (
                <th
                  key={key}
                  scope="col"
                  role="columnheader"
                  aria-sort={
                    sort.key === key
                      ? sort.desc
                        ? "descending"
                        : "ascending"
                      : undefined
                  }
                >
                  <button
                    type="button"
                    onClick={() =>
                      setSort({
                        key,
                        desc: key === sort.key ? !sort.desc : key !== "symbol",
                      })
                    }
                  >
                    {label}
                    {sort.key === key && (
                      <span aria-hidden="true">{sort.desc ? "↓" : "↑"}</span>
                    )}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {sorted.map((row) => {
              const staleCollection =
                row.coveredThrough &&
                asOf - Date.parse(row.coveredThrough) > 24 * 3_600_000;
              const stalePrice =
                row.priceAt && asOf - Date.parse(row.priceAt) > 15 * 60_000;
              return (
                <tr key={row.contract} role="row">
                  <th scope="row" role="rowheader">
                    <details>
                      <summary>
                        <strong>{row.symbol}</strong> <span>{row.name}</span>
                      </summary>
                      <p>
                        {row.status === "current"
                          ? "Current Alpha listing"
                          : "Historical Alpha listing"}
                      </p>
                      <a href={row.tokenLink ?? undefined}>
                        <code>{row.contract}</code>
                      </a>
                      <p>Registry observed {observationTime(row.lastSeen)}</p>
                      {chain === "56" &&
                        row.status === "current" &&
                        row.recipient &&
                        row.receiptAt &&
                        asOf - Date.parse(row.receiptAt) <
                          7 * 24 * 3_600_000 && (
                          <Link
                            href={`/start?wallet=${row.recipient}&token=${row.contract}`}
                          >
                            Preview this receipt scope in Scout
                          </Link>
                        )}
                    </details>
                  </th>
                  <td role="cell" data-column="Completed sample">
                    <span className="intel-alpha-cell-label">
                      Completed sample
                    </span>
                    {observationTime(row.coveredThrough)}
                    {row.coveredThrough && (
                      <small>
                        {staleCollection
                          ? "Older than 24 hours"
                          : "Bounded window"}
                      </small>
                    )}
                  </td>
                  <td role="cell" data-column="Canonical transfer">
                    <span className="intel-alpha-cell-label">
                      Canonical transfer
                    </span>
                    {row.receiptLink ? (
                      <a href={row.receiptLink}>
                        {observationTime(row.receiptAt)}
                      </a>
                    ) : (
                      "Unavailable"
                    )}
                  </td>
                  <td role="cell" data-column="Verified swap">
                    <span className="intel-alpha-cell-label">
                      Verified swap
                    </span>
                    {row.swapLink ? (
                      <a href={row.swapLink}>{observationTime(row.swapAt)}</a>
                    ) : (
                      "Unavailable"
                    )}
                  </td>
                  {quotes && (
                    <td role="cell" data-column="Market">
                      <span className="intel-alpha-cell-label">Market</span>
                      {row.price ? (
                        <>
                          {row.price} {row.quote}
                          <small>
                            {row.change24h
                              ? `${Number(row.change24h).toLocaleString("en-US", { maximumFractionDigits: 2, signDisplay: "exceptZero" })}% · `
                              : ""}
                            {stalePrice
                              ? "Stale market observation"
                              : "Market observed"}{" "}
                            {observationTime(row.priceAt)}
                            {row.volume24h && (
                              <span>
                                24h volume {row.volume24h} {row.quote}
                              </span>
                            )}
                          </small>
                          <AlphaMarketHistory
                            points={row.priceHistory ?? []}
                            quote={row.quote ?? ""}
                          />
                        </>
                      ) : (
                        "Unavailable"
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

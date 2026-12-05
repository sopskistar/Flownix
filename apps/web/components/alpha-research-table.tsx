"use client";

import { useState } from "react";
import Link from "next/link";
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
    <div
      role="region"
      aria-label="Alpha research rows"
      tabIndex={0}
      className="intel-alpha-scroll"
    >
      <table className="intel-alpha-table">
        <caption>
          Sort visible contracts by identity, collection or evidence. Scroll the
          table to see more columns.
        </caption>
        <thead>
          <tr>
            {columns.map(([key, label]) => (
              <th
                key={key}
                scope="col"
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
        <tbody>
          {sorted.map((row) => {
            const staleCollection =
              row.coveredThrough &&
              asOf - Date.parse(row.coveredThrough) > 24 * 3_600_000;
            const stalePrice =
              row.priceAt && asOf - Date.parse(row.priceAt) > 15 * 60_000;
            return (
              <tr key={row.contract}>
                <th scope="row">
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
                      asOf - Date.parse(row.receiptAt) < 7 * 24 * 3_600_000 && (
                        <Link
                          href={`/start?wallet=${row.recipient}&token=${row.contract}`}
                        >
                          Preview this receipt scope in Scout
                        </Link>
                      )}
                  </details>
                </th>
                <td>
                  {observationTime(row.coveredThrough)}
                  {row.coveredThrough && (
                    <small>
                      {staleCollection
                        ? "Older than 24 hours"
                        : "Bounded window"}
                    </small>
                  )}
                </td>
                <td>
                  {row.receiptLink ? (
                    <a href={row.receiptLink}>
                      {observationTime(row.receiptAt)}
                    </a>
                  ) : (
                    "Unavailable"
                  )}
                </td>
                <td>
                  {row.swapLink ? (
                    <a href={row.swapLink}>{observationTime(row.swapAt)}</a>
                  ) : (
                    "Unavailable"
                  )}
                </td>
                {quotes && (
                  <td>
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
  );
}

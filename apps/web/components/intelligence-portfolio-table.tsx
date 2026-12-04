"use client";
import { useState } from "react";

type Activity = {
  transaction: string;
  logIndex: number;
  time: string;
  classification: string;
};
export type DisplayPortfolio = {
  chainId: string;
  capturedAt: string;
  stale: boolean;
  block: { number: number; hash: string; time: string } | null;
  entity: string;
  indexStatus: string;
  indexedPages: number;
  alphaCoverage?: {
    scopeHash?: string;
    catalogSize: number;
    catalogObservedAt: string | null;
    attempted: number;
    verified: number;
    unavailable: number;
  };
  failures: string[];
  assets: {
    contract: string | null;
    balance: string | null;
    raw: string | null;
    source: string;
    name: string | null;
    symbol: string | null;
    alpha: string | null;
    quality: string;
    price: {
      amount: string;
      currency: string;
      source: string;
      timestamp: string;
      stale: boolean;
      liquidity: string | null;
    } | null;
    estimatedValue: { amount: string; currency: string } | null;
    change: {
      raw: string;
      from?: { time: string } | null;
      to?: { time: string } | null;
    } | null;
    firstObservedReceipt: string | null;
    lastObservedTransaction: string | null;
    activity: {
      receipt: Activity | null;
      latest: Activity | null;
      acquisition: Activity | null;
      coverage: string;
    };
  }[];
};
export function PortfolioTable({
  snapshot,
  scoutWallet,
}: {
  snapshot: DisplayPortfolio;
  scoutWallet?: string;
}) {
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("evidence");
  const network = snapshot.chainId === "56" ? "BNB Chain" : "Ethereum";
  const explorer =
    snapshot.chainId === "56" ? "https://bscscan.com" : "https://etherscan.io";
  const rows = snapshot.assets.filter(
    (asset) =>
      filter === "all" ||
      (filter === "alpha"
        ? asset.alpha === "current"
        : filter === "rising"
          ? asset.change && BigInt(asset.change.raw) > 0n
          : filter === "recent"
            ? asset.activity.latest !== null
            : filter === "acquisition"
              ? asset.activity.acquisition !== null
              : asset.source === "canonical_rpc"),
  );
  rows.sort((first, second) => {
    if (sort === "activity")
      return (second.lastObservedTransaction ?? "").localeCompare(
        first.lastObservedTransaction ?? "",
      );
    if (sort === "name")
      return (first.symbol ?? first.contract ?? "").localeCompare(
        second.symbol ?? second.contract ?? "",
      );
    return (
      Number(second.source === "canonical_rpc") -
      Number(first.source === "canonical_rpc")
    );
  });
  return (
    <section className="intel-section">
      <h2>{network} holdings</h2>
      <p className="intel-muted">
        Snapshot taken {snapshot.capturedAt}
        {snapshot.stale ? " (saved snapshot)" : ""}. Account code{" "}
        {snapshot.entity === "smart_contract"
          ? "present"
          : snapshot.entity === "unidentified"
            ? "absent at the pinned block"
            : "unavailable"}
        .
      </p>
      {snapshot.block && (
        <p>
          Direct reads pinned to{" "}
          <a href={`${explorer}/block/${snapshot.block.number}`}>
            block {snapshot.block.number}
          </a>{" "}
          at {snapshot.block.time}.
        </p>
      )}
      {snapshot.alphaCoverage && (
        <p className="intel-muted">
          Verified {snapshot.alphaCoverage.verified} of{" "}
          {snapshot.alphaCoverage.attempted} attempted Alpha contracts.{" "}
          {snapshot.alphaCoverage.unavailable} reads unavailable. Saved registry{" "}
          {snapshot.alphaCoverage.catalogSize} contracts
          {snapshot.alphaCoverage.catalogObservedAt
            ? ` as observed on ${snapshot.alphaCoverage.catalogObservedAt}`
            : ""}
          . The lookup shows positive Alpha balances and the native balance.
        </p>
      )}
      {snapshot.indexStatus === "alpha_direct" ? (
        <p>
          Fixed-block Alpha balance survey. Full portfolio history and
          valuations are unavailable here.
        </p>
      ) : snapshot.indexStatus === "curated" ? (
        <p className="intel-warn">
          Selected fixed-block holdings. Other holdings and current balances may
          differ.
        </p>
      ) : (
        <p className="intel-warn">
          Token discovery{" "}
          {snapshot.indexStatus === "exhausted"
            ? "reached the end of the index"
            : snapshot.indexStatus}
          . {snapshot.indexedPages} index{" "}
          {snapshot.indexedPages === 1 ? "page" : "pages"} read. Indexed-only
          balances can reflect another block.
        </p>
      )}
      {!!snapshot.failures.length && (
        <ul>
          {snapshot.failures.map((failure) => (
            <li key={failure}>{failure}</li>
          ))}
        </ul>
      )}
      <label>
        Holdings filter{" "}
        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="all">All discovered assets</option>
          <option value="alpha">Current Alpha research candidates</option>
          <option value="verified">Verified by direct RPC</option>
          <option value="recent">Observed activity</option>
          <option value="acquisition">Verified purchases</option>
          <option value="rising">Increasing between saved snapshots</option>
        </select>
      </label>
      <label>
        Sort holdings{" "}
        <select value={sort} onChange={(event) => setSort(event.target.value)}>
          <option value="evidence">Fixed-block reads first</option>
          <option value="name">Asset name</option>
          <option value="activity">Latest observed transaction</option>
        </select>
      </label>
      <div
        className="table-scroll"
        role="region"
        aria-label={`Scrollable ${network} holdings`}
        tabIndex={0}
      >
        <table>
          <thead>
            <tr>
              <th>Asset</th>
              <th>Balance</th>
              <th>Quote and estimate</th>
              <th>Evidence and quality</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((asset) => (
              <tr key={asset.contract ?? "native"}>
                <td>
                  {asset.name ?? "Unclassified token"}
                  {asset.symbol &&
                    asset.symbol !== asset.name &&
                    ` (${asset.symbol})`}
                  {asset.contract ? (
                    <small>
                      <a href={`${explorer}/token/${asset.contract}`}>
                        <code>{asset.contract}</code>
                      </a>
                    </small>
                  ) : (
                    <small>Native asset</small>
                  )}
                  {asset.alpha === "current" && (
                    <small>Current Alpha listing</small>
                  )}
                  {scoutWallet &&
                    asset.contract &&
                    asset.alpha === "current" && (
                      <small>
                        <a
                          href={`/intelligence/scout?wallet=${scoutWallet}&token=${asset.contract}`}
                        >
                          Preview Scout evidence
                        </a>
                      </small>
                    )}
                </td>
                <td>
                  <code>
                    {asset.balance ??
                      (asset.raw === null
                        ? "Unavailable"
                        : `${asset.raw} atomic units`)}
                  </code>
                  {asset.change && (
                    <small>
                      Snapshot change {asset.change.raw} atomic units
                      {asset.change.from && (
                        <> since {asset.change.from.time}</>
                      )}
                    </small>
                  )}
                </td>
                <td>
                  {asset.price ? (
                    <>
                      {asset.price.amount} {asset.price.currency}
                      <small>
                        {asset.price.timestamp}
                        {asset.price.stale ? " (stale)" : ""}
                      </small>
                      <small>{asset.price.source}</small>
                      <small>
                        {asset.estimatedValue
                          ? `${asset.estimatedValue.amount} ${asset.estimatedValue.currency} nominal`
                          : "Valuation unavailable"}
                      </small>
                    </>
                  ) : (
                    "Unavailable"
                  )}
                </td>
                <td>
                  {asset.source === "canonical_rpc"
                    ? "Fixed-block RPC"
                    : asset.source === "alchemy_token_index"
                      ? "Indexed balance"
                      : "Balance unavailable"}
                  {asset.quality === "unclassified_token" && (
                    <small>Unclassified or spam possible</small>
                  )}
                  {asset.firstObservedReceipt && (
                    <small>
                      First receipt in sample {asset.firstObservedReceipt}
                    </small>
                  )}
                  {asset.activity.latest && (
                    <small>
                      <a
                        href={`${explorer}/tx/${asset.activity.latest.transaction}`}
                      >
                        Latest{" "}
                        {asset.activity.latest.classification.replaceAll(
                          "_",
                          " ",
                        )}
                      </a>{" "}
                      {asset.activity.latest.time}
                    </small>
                  )}
                  {asset.activity.acquisition && (
                    <small>
                      <a
                        href={`${explorer}/tx/${asset.activity.acquisition.transaction}`}
                      >
                        Verified swap purchase
                      </a>
                    </small>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && <p>No assets match this filter.</p>}
      <p className="intel-muted">
        Activity reflects published cases or a bounded sample in the owner
        workspace. Receipts alone do not establish acquisitions. Complete
        24-hour, 7-day and 30-day changes are unavailable. Any nominal estimate
        is sensitive to liquidity.
      </p>
    </section>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { AlphaTickerQuote } from "../lib/alpha-market-ticker";

export function AlphaMarketTicker({
  chain,
  initial,
  asOf,
}: {
  chain: "56" | "1";
  initial: AlphaTickerQuote[];
  asOf: number;
}) {
  const [quotes, setQuotes] = useState(
    initial.map((quote) => ({ ...quote, movement: "" })),
  );
  const [unavailable, setUnavailable] = useState(false);
  const [checkedAt, setCheckedAt] = useState(asOf);
  useEffect(() => {
    const controller = new AbortController();
    let pending = false;
    const timer = window.setInterval(async () => {
      if (document.hidden || pending) return;
      pending = true;
      try {
        const response = await fetch(
          `/api/v1/intelligence/market-ticker?chain=${chain}`,
          {
            signal: controller.signal,
          },
        );
        if (!response.ok) throw Error("Market data unavailable");
        const { data }: { data: AlphaTickerQuote[] } = await response.json();
        setQuotes((previous) => {
          const known = new Map(
            previous.map((quote) => [quote.contract, quote]),
          );
          return data.map((quote) => {
            const old = known.get(quote.contract);
            if (
              old &&
              Date.parse(quote.observedAt) < Date.parse(old.observedAt)
            )
              return { ...old, movement: "" };
            const change =
              old?.quote === quote.quote
                ? Number(quote.price) - Number(old.price)
                : 0;
            return {
              ...quote,
              movement: change > 0 ? "up" : change < 0 ? "down" : "",
            };
          });
        });
        setUnavailable(false);
      } catch {
        if (!controller.signal.aborted) setUnavailable(true);
      } finally {
        pending = false;
        if (!controller.signal.aborted) setCheckedAt(Date.now());
      }
    }, 60000);
    return () => {
      window.clearInterval(timer);
      controller.abort();
    };
  }, [chain]);

  return (
    <section
      className="intel-market-ticker"
      aria-label="Binance Alpha market ticker"
    >
      <h2>Binance Alpha market ticker</h2>
      {unavailable && (
        <p role="status">
          Refresh unavailable. Showing the last observations received.
        </p>
      )}
      {!quotes.length && (
        <p>No market observations are available in this window.</p>
      )}
      <ul>
        {quotes.map((quote) => (
          <li key={quote.contract}>
            <Link href={`?chain=${chain}&q=${quote.contract}`}>
              {quote.symbol}
            </Link>
            <strong key={quote.observedAt} data-movement={quote.movement}>
              {quote.price} {quote.quote}
            </strong>
            {quote.change !== null && (
              <small>
                {Number(quote.change).toLocaleString("en-US", {
                  signDisplay: "exceptZero",
                  maximumFractionDigits: 2,
                })}
                % over 24h
              </small>
            )}
            {checkedAt - Date.parse(quote.observedAt) > 15 * 60_000 && (
              <small>Stale observation</small>
            )}
            <time dateTime={quote.observedAt}>
              {quote.observedAt.slice(0, 16).replace("T", " ")} UTC
            </time>
          </li>
        ))}
      </ul>
    </section>
  );
}

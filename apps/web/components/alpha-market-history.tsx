"use client";

import { useState } from "react";
import type { AlphaQuotePoint } from "../lib/alpha-research-ledger";

export function AlphaMarketHistory({
  points,
  quote,
}: {
  points: AlphaQuotePoint[];
  quote: string;
}) {
  const [chosen, setChosen] = useState(-1);
  const samples = points
    .map((point) => ({
      ...point,
      time: Date.parse(point.at),
      amount: Number(point.price),
    }))
    .filter(
      (point) =>
        Number.isFinite(point.time) &&
        Number.isFinite(point.amount) &&
        point.amount > 0,
    );
  if (samples.length < 2) return <small>Price history unavailable</small>;
  const low = Math.min(...samples.map((point) => point.amount));
  const high = Math.max(...samples.map((point) => point.amount));
  const start = samples[0].time;
  const span = samples[samples.length - 1].time - start || 1;
  const plot = samples.map((point) => ({
    x: 4 + (112 * (point.time - start)) / span,
    y: high === low ? 22 : 40 - (36 * (point.amount - low)) / (high - low),
    point,
  }));
  const selection =
    chosen < 0 ? plot.length - 1 : Math.min(chosen, plot.length - 1);
  const { x, y, point } = plot[selection];

  return (
    <details className="intel-market-history">
      <summary>Price history</summary>
      <svg
        viewBox="0 0 120 44"
        role="img"
        aria-label={`Observed prices in ${quote}`}
      >
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          points={plot.map(({ x, y }) => `${x},${y}`).join(" ")}
        />
        <circle cx={x} cy={y} r="3" fill="currentColor" />
      </svg>
      <label>
        Price observation
        <input
          type="range"
          min={0}
          max={plot.length - 1}
          value={selection}
          onChange={(event) => setChosen(Number(event.target.value))}
          aria-valuetext={`${point.price} ${quote} at ${new Date(point.time).toISOString()}`}
        />
      </label>
      <p>
        Latest recorded price is{" "}
        {((1 - samples[samples.length - 1].amount / high) * 100).toFixed(2)}%
        below the highest of these {samples.length} recorded prices.
      </p>
      <p>
        {point.price} {quote}{" "}
        <time dateTime={point.at}>
          {new Date(point.time).toISOString().slice(0, 16).replace("T", " ")}{" "}
          UTC
        </time>
      </p>
    </details>
  );
}

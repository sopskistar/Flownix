"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const storageKey = "flownix.scout.followed.v1";
type Visit = { at: string; events: string[] };
type Saved = {
  id: string;
  label: string;
  latest: Visit | null;
  previous: Visit | null;
};

function readSaved(): Saved[] {
  try {
    const values: unknown = JSON.parse(
      localStorage.getItem(storageKey) ?? "[]",
    );
    if (!Array.isArray(values)) return [];
    return values
      .filter(
        (value) =>
          value &&
          typeof value.label === "string" &&
          /^0x[0-9a-f]{64}$/.test(value.id),
      )
      .slice(0, 20);
  } catch {
    return [];
  }
}

export function ScoutFollow({
  id,
  label,
  sample,
}: {
  id: string;
  label: string;
  sample: Visit | null;
}) {
  const [entry, setEntry] = useState<Saved | null>(null);
  const [error, setError] = useState("");
  const at = sample?.at;
  const events = sample?.events.join(",") ?? "";
  useEffect(() => {
    const saved = readSaved();
    const current = saved.find((item) => item.id === id);
    if (!current) return;
    const next =
      at && (!current.latest || at > current.latest.at)
        ? {
            ...current,
            latest: { at, events: events ? events.split(",") : [] },
            previous: current.latest,
          }
        : current;
    if (next !== current) {
      try {
        localStorage.setItem(
          storageKey,
          JSON.stringify(saved.map((item) => (item.id === id ? next : item))),
        );
      } catch {
        setError("Browser storage is unavailable.");
      }
    }
    setEntry(next);
  }, [id, at, events]);
  function toggle() {
    setError("");
    const saved = readSaved().filter((item) => item.id !== id);
    const next = entry ? null : { id, label, latest: sample, previous: null };
    if (next && saved.length >= 20) {
      setError("Remove a saved mandate before adding another.");
      return;
    }
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify(next ? [...saved, next] : saved),
      );
      setEntry(next);
    } catch {
      setError("Browser storage is unavailable.");
    }
  }
  const earlier = entry?.previous;
  return (
    <div className="intel-follow">
      <button className="button" aria-pressed={entry !== null} onClick={toggle}>
        {entry ? "Remove saved mandate" : "Save mandate on this device"}
      </button>
      {earlier && sample && sample.at === entry?.latest?.at && (
        <p aria-live="polite">
          {
            sample.events.filter((event) => !earlier.events.includes(event))
              .length
          }{" "}
          matching events in this sample were absent from the saved sample at{" "}
          {earlier.at}. Both samples are partial.
        </p>
      )}
      {entry && !earlier && (
        <p>
          Saved on this device. Return after the next worker sample to compare
          results.
        </p>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

export function SavedScoutList() {
  const [saved, setSaved] = useState<Saved[]>([]);
  useEffect(() => setSaved(readSaved()), []);
  if (!saved.length) return null;
  return (
    <section className="intel-section" aria-labelledby="saved-scout-label">
      <h2 id="saved-scout-label">Saved on this device</h2>
      <ul className="intel-ledger">
        {saved.map((item) => (
          <li key={item.id}>
            <Link href={`/intelligence/scout/${item.id}`}>{item.label}</Link>
            {item.latest && <p>Last saved worker sample {item.latest.at}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

"use client";
export default function IntelligenceError({ reset }: { reset: () => void }) {
  return (
    <section aria-labelledby="research-error">
      <h1 id="research-error">Public research is temporarily unavailable</h1>
      <button className="button" onClick={reset}>
        Try again
      </button>
    </section>
  );
}

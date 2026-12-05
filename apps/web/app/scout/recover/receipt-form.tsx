"use client";

import { useState, type FormEvent } from "react";

export function ReceiptForm({ wallet }: { wallet: string }) {
  const [feedback, setFeedback] = useState("");
  const [pending, setPending] = useState(false);

  async function recover(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const transaction = new FormData(event.currentTarget).get("transaction");
    setPending(true);
    setFeedback("");
    try {
      const response = await fetch("/scout/recover/receipt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wallet, transaction }),
      });
      const result = await response.json();
      if (
        response.ok &&
        /^\/intelligence\/scout\/0x[0-9a-f]{64}$/.test(result.result)
      ) {
        window.location.assign(result.result);
        return;
      }
      setFeedback(
        result.message ??
          "Could not verify the receipt. Keep the existing hash and try again.",
      );
    } catch {
      setFeedback(
        "Could not reach Flownix. Keep the existing hash and try again.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="intel-row" onSubmit={recover}>
      <label>
        Public transaction hash
        <input
          name="transaction"
          required
          pattern="0x[0-9a-fA-F]{64}"
          maxLength={66}
          autoCapitalize="none"
          spellCheck={false}
        />
      </label>
      <button type="submit" disabled={pending}>
        {pending ? "Checking receipt…" : "Verify receipt"}
      </button>
      {feedback && <p role="alert">{feedback}</p>}
    </form>
  );
}

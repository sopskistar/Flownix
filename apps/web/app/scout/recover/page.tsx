import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import IntelligenceLayout from "../../intelligence/layout";
import {
  mobileScoutDraft,
  mobileScoutPrompt,
  mobileScoutReceipt,
} from "../../../lib/mobile-scout";
import { reserveIntelligence } from "../../../lib/intelligence-access";
import { ReceiptForm } from "./receipt-form";
import { CopyablePrompt } from "../../../components/intelligence-forms";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Recover your mobile Scout result",
  robots: { index: false, follow: false },
};

export default async function Recover({
  searchParams,
}: {
  searchParams: Promise<{ wallet?: string | string[] }>;
}) {
  const { wallet } = await searchParams;
  const draft = typeof wallet === "string" && (await mobileScoutDraft(wallet));
  if (!draft) notFound();
  if (
    (await reserveIntelligence("mobile-scout")) &&
    (await mobileScoutReceipt(draft))
  )
    redirect(draft.result);
  return (
    <IntelligenceLayout>
      <header className="intel-intro">
        <h1>Recover your {draft.symbol} Scout</h1>
        <p>
          Open this page again to check for an indexed result. If Binance AI Pro
          already sent the transaction, paste its public hash below. Keep the
          same hash if verification is pending.
        </p>
        <ReceiptForm wallet={draft.author} />
      </header>
      <section className="intel-section">
        <h2>Prepare in Binance AI Pro</h2>
        <p>
          If you have not sent a transaction, copy the prompt. If the preview
          expires before you authorize it, use the same prompt to review the
          original request again.
        </p>
        <CopyablePrompt
          label="Binance AI Pro Scout prompt"
          value={mobileScoutPrompt}
        />
        <Link href="/start">Agent ID and Developer Mode guide</Link>
      </section>
    </IntelligenceLayout>
  );
}

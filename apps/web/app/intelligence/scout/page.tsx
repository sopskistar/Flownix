import Link from "next/link";
import { ScoutPreview } from "../../../components/intelligence-forms";
import { SavedScoutList } from "../../../components/scout-follow";
import { evidenceAddress, explorerUrl } from "@flownix/core";
import {
  publicCase,
  recentScoutOpportunities,
} from "../../../lib/intelligence-data";
import {
  publicMandates,
  pilotAvailable,
} from "../../../lib/intelligence-publication";

export const metadata = { title: "Scout research mandates" };
export default async function Scout({
  searchParams,
}: {
  searchParams: Promise<{ case?: string; wallet?: string; token?: string }>;
}) {
  const params = await searchParams;
  const investigation =
    typeof params.case === "string"
      ? await publicCase(params.case).catch(() => null)
      : null;
  const [mandates, opportunities] = await Promise.all([
    publicMandates(10, 0).catch(() => null),
    recentScoutOpportunities().catch(() => null),
  ]);
  const wallet = evidenceAddress.safeParse(params.wallet);
  const token = evidenceAddress.safeParse(params.token);
  const previewScope =
    investigation?.document.scope ??
    (wallet.success && token.success
      ? { chainId: "56" as const, wallet: wallet.data, token: token.data }
      : undefined);
  return (
    <>
      <header className="intel-intro">
        <h1>Scout research mandates</h1>
        <p>
          Preview transfer and forensic evidence for a published case or for a
          current BNB Chain Alpha wallet scope with a canonical transfer
          observed in the past seven days.
        </p>
        {!investigation && (
          <Link href="/intelligence/cases">Choose a published case</Link>
        )}
      </header>
      <div className="intel-overview">
        <section>
          <h2>Configure a preview</h2>
          <ScoutPreview scope={previewScope} pilot={pilotAvailable()} />
          <h2>Recently observed Alpha receipts</h2>
          <p className="intel-muted">
            Sampled canonical transfers from available collection windows.
          </p>
          {!opportunities?.length ? (
            <p>
              {opportunities
                ? "No receipts are available in the recent sample."
                : "The recent sample is temporarily unavailable."}
            </p>
          ) : (
            <ul className="intel-ledger">
              {opportunities.map((row) => (
                <li
                  key={`${row.contract}:${row.wallet}:${row.transaction}:${row.logIndex}`}
                >
                  <Link
                    href={`/intelligence/scout?wallet=${row.wallet}&token=${row.contract}`}
                  >
                    Preview {row.symbol} receipt
                  </Link>
                  <p>
                    <code>{row.wallet}</code>
                  </p>
                  <a href={explorerUrl("56", "tx", row.transaction) ?? "#"}>
                    {row.event_time.toISOString()}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
        <aside>
          <SavedScoutList />
          <h2>Registered mandates</h2>
          {!mandates ? (
            <p className="intel-warn">
              The mandate index is temporarily unavailable.
            </p>
          ) : !mandates.length ? (
            <p className="intel-muted">No confirmed mandates are indexed.</p>
          ) : (
            <ul className="intel-ledger">
              {mandates.map((mandate) => (
                <li key={mandate.id}>
                  <p>
                    {mandate.active
                      ? "On-demand research enabled"
                      : mandate.service_status === "configuration_pending"
                        ? "Updated configuration pending"
                        : "Deactivated"}{" "}
                    / version {mandate.version}
                  </p>
                  <code>{mandate.configuration.wallet}</code>
                  <p>
                    <Link href={`/api/v1/intelligence/mandates/${mandate.id}`}>
                      Version history
                    </Link>
                    {mandate.active && (
                      <>
                        {" "}
                        ·{" "}
                        <Link href={`/intelligence/scout/${mandate.id}`}>
                          Current results
                        </Link>
                      </>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          )}
          <p>
            <Link href="/intelligence/developers#agent-id">
              Agent ID onboarding and signing instructions
            </Link>
          </p>
        </aside>
      </div>
    </>
  );
}

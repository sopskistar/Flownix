import Link from "next/link";
import { ScoutPreview } from "../../../components/intelligence-forms";
import { publicCase } from "../../../lib/intelligence-data";
import {
  publicMandates,
  pilotAvailable,
} from "../../../lib/intelligence-publication";

export const metadata = { title: "Scout research mandates" };
export default async function Scout({
  searchParams,
}: {
  searchParams: Promise<{ case?: string }>;
}) {
  const params = await searchParams;
  const investigation =
    typeof params.case === "string"
      ? await publicCase(params.case).catch(() => null)
      : null;
  const mandates = await publicMandates(10, 0).catch(() => null);
  return (
    <>
      <header className="intel-intro">
        <h1>Scout research mandates</h1>
        <p>
          Preview transfer and forensic evidence for a published wallet and
          Alpha token pair.
        </p>
        {!investigation && (
          <Link href="/intelligence/cases">Choose a published case</Link>
        )}
      </header>
      <div className="intel-overview">
        <section>
          <h2>Configure a preview</h2>
          <ScoutPreview
            scope={investigation?.document.scope}
            pilot={pilotAvailable()}
          />
        </section>
        <aside>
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
            Agent ID registration requires explicit authorization from the
            Agentic Wallet address. Browser authorization is currently
            unavailable.
          </p>
        </aside>
      </div>
    </>
  );
}

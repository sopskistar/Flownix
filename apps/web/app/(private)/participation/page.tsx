import { requireAccess } from "../../../lib/auth";
import {
  configuredRegistry,
  participantSummary,
  publicMandates,
} from "../../../lib/intelligence-publication";

export default async function Participation() {
  await requireAccess();
  const registry = configuredRegistry();
  const [participants, mandates] = registry
    ? await Promise.all([participantSummary(registry), publicMandates(50, 0)])
    : [null, []];
  return (
    <>
      <h1>Agent ID participation</h1>
      <p>
        Submission window from November 18, 2026 at 08:00 UTC to December 9,
        2026 at 08:00 UTC.
      </p>
      {!participants ? (
        <p>No registry deployment is configured.</p>
      ) : (
        <>
          <p>
            {participants.length} distinct agents across indexed confirmed
            transactions
            {participants.length === 500 ? " (first 500 displayed)" : ""}. The
            organizer determines eligibility.
          </p>
          <p>
            Registry{" "}
            <a href={`https://bscscan.com/address/${registry}`}>
              <code>{registry}</code>
            </a>
          </p>
          <p>
            Active on-demand mandates among the latest 50 records:{" "}
            {mandates.filter((row) => row.active).length}.
          </p>
          <p>
            Pending and failed transactions are excluded. The summary covers
            imported events.
          </p>
          <div
            className="table-scroll"
            role="region"
            aria-label="Participation records"
            tabIndex={0}
          >
            <table>
              <thead>
                <tr>
                  <th>Agent ID holder</th>
                  <th>Transactions</th>
                  <th>Mandates</th>
                  <th>Findings</th>
                  <th>Reviews</th>
                  <th>Latest confirmed transaction</th>
                </tr>
              </thead>
              <tbody>
                {participants.map((row) => (
                  <tr key={row.author}>
                    <td>
                      <code>{row.author}</code>
                    </td>
                    <td>{row.transactions}</td>
                    <td>{row.mandates_created}</td>
                    <td>{row.findings_published}</td>
                    <td>{row.reviews_submitted}</td>
                    <td>
                      <a
                        href={`https://bscscan.com/tx/${row.latest_transaction}`}
                      >
                        <code>{row.latest_transaction}</code>
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}

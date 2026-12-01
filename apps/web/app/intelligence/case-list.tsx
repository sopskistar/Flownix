import Link from "next/link";
import { publicCases } from "../../lib/intelligence-data";

export async function CaseList({
  limit,
  offset = 0,
}: {
  limit: number;
  offset?: number;
}) {
  const rows = await publicCases(limit, offset).catch(() => null);
  if (!rows)
    return (
      <p className="intel-warn">The case index is temporarily unavailable.</p>
    );
  if (!rows.length)
    return (
      <p className="intel-muted">No public cases are available on this page.</p>
    );
  return (
    <>
      <ul className="intel-ledger">
        {rows.map((row) => (
          <li key={row.id}>
            <h3>
              <Link href={`/intelligence/cases/${row.id}`}>{row.question}</Link>
            </h3>
            <p className="intel-muted">
              {row.token.symbol} on{" "}
              {row.scope.chainId === "56" ? "BNB Chain" : "Ethereum"}
            </p>
            <p className="intel-muted">
              <time dateTime={row.generated_at.toISOString()}>
                {row.generated_at.toISOString().slice(0, 10)}
              </time>
            </p>
          </li>
        ))}
      </ul>
      {limit === 20 && (
        <nav className="intel-row" aria-label="Case pages">
          {offset > 0 && (
            <Link
              className="button"
              href={`/intelligence/cases?offset=${Math.max(0, offset - limit)}`}
            >
              Previous cases
            </Link>
          )}
          {rows.length === limit && offset < 9980 && (
            <Link
              className="button"
              href={`/intelligence/cases?offset=${offset + limit}`}
            >
              More cases
            </Link>
          )}
        </nav>
      )}
    </>
  );
}

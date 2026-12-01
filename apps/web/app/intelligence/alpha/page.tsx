import { explorerUrl } from "@flownix/core";
import Link from "next/link";
import { tokenCatalog } from "../../../lib/intelligence-data";

export const metadata = { title: "Public Alpha intelligence" };

export default async function PublicAlpha({
  searchParams,
}: {
  searchParams: Promise<{ chain?: string; page?: string }>;
}) {
  const input = await searchParams;
  const chain = input.chain === "1" ? "1" : "56";
  const page =
    typeof input.page === "string" && /^\d{1,2}$/.test(input.page)
      ? Number(input.page)
      : 0;
  const rows = await tokenCatalog(chain, 26, page * 25).catch(() => null);
  return (
    <>
      <header className="intel-intro">
        <h1>Alpha intelligence</h1>
        <p>
          Explore Binance Alpha identities by network and exact token contract.
        </p>
        <div className="intel-row">
          <Link
            className="button"
            href="/intelligence/alpha?chain=56"
            aria-current={chain === "56" ? "page" : undefined}
          >
            BNB Chain
          </Link>
          <Link
            className="button"
            href="/intelligence/alpha?chain=1"
            aria-current={chain === "1" ? "page" : undefined}
          >
            Ethereum
          </Link>
          <Link href="/intelligence/cases">Published investigations</Link>
        </div>
      </header>
      {!rows?.length ? (
        <p>
          {rows
            ? "No indexed identities in this view."
            : "Alpha registry is temporarily unavailable."}
        </p>
      ) : (
        <ul className="intel-ledger">
          {rows.slice(0, 25).map((row) => (
            <li key={row.contract}>
              <strong>
                {row.name} ({row.symbol})
              </strong>
              <p>
                <a href={explorerUrl(chain, "token", row.contract) ?? "#"}>
                  <code>{row.contract}</code>
                </a>
              </p>
              <p>
                {row.status} · Last seen {row.lastSeen.toISOString()} · Binance
                Alpha registry
              </p>
            </li>
          ))}
        </ul>
      )}
      <div className="intel-row">
        {page > 0 && (
          <Link className="button" href={`?chain=${chain}&page=${page - 1}`}>
            Previous identities
          </Link>
        )}
        {rows && rows.length > 25 && page < 99 && (
          <Link className="button" href={`?chain=${chain}&page=${page + 1}`}>
            More identities
          </Link>
        )}
      </div>
    </>
  );
}

import Link from "next/link";
import { evidenceAddress } from "@flownix/core";
import { PortfolioTable } from "../../../components/intelligence-portfolio-table";
import { initialWallet } from "../../../lib/intelligence-demo";
import { portfolioRows } from "../../../lib/intelligence-data";
import { describePortfolio } from "../../../lib/intelligence-portfolio";

export const metadata = { title: "Public Wallet Detective" };
export default async function PublicPortfolio({
  searchParams,
}: {
  searchParams: Promise<{ address?: string }>;
}) {
  const { address } = await searchParams;
  const query = typeof address === "string" ? address.trim() : "";
  const wallet = evidenceAddress.safeParse(query.toLowerCase());
  const enabled = process.env.INTELLIGENCE_PUBLIC_PORTFOLIOS === "true";
  const rows =
    wallet.success && enabled
      ? await portfolioRows(wallet.data, true)
          .then((snapshots) => describePortfolio(snapshots, new Date(), true))
          .catch(() => null)
      : [];
  return (
    <>
      <header className="intel-intro">
        <h1>Wallet Detective</h1>
        <p>Look up saved, published balances by public wallet address.</p>
      </header>
      <form className="intel-form" method="get">
        <label>
          Wallet address
          <input
            name="address"
            defaultValue={query}
            pattern="0x[a-fA-F0-9]{40}"
            required
          />
        </label>
        <div className="intel-row">
          <button className="button primary">Find published portfolio</button>
          <Link href={`?address=${initialWallet}`}>
            Use investigation wallet
          </Link>
        </div>
      </form>
      {!enabled && (
        <p className="intel-warn">
          Public portfolio snapshots are currently unavailable.
        </p>
      )}
      {query && !wallet.success && (
        <p className="intel-warn" role="status">
          Enter a valid EVM wallet address.
        </p>
      )}
      {wallet.success &&
        enabled &&
        (rows === null ? (
          <p className="intel-warn">
            The portfolio index is temporarily unavailable.
          </p>
        ) : rows.length ? (
          rows.map((snapshot) => (
            <PortfolioTable key={snapshot.chainId} snapshot={snapshot} />
          ))
        ) : (
          <p>No published snapshot was found for this address.</p>
        ))}
    </>
  );
}

import Link from "next/link";
import { AlphaWalletLookup } from "../../../components/alpha-wallet-lookup";
import { publicAlphaDiscoveryEnabled } from "../../../lib/public-alpha-wallet";
import { evidenceAddress } from "@flownix/core";
import { PortfolioTable } from "../../../components/intelligence-portfolio-table";
import {
  curatedWallets,
  publicWalletPortfolio,
} from "../../../lib/public-wallets";

export const metadata = { title: "Public Wallet Detective" };
export default async function PublicPortfolio({
  searchParams,
}: {
  searchParams: Promise<{ address?: string }>;
}) {
  const { address } = await searchParams;
  const query = typeof address === "string" ? address.trim() : "";
  const wallet = evidenceAddress.safeParse(query.toLowerCase());
  const rows = wallet.success
    ? await publicWalletPortfolio(wallet.data).catch(() => null)
    : [];
  return (
    <>
      <header className="intel-intro">
        <h1>Wallet Detective</h1>
        <p>
          Look up published snapshots by public wallet address. The public
          service reads cached evidence. Coverage varies by wallet and network.
        </p>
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
        </div>
      </form>
      {publicAlphaDiscoveryEnabled() && (
        <AlphaWalletLookup initialAddress={query} />
      )}
      <section className="intel-section" aria-labelledby="curated-wallets">
        <h2 id="curated-wallets">Curated wallet investigations</h2>
        <ul className="intel-ledger">
          {curatedWallets.map((item) => (
            <li key={item.address}>
              <Link href={`?address=${item.address}`}>{item.title}</Link>
              <p>
                {item.assets} · <code>{item.address}</code>
              </p>
            </li>
          ))}
        </ul>
      </section>
      {query && !wallet.success && (
        <p className="intel-warn" role="status">
          Enter a valid EVM wallet address.
        </p>
      )}
      {wallet.success &&
        (rows === null ? (
          <p className="intel-warn">
            The portfolio index is temporarily unavailable.
          </p>
        ) : rows.length ? (
          rows.map((snapshot) => (
            <PortfolioTable key={snapshot.chainId} snapshot={snapshot} />
          ))
        ) : (
          <p>
            No snapshot is published for this address. Choose a curated
            investigation above.
          </p>
        ))}
    </>
  );
}

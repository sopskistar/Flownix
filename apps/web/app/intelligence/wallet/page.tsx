import Link from "next/link";
import { AlphaWalletLookup } from "../../../components/alpha-wallet-lookup";
import { publicAlphaDiscoveryEnabled } from "../../../lib/public-alpha-wallet";
import { evidenceAddress } from "@flownix/core";
import { PortfolioTable } from "../../../components/intelligence-portfolio-table";
import {
  curatedWallets,
  curatedAlphaComparison,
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
  const comparison = wallet.success
    ? curatedAlphaComparison(wallet.data)
    : null;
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
      {comparison && comparison.positions.length > 0 && (
        <section className="intel-section" aria-labelledby="wallet-comparison">
          <h2 id="wallet-comparison">
            Balance changes between verified blocks
          </h2>
          <p>
            Comparable BNB Chain balance reads for the same address, contract
            and decimals. Assets without two reads have no comparison.
          </p>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">Asset</th>
                  <th scope="col">
                    <a
                      href={`https://bscscan.com/block/${comparison.before.number}`}
                    >
                      {comparison.before.number}
                    </a>
                  </th>
                  <th scope="col">
                    <a
                      href={`https://bscscan.com/block/${comparison.after.number}`}
                    >
                      {comparison.after.number}
                    </a>
                  </th>
                  <th scope="col">Change</th>
                  <th scope="col">Research</th>
                </tr>
              </thead>
              <tbody>
                {comparison.positions.map((row) => (
                  <tr key={row.contract ?? "native"}>
                    <th scope="row">{row.symbol}</th>
                    <td>{row.before}</td>
                    <td>{row.after}</td>
                    <td>{row.change}</td>
                    <td>
                      {row.contract ? (
                        <Link
                          href={`/intelligence/scout?wallet=${query.toLowerCase()}&token=${row.contract}`}
                        >
                          Check Scout eligibility
                        </Link>
                      ) : (
                        "Native balance"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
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

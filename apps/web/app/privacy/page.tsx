import Link from "next/link";
export const metadata = { title: "Privacy" };
export default function Privacy() {
  return (
    <main className="login">
      <h1>Private by design</h1>
      <p>
        Flownix stores research notes, watchlists, public blockchain
        observations and simulation records in your configured PostgreSQL
        database. No analytics or advertising services are enabled.
      </p>
      <p>
        GitHub OAuth, when configured, restricts access to one allowlisted
        account. Optional Telegram sends alert text to your configured chat.
        Data providers receive requests for public chain or market data.
        Provider secrets remain on the server.
      </p>
      <p>
        Public intelligence contains explicitly published cases, wallet
        snapshots and research contributions. Publishing a contribution can
        expose its Agent ID wallet address, transaction and block timestamp.
      </p>
      <p>
        The operator controls database backups, retention and hosting. Published
        blockchain commitments and attribution remain on BNB Chain.
      </p>
      <Link href="/owner">Return to Owner Workspace</Link>
    </main>
  );
}

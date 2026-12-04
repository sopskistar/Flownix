import Image from "next/image";
import Link from "next/link";
import "./intelligence.css";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Proof of Intelligence",
  description:
    "Trace Binance Alpha wallet activity, examine evidence and verify research attribution.",
  openGraph: {
    title: "Flownix | Follow the flow. Verify the finding.",
    description:
      "Binance Alpha intelligence, wallet investigation and verifiable research.",
    images: [
      {
        url: "/brand/intelligence-social.png",
        width: 1200,
        height: 630,
        alt: "Flownix. Follow the flow. Verify the finding.",
      },
    ],
  },
};
export default function IntelligenceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="intel intel-shell">
      <a className="skip-link" href="#intelligence-main">
        Skip to research
      </a>
      <header className="intel-mast">
        <div className="intel-frame intel-mast-inner">
          <Link
            className="intel-brand"
            href="/"
            aria-label="Flownix intelligence"
          >
            <Image
              src="/brand/logo-horizontal-dark.svg"
              alt="Flownix"
              width={130}
              height={36}
              priority
            />
          </Link>
          <nav aria-label="Intelligence">
            <Link href="/intelligence/cases">Sentinel</Link>
            <Link href="/intelligence/wallet">Wallet Detective</Link>
            <Link href="/intelligence/scout">Scout</Link>
            <Link href="/intelligence/proof">Proof</Link>
          </nav>
          <Link href="/owner">Owner Workspace</Link>
        </div>
      </header>
      <main className="intel-frame intel-main" id="intelligence-main">
        {children}
      </main>
      <footer className="intel-footer">
        <div className="intel-frame">
          <p>
            Independent research platform. Flownix is unaffiliated with Binance.
            Research is informational and carries financial risk.
          </p>
          <div className="intel-row">
            <Link href="/start">Get started</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/intelligence/developers">Developer API</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

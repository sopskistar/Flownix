import Link from "next/link";
import { notFound } from "next/navigation";
import { evidenceHash, explorerUrl, scoutMandate } from "@flownix/core";
import { getScoutFeed, settingsValue } from "@flownix/db";
import { ScoutFollow } from "../../../../components/scout-follow";
import { scoutResults } from "../../../../lib/intelligence-data";
import {
  configuredRegistry,
  publicMandates,
} from "../../../../lib/intelligence-publication";

type FeedEvent = {
  transaction: string;
  logIndex: number;
  direction: string;
  raw: string;
  observedAt: string;
};

export default async function ScoutMandatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const registry = configuredRegistry();
  if (!registry || !evidenceHash.safeParse(id).success) notFound();
  const [mandate] = await publicMandates(1, 0, id);
  if (!mandate) notFound();
  if (!mandate.active || mandate.service_status !== "on_demand")
    return (
      <section className="intel-section">
        <h1>Scout mandate status</h1>
        <p>
          {mandate.service_status === "deactivated"
            ? "This mandate was deactivated."
            : "The latest mandate configuration is pending confirmation."}
        </p>
        <Link href="/intelligence/scout">Open Scout</Link>
      </section>
    );
  const config = scoutMandate.parse(mandate.configuration);
  const [current, feed, duty] = await Promise.all([
    scoutResults(config, false),
    getScoutFeed(registry, id, mandate.version),
    settingsValue<{ nextAt?: string }>("worker_duty_cycle", {}).catch(
      () => null,
    ),
  ]);
  if (!current) notFound();
  const events = (feed?.events ?? []) as FeedEvent[];
  const nextWake =
    duty?.nextAt && Date.parse(duty.nextAt) > Date.now() ? duty.nextAt : null;
  const collectionMessage = {
    stale: "Collection is stale for this research window.",
    failed:
      "The latest collection attempt failed. Previously collected evidence remains available.",
    unsupported: "This scope is currently outside the scheduled collector.",
    recent: "A recent confirmed block window was collected.",
  }[current.collectionStatus];
  return (
    <>
      <header className="intel-intro">
        <Link href="/intelligence/scout">Scout</Link>
        <h1>Scout research results</h1>
        <p>
          Version {mandate.version}. On-demand research is available for this
          wallet and token.
        </p>
        <dl className="intel-kv">
          <dt>Wallet</dt>
          <dd>
            <code>{config.wallet}</code>
          </dd>
          <dt>Token</dt>
          <dd>
            <code>{config.token}</code>
          </dd>
          <dt>Latest collection</dt>
          <dd>{current.lastSuccessfulUpdate ?? "Unavailable"}</dd>
          <dt>Collected through</dt>
          <dd>{current.coveredThrough ?? "Unavailable"}</dd>
          <dt>Monitoring objective</dt>
          <dd>
            Transfers at or above {config.minimumRaw} atomic units over{" "}
            {config.windowHours} hours
          </dd>
          <dt>Mandate duration</dt>
          <dd>Active until deactivated</dd>
          <dt>Next scheduled worker start</dt>
          <dd>
            {nextWake ? (
              <time dateTime={nextWake}>{nextWake}</time>
            ) : (
              "Unavailable"
            )}
          </dd>
        </dl>
        {nextWake && (
          <p className="intel-muted">
            Evidence updates depend on collection during that cycle.
          </p>
        )}
        <ScoutFollow
          id={id}
          label={`Scout · ${config.wallet.slice(0, 8)} / ${config.token.slice(0, 8)}`}
          sample={
            feed
              ? {
                  at: feed.refreshedAt.toISOString(),
                  events: events.map(
                    (event) => `${event.transaction}:${event.logIndex}`,
                  ),
                }
              : null
          }
        />
      </header>
      <section className="intel-section">
        <h2>On-demand evidence</h2>
        <p>{collectionMessage}</p>
        <p>
          {current.transfers.length} matching transfers in the{" "}
          {config.windowHours}-hour window. Coverage is {current.coverage}.
        </p>
        {current.transfers.length === 0 && (
          <p>
            {current.coverage === "complete"
              ? "No matching transfers were observed within the covered window."
              : "Uncollected blocks may contain additional activity."}
          </p>
        )}
        <ul>
          {current.forensics.map((check) => (
            <li key={check.id}>{check.observation}</li>
          ))}
        </ul>
      </section>
      <section className="intel-section">
        <h2>Worker feed</h2>
        {feed ? (
          <p>
            Last refresh {feed.refreshedAt.toISOString()}. The feed shows up to
            20 sampled transfers since {feed.observedSince.toISOString()}.
          </p>
        ) : (
          <p>
            No worker sample is available. The on-demand service can still
            retrieve stored evidence.
          </p>
        )}
        {feed && !events.length && (
          <p>
            No matching confirmed transfers were found in this partial sample.
            Uncollected blocks may contain additional activity.
          </p>
        )}
        <ul className="intel-ledger">
          {events.map((event) => (
            <li key={`${event.transaction}:${event.logIndex}`}>
              <a
                href={
                  explorerUrl(config.chainId, "tx", event.transaction) ?? "#"
                }
              >
                {event.direction === "received" ? "Received" : "Sent"}{" "}
                {event.raw} atomic units
              </a>
              <p>
                {event.observedAt} · log {event.logIndex}
              </p>
            </li>
          ))}
        </ul>
      </section>
      <Link href={`/api/v1/intelligence/scout/${id}`}>
        Download research results
      </Link>
    </>
  );
}

import type { DisplayPortfolio } from "../components/intelligence-portfolio-table";

type Position = { contract: string; symbol: string; raw: string };

export function comparableAlphaSnapshot(snapshot: DisplayPortfolio) {
  const coverage = snapshot.alphaCoverage;
  if (
    !snapshot.block ||
    !coverage?.scopeHash ||
    coverage.catalogSize !== coverage.attempted ||
    coverage.attempted === 0 ||
    coverage.verified !== coverage.attempted ||
    coverage.unavailable !== 0
  )
    return null;
  return {
    scope: coverage.scopeHash,
    block: snapshot.block,
    positions: snapshot.assets.flatMap(
      ({ contract, symbol, raw }): Position[] =>
        contract && raw !== null && BigInt(raw) > 0n
          ? [{ contract, symbol: symbol ?? contract, raw }]
          : [],
    ),
  };
}
export type ComparableAlphaSnapshot = NonNullable<
  ReturnType<typeof comparableAlphaSnapshot>
>;

export function compareAlphaSnapshots(
  before: ComparableAlphaSnapshot,
  after: ComparableAlphaSnapshot,
) {
  if (before.scope !== after.scope || before.block.number >= after.block.number)
    return null;
  const earlier = new Map(
    before.positions.map((asset) => [asset.contract, asset]),
  );
  const later = new Map(
    after.positions.map((asset) => [asset.contract, asset]),
  );
  const differences = [...new Set([...earlier.keys(), ...later.keys()])].map(
    (contract) => {
      const first = earlier.get(contract);
      const second = later.get(contract);
      const oldRaw = first?.raw ?? "0";
      const newRaw = second?.raw ?? "0";
      const delta = BigInt(newRaw) - BigInt(oldRaw);
      const status = !first
        ? "New holding"
        : !second
          ? "No longer held"
          : delta > 0n
            ? "Increased"
            : delta < 0n
              ? "Reduced"
              : "Unchanged";
      return {
        contract,
        symbol: second?.symbol ?? first?.symbol ?? contract,
        status,
        oldRaw,
        newRaw,
      };
    },
  );
  return { older: before.block, newer: after.block, differences };
}

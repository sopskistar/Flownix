import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import {
  discoverPortfolio,
  evidenceAddress,
  intelligenceChains,
  portfolioRpc,
  ProviderError,
} from "../packages/core/src/index";

const address = evidenceAddress.parse(process.argv[2]?.toLowerCase());
const output = process.argv[3];
const snapshots = await Promise.all(
  intelligenceChains.map(async (chain) => {
    const url =
      chain === "56"
        ? process.env.INTELLIGENCE_BSC_RPC_URL
        : process.env.INTELLIGENCE_ETH_RPC_URL;
    if (!url) return { chainId: chain, error: "RPC_NOT_CONFIGURED" };
    try {
      return await discoverPortfolio(
        portfolioRpc(chain, url),
        chain,
        address,
        new Map(),
      );
    } catch (error) {
      return {
        chainId: chain,
        error:
          error instanceof ProviderError ? error.code : "PORTFOLIO_UNAVAILABLE",
      };
    }
  }),
);
const result = JSON.stringify({ address, snapshots }, null, 2) + "\n";
if (output)
  await writeFile(resolve(output), result, { flag: "wx", mode: 0o600 });
else process.stdout.write(result);
if (snapshots.every((snapshot) => "error" in snapshot)) process.exitCode = 1;

import { closeDb } from "@flownix/db";
import { syncRegistryWindow } from "../lib/intelligence-publication";

async function main() {
  try {
    const [from, to] = process.argv.slice(2).map(Number);
    console.log(await syncRegistryWindow(from, to));
  } catch (error) {
    const code =
      error instanceof Error && /^[A-Z0-9_-]{1,70}$/.test(error.message)
        ? error.message
        : "INTELLIGENCE_INDEX_FAILED";
    console.error(code);
    process.exitCode = 1;
  } finally {
    await closeDb();
  }
}

void main().catch(() => {
  console.error(
    "Intelligence command failed. Check the local configuration and input artifacts.",
  );
  process.exitCode = 1;
});

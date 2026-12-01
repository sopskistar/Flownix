import { readFile } from "node:fs/promises";
import { researchHash } from "../packages/core/src/research-proof";

const [file, expected] = process.argv.slice(2);
if (!file)
  throw Error("Pass a research JSON file and optionally its expected hash.");
const document: unknown = JSON.parse(await readFile(file, "utf8"));
const hash = await researchHash(document);
console.log(hash);
if (expected && expected.toLowerCase() !== hash) process.exitCode = 1;

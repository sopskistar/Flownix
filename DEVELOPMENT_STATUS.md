# Flownix development status

Updated December 1, 2026 New York time. See [release tracker and requirement matrix](HACKATHON_RELEASE_TRACKER.md).

## Handover audit

Implementation is on `codex/flownix-proof-of-intelligence`. The checkout started on `main` at `32f5efe9`, tracking `origin/main`. The only pre-existing Git changes were the unstaged Telegram code and test guard for Tron. The reviewed recovery patch lives at `artifacts/handover-checkpoints/32f5efe-tron-alert-guard.patch` (SHA-256 `882524dad907960b30ba6bda034c8d89009a065b95a1d840504b23ee850d56fe`). The artifacts directory is intentionally ignored. The starting benchmark files were present and are preserved. Project guidance came from the supplied global AGENTS instructions and the repository design and product documents.

Before this work the Next.js owner workspace, GitHub OAuth and protected action/export routes were already present. Radar, Wallet Detective, Runner Lab, Watchlist, Journal, Performance Lab and Data Health reuse persisted canonical evidence with partial historical coverage. The worker supports leased scheduled jobs, guarded provider policies, a passive verified-swap evidence path, watch scopes and a Telegram outbox. The November 26 operational records show a controlled Render duty cycle and a verified hosted Telegram acceptance. The previous README described worker hosting as pending and understated bounded passive swap evidence. Those descriptions are updated. The $7/month Render base is a verified hosting baseline. Production returned HTTP 307 from `/` to GitHub login and HTTP 404 for both `/intelligence` and its cases API during the December 1 read-only check.

## Research release

- Added public intelligence routes and an owner-only participation view. Current portfolio discovery for BNB Chain and Ethereum connects directly to indexed token discovery and fixed-block chain reads.
- Added five deterministic Forensics checks, immutable public case documents, a fixed 24-hour follow-up, research drafts and canonical SHA-256 verification. The owner can publish selected snapshots and cases. Scout offers previews and on-demand registered results. Owner wallet monitoring reuses the existing worker table and budgets.
- Added the Agent ID-gated Solidity registry, Solidity tests, ABI, deployment preparation and event/receipt indexing. The optional local Developer Mode pilot prepares a zero-value preview after reading official Agent ID ownership and checking the pinned registry runtime. Genuine on-chain user authorization remains unverified.
- Added PostgreSQL migrations 0017–0019 for explicit snapshot/case publication, append-only research and mandate versions, indexed receipts with canonical block reconciliation and the bounded Scout cache. Added the versioned API and fixed database lane limits. See [architecture and operator guide](docs/INTELLIGENCE.md).
- Inspected the named wallet without trusting the social claim. BNB Chain portfolio coverage was partial. A real PIEVERSE outgoing transfer and balance and a separate BTW balance were verified. No dollar valuation is established. The raw local capture is under `artifacts/intelligence/`. See the [tracked PIEVERSE receipt and balance evidence](docs/evidence/INTELLIGENCE_PIEVERSE_BNB_2026_12_01.json).

- Scheduled Scout uses the existing outcomes job and previously collected canonical transfers. It makes zero extra RPC calls. The dedicated mandate page separates the immediate check and the latest cached worker sample. The optional Render configuration is awaiting approval.
- Wallet Detective now prioritizes recently observed Alpha contracts inside the existing direct-read budget, tolerates malformed index entries, and exposes sorted case or owner-ledger activity. A fresh read using public RPC confirmed holdings beyond PIEVERSE on both chains. [Fixed-block wallet RPC evidence](docs/evidence/INTELLIGENCE_WALLET_RPC_2026_12_01.json)

## Validation

- Applied migrations 0001–0019 to isolated PostgreSQL 17. Migration 0019 was also exercised in the roll-back storage test, including refresh deduplication, deactivation and reorganization filtering.
- Existing repository suite passed **190/190**, including Tron alert queue and dispatch exclusions, against disposable PostgreSQL. A preliminary sandbox-only pass had 174 passes, 15 skips and one loopback listener denial.
- Seven new tests passed covering hashing, transaction substitution, finality mismatch, forensic evidence, integer-safe balances and database document history. A later full run passed 195 of 197 tests. Two existing worker timing tests failed while other verification jobs were running. The isolated rerun passed all three tests in the two affected worker files.
- The latest full application suite passed **198/198 across 36 files**. Both timing-sensitive worker tests passed without assertion changes when the suite ran without a concurrent build or browser. The earlier failures occurred in their subprocess startup/readiness bounds.
- Six Solidity tests compiled with solc 0.8.30 and passed on a local Ganache EVM. A separate mock Agent ID workflow passed case registration, finding publication, independent challenge, Proof, Scout activation and idempotent four-event resync. The release rerun also checked the preview handoff, tampered documents, orphaned Proof and the Scout cache. The local chain-56 deployment used 922,226 gas. No mainnet contract or Agent ID user interaction was created.

- The production build passed a Chromium smoke test against disposable PostgreSQL using real PIEVERSE evidence. The tracked public/private Playwright test passed. A 31-request Scout probe reached the durable HTTP 429 cap. Desktop, tablet and phone screenshots are saved in `artifacts/intelligence/`. Hallmark static checks had zero failures. The reported active-state check inherits the existing global button styling. The heading wrap was inspected on the phone capture. Chromium supplied the rendered checks because Hallmark’s Puppeteer runner was absent.

## Historical recovery remains a separate no-go

- Ethereum independently matched all 3,076 logs over 19 contracts in the saved 12-hour replay. Wider entitlement and throughput are separate questions.
- BSC matched 206 logs in a busy ten-block control with a 288-address filter. The 12-hour run still had a remainder after 12,000 rows. EVAA alone exceeded 26,000 rows. Estimated 1,440 CU for the first 12 pages exceeded the 1,000-CU/day historical cap.
- Base returned 6,000 rows with a continuation. Arbitrum retrieved 930 rows for both contracts and exhausted the provider response. Full independent reconciliation is outstanding. Sonic returned 1,184 logs across all 21,169 blocks, with sustainability unverified. Robinhood returned 6,078 logs across three bounded slices. Gaps between slices remain.
- Solana has a prepared Helius Free benchmark across 22 mints. Independent Fartcoin and SKR controls passed. Authenticated lifecycle coverage and Token-2022 remain open. Sui's Tide checks matched four MAGMA and US balance effects. Keyless long and short interval queries timed out.
- Tron retains three registry identities and historical records, remains excluded from scheduling and is excluded from Telegram queue and delivery by the preserved local guard. No indexing provider has passed the outstanding cost and coverage gates. See [complete measurements and artifacts](artifacts/indexing-blockers/REPORT.md).

## Genuine pilot readiness

- **Holder** `0xd3c6e1b51c5197ae5c5a4badb8a7ab583a27a036` on BNB Smart Chain mainnet, chain ID 56. The official registry `0x60b9262456de011f7d15a54cdd8c48baaa8b022f` returned `balanceOf = 1` through two public RPC endpoints at block 136776042. Both endpoints returned the same block hash. Block time was 2026-12-01 08:42:09 UTC, and the numeric checks finished at 08:42:21.729 UTC.
- **Handle and token** `handleOf(address)` returned `sopski`. The registered name is **sopski.ai** under Binance's .ai naming convention. `ownerOf` matched the same wallet for token ID `60173514117168149498221899172847372205488103898047547156276600003538775388003`. The contract-returned metadata also lists `sopski`. [Token metadata](https://agentid.prd.space.id/metadata/sopski.json)
- **Claim** Successful receipt in block 136772685 at 2026-12-01 08:16:57 UTC. The official registry emitted mint log 519 and registration log 520. [Claim transaction](https://bscscan.com/tx/0xced55fc3f4fbcc665b3293ebaece64ad27e4f683511dbabbf8fa9d7cd0c897be) · [Verification block](https://bscscan.com/block/136776042) · [Official registry](https://bscscan.com/address/0x60b9262456de011f7d15a54cdd8c48baaa8b022f)
- **Flownix pilot** Prepared a 24-hour, zero-threshold Scout draft for the published PIEVERSE wallet and the verified author. The local draft is `artifacts/intelligence/sopski-agent-id-scout-draft.json`. Its destination and wallet simulation await a verified Flownix mainnet registry. The Agent ID claim is separate from Flownix activity and does not count as a qualifying interaction.
- **Source release** The implementation milestone `03df4001eb77faccc7a4cac820a1d10d08c1df92` was pushed to the development branch. Anonymous retrieval of its Solidity source matched the local binary content. The remote `main` remained at `32f5efe9` in that check. Production remains pending.

## Deployment and exact next steps

1. Authorize the documented opt-in Developer Mode flow with one genuine Agent ID holder and the separate production deployment steps. [Participant and operator pilot instructions](docs/AGENT_ID_PILOT.md). Browser injection, mobile dApp and WalletConnect signing remain unverified. Users must never provide session tokens, pairing codes or keys to Flownix.
2. With owner approval, verify provider redistribution rights, apply migrations to the target Neon database, and deploy and verify the registry source on BscScan. Record the real transaction, contract address and runtime hash. Confirm owner control of web deployment settings before enabling public publication.
3. Verify real signed mandate activation, finding and independent review. Index genuine eligible events and reconcile the on-chain log window. Binance’s December 9 08:00 UTC deadline and 30 distinct qualifying addresses remain separate from local implementation status.
4. Add ordinary researcher sessions, user-owned private preferences, Scout notifications, richer portfolio metadata/history, API consumer quotas and time-aligned public finding outcome studies. Advance historical recovery independently of the release.

No production deployment, mainnet transaction, participant recruitment, billing or provider plan change has been made during this implementation. No signing credentials were collected.

# Flownix development status

Updated December 3, 2026 UTC. See the [release tracker](HACKATHON_RELEASE_TRACKER.md) and [functional acceptance matrix](FUNCTIONAL_ACCEPTANCE.md).

## Handover audit

Implementation is on `codex/flownix-proof-of-intelligence`. The checkout started on `main` at `32f5efe9`, tracking `origin/main`. The only pre-existing Git changes were the unstaged Telegram code and test guard for Tron. The reviewed recovery patch lives at `artifacts/handover-checkpoints/32f5efe-tron-alert-guard.patch` (SHA-256 `882524dad907960b30ba6bda034c8d89009a065b95a1d840504b23ee850d56fe`). The artifacts directory is intentionally ignored. The starting benchmark files were present and are preserved. Project guidance came from the supplied global AGENTS instructions and the repository design and product documents.

Before this work the Next.js owner workspace, GitHub OAuth and protected action/export routes were already present. Radar, Wallet Detective, Runner Lab, Watchlist, Journal, Performance Lab and Data Health reuse persisted canonical evidence with partial historical coverage. The worker supports leased scheduled jobs, guarded provider policies, a passive verified-swap evidence path, watch scopes and a Telegram outbox. The November 26 operational records show a controlled Render duty cycle and a verified hosted Telegram acceptance. The previous README described worker hosting as pending and understated bounded passive swap evidence. Those descriptions are updated. The $7/month Render base is a verified hosting baseline. Production returned HTTP 307 from `/` to GitHub login and HTTP 404 for both `/intelligence` and its cases API during the December 1 read-only check.

## Production release candidate — December 1

- `/` and `/intelligence` offer anonymous intelligence. `/owner` is the original private dashboard. Existing owner routes and GitHub authorization remain in place. The public Alpha list exposes chain-aware identities on BNB Chain and Ethereum.
- Wallet Detective and the public API serve two curated fixed-block investigations by default. The supplied wallet has verified BNB Chain and Ethereum samples. The second wallet has BNB native, AKE, EVAA and Q observations with prior evidence where available. These lookups send zero provider requests. Indexed portfolio publication and quote distribution remain disabled pending rights review. [First capture](docs/evidence/INTELLIGENCE_WALLET_RPC_2026_12_01.json) · [Second capture](docs/evidence/INTELLIGENCE_WALLET_091D_RPC_2026_12_01.json)
- Both direct and pooled read-only Neon checks identified target `0680f95e6d42`, with migrations 0001–0016 present. Migrations 0017–0019 and the verified PIEVERSE demo receipt await approved import. The launch importer verified the exact receipt, two pinned blocks, token decimals and the fixed balance against the existing archive provider. The disposable apply produced case `0x353b2d39fce85786dd347711b11f9119890ec016fb85485bd60dd1a19b396e1f`. The default public endpoint returned HTTP 403 for the historical import, so use an approved archive RPC for rollout.
- Two RPCs agreed on sender-specific deployment at block 136793901. The dedicated deployer holds 0.0004 BNB. Estimated deployment is 930,713 gas at 0.05 gwei (`0.00004653565 BNB`). The genuine pilot wallet again returned official Agent ID balance 1. This was the pre-deployment simulation. [Read-only evidence](docs/evidence/INTELLIGENCE_MAINNET_ESTIMATE_2026_12_01.json) · [Approval and operator parameters](docs/PRODUCTION_RELEASE_APPROVAL.md)
- The application suite passed 198/198 on isolated PostgreSQL. Foundry independently passed 6/6 Solidity tests with solc 0.8.30 and produced the same creation bytes as the simulated payload. TypeScript, lint, the production build, both targeted Playwright tests, and desktop/tablet/mobile Chromium checks passed. The durable Scout limit rejected request 31. Production OAuth and edge WAF checks await promotion. GitHub CI on `44207fe` passed all 198 application and 14 browser tests, production build, fresh database migrations and packaged Telegram CLI checks. The prior CI run failed one test still using the old Radar URL. The corrected test targets `/owner` with its assertions intact. [Passing GitHub CI](https://github.com/sopskistar/Flownix/actions/runs/46647936556)

## BNB mainnet deployment — December 2 UTC

- The owner deployed the registry at `0x583693778D5dE49A48EaD8197fE4C454d931e0ca` in block 136919333 at 02:37:24 UTC. Two RPCs confirmed the same canonical receipt, sender, zero transferred value, creation payload, immutable official Agent ID getter and runtime SHA-256. The transaction used 922,226 gas at 0.05 gwei and paid 0.0000461113 BNB. The registry has no administrator, custody or upgrade mechanism. [Canonical deployment evidence](docs/evidence/INTELLIGENCE_MAINNET_DEPLOYMENT_2026_12_02.json) · [BscScan transaction](https://bscscan.com/tx/0x99c1cbd12d08dd96d078339648c71d8f75a629bcaa1881a2652229cb6c017769)
- The matching Solidity Standard JSON compiles to the reviewed creation input and ABI. The owner submitted the source and BscScan subsequently confirmed verification for the deployed address. The owner separately approved the existing Neon, Vercel and Render rollout. [Rollout approval](docs/PRODUCTION_RELEASE_APPROVAL.md) · [BscScan verified source](https://bscscan.com/address/0x583693778d5de49a48ead8197fe4c454d931e0ca#code)

## Public production rollout — December 2 UTC

- Neon fingerprint `0680f95e6d42` received additive migrations 0017–0019 and the verified PIEVERSE launch case. Vercel promoted `dpl_2nPcXFKY476SRBfBm3W6KmPdE733` to `flownix.xyz`. Its predecessor `dpl_GjnkGcfxQuT4h7H1ML1XJqEyriXU` is available for rollback. The deployment used the existing project and plans.
- Unauthenticated Chromium verified the public homepage, Alpha, Wallet Detective and cases. A separate mobile browser completed the published case → Scout preview → Proof no-record workflow. Owner routes redirected to login, protected API requests returned 401, and GitHub OAuth handoff was emitted. A real owner sign-in still needs the owner session.
- The published Vercel per-IP firewall rule returned 30 successful responses followed by four HTTP 429 responses in a bounded live run. The candidate smoke test's temporary automation bypass was revoked.
- The approved Render worker deployment is live with Scout enabled. The next preserved wake was 16:02:10 UTC on December 2. A read-only check found zero samples before a genuine signed mandate was indexed. The single owner mandate uses the local Binance preview. Public signing remains disabled. [Production rollout evidence](docs/evidence/INTELLIGENCE_PRODUCTION_ROLLOUT_2026_12_02.json)

## Scheduled Scout rollout — December 2 UTC

- Render deployment `dep-dc7vgn5g1s2s7388vur0` went live at 10:52:44 UTC with the approved production registry. The new process logged a duty reservation for the existing 16:02:10 UTC wake. Previous collection results and Telegram delivery records were unchanged at the idle handoff. The next normal cycle completed at December 3 04:25:59 UTC with exit code zero. Collection remained active, and Telegram’s delivery ledger was unchanged. [Worker and unsigned pilot evidence](docs/evidence/INTELLIGENCE_SCOUT_WORKER_2026_12_02.json)

## First genuine Scout mandate — December 2 UTC

- The owner-authorized transaction at block 137087523 emitted the exact active mandate event at log 103. Two RPCs matched the canonical receipt, zero value, sender, registry, calldata and commitment. The verified registry checks Agent ID ownership on every create. Both RPCs also confirmed the holder afterward. The fee was 0.000007081051888404 BNB.
- Indexing through the existing application path succeeded with a durable RPC policy and historical state access after the production submission route returned 503. The public Scout API returned an active on-demand report with partial coverage, zero matching transfers in its 24-hour window, and a last collection timestamp of November 21 14:50:01 UTC. The earlier verified PIEVERSE receipt falls outside this window. The first scheduled sample appeared in the public API at December 3 04:05:19.876 UTC and matched the Neon cache. The post-activation window contained zero matching transfers with partial coverage.
- Record one locally verified potentially qualifying address. Binance determines final eligibility. [Canonical Scout evidence](docs/evidence/INTELLIGENCE_GENUINE_SCOUT_2026_12_02.json) · [Public mandate](https://flownix.xyz/intelligence/scout/0xae27798dc9613829c3b28ad15642d79d1ba5d5ae8f970152f59746480f6f9661)

## Research release

- Added public intelligence routes and an owner-only participation view. Current portfolio discovery for BNB Chain and Ethereum connects directly to indexed token discovery and fixed-block chain reads.
- Added five deterministic Forensics checks, immutable public case documents, a fixed 24-hour follow-up, research drafts and canonical SHA-256 verification. The owner can publish selected snapshots and cases. Scout offers previews and on-demand registered results. Owner wallet monitoring reuses the existing worker table and budgets.
- Added the Agent ID-gated registry, Solidity tests, ABI, deployment preparation and event/receipt indexing. The local Developer Mode pilot prepares a zero-value preview. The owner's Scout mandate and finding are verified on mainnet. An independently authored Agent ID review remains pending.
- Added PostgreSQL migrations 0017–0019 for explicit snapshot/case publication, append-only research and mandate versions, indexed receipts with canonical block reconciliation and the bounded Scout cache. Added the versioned API and fixed database lane limits. See [architecture and operator guide](docs/INTELLIGENCE.md).
- Inspected the named wallet without trusting the social claim. BNB Chain portfolio coverage was partial. A real PIEVERSE outgoing transfer and balance and a separate BTW balance were verified. No dollar valuation is established. The raw local capture is under `artifacts/intelligence/`. See the [tracked PIEVERSE receipt and balance evidence](docs/evidence/INTELLIGENCE_PIEVERSE_BNB_2026_12_01.json).

- Scheduled Scout uses the existing outcomes job and previously collected canonical transfers. It makes zero extra RPC calls. The dedicated mandate page separates the immediate check and the latest cached worker sample. Render activation is live on the existing Starter worker. The rollout preserved the duty and provider settings and left Telegram disabled as it was before.
- Wallet Detective now prioritizes recently observed Alpha contracts inside the existing direct-read budget, tolerates malformed index entries, and exposes sorted case or owner-ledger activity. A fresh read using public RPC confirmed holdings beyond PIEVERSE on both chains. [Fixed-block wallet RPC evidence](docs/evidence/INTELLIGENCE_WALLET_RPC_2026_12_01.json)

## Validation

- December 3 application suite passed **200/200 across 37 files** against isolated PostgreSQL, including the new 0020 wallet cache migration, strict batched balance decoding and Scout scheduling across 50 synthetic mandates. The contracts and published bytecode were unchanged. A live-chain lookup through a disposable database verified all 288 Alpha contracts, coalesced two concurrent lookups into one budget debit and reused the cached result. [Functional checks](docs/evidence/INTELLIGENCE_FUNCTIONAL_CHECKS_2026_12_03.json)

- Applied migrations 0001–0019 to isolated PostgreSQL 17. Migration 0019 was also exercised in the roll-back storage test, including refresh deduplication, deactivation and reorganization filtering.
- Existing repository suite passed **190/190**, including Tron alert queue and dispatch exclusions, against disposable PostgreSQL. A preliminary sandbox-only pass had 174 passes, 15 skips and one loopback listener denial.
- Seven new tests passed covering hashing, transaction substitution, finality mismatch, forensic evidence, integer-safe balances and database document history. A later full run passed 195 of 197 tests. Two existing worker timing tests failed while other verification jobs were running. The isolated rerun passed all three tests in the two affected worker files.
- The latest full application suite passed **198/198 across 36 files**. Both timing-sensitive worker tests passed without assertion changes when the suite ran without a concurrent build or browser. The earlier failures occurred in their subprocess startup/readiness bounds.
- Six Solidity tests compiled with solc 0.8.30 and passed on a local Ganache EVM. A separate mock Agent ID workflow passed case registration, finding publication, independent challenge, Proof, Scout activation and idempotent four-event resync. The release rerun also checked the preview handoff, tampered documents, orphaned Proof and the Scout cache. The local chain-56 deployment used 922,226 gas. This test run used a disposable chain and mock Agent IDs.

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
- **Flownix pilot** Prepared a 24-hour, zero-threshold Scout draft for the published PIEVERSE wallet and the verified author. The unsigned mainnet draft is `artifacts/intelligence/sopski-agent-id-scout-mainnet.json`. Both RPCs confirmed ownership and the simulated mandate ID at block 136920968. The owner authorized the exact call on the Binance CLI. The receipt and active results are recorded above. The Agent ID claim is separate from Flownix activity and does not count as a qualifying interaction.
- **Source release** Anonymous retrieval of the reviewed Solidity source from GitHub matched the local source. BscScan independently published the verified mainnet source. The application release described above is live.

## Deployment and exact next steps

1. Keep the budget-controlled BSC Alpha wallet lookup disabled while provider permission and hosted balance reads are verified. Indexed portfolios and quotes have their own redistribution review. Use the December 3 production collection audit below as the baseline for widening BSC coverage.
2. Guide an independent reviewer through the published PIEVERSE finding. They supply and authorize their own review with a distinct Agent ID. [Reviewer instructions](docs/AGENT_ID_PILOT.md#review-the-published-pieverse-finding)
3. Index and verify independent interactions and reconcile canonical logs for the eligible period. Record 29 more distinct qualifying addresses before Binance’s December 9 08:00 UTC deadline, subject to the organizer’s decision. The existing Scout activation and first scheduled sample are verified above.
4. Add ordinary researcher sessions, user-owned private preferences, Scout notifications, richer portfolio metadata/history, API consumer quotas and time-aligned public finding outcome studies. Advance historical recovery independently of the release.

## December 3 production checkpoint

- Approved revision `0f32655afbf91b1af604c674dad0fd5142c74b7c` is live on Vercel deployment `dpl_DEBz8BWVe51RCaesnLNhGoaUtKs5`. Neon applied additive migration 0020 at 07:13:17 UTC. Render deployment `dep-dc8hgcec6qcc73f23a30` is live at the exact SHA on Starter. The worker preserved its 12-hour duty interval, 25-minute active limit, next wake at 16:02:11 UTC, provider budgets and disabled Telegram settings. Anonymous Chromium passed the case-to-Scout workflow. A separate network probe received HTTP 200 while the local network was still rate-limited. [Production evidence](docs/evidence/INTELLIGENCE_PRODUCTION_RECEIPTS_2026_12_03.json)
- The configured RPC initially returned HTTP 403. The same approved web revision was promoted with the existing authenticated archive. At 14:20:51 UTC, after backoff expired, the anonymous public API indexed the genuine case receipt with HTTP 200. It accepted an idempotent replay of the genuine Scout receipt and returned the active mandate. The wallet lookup returned `ALPHA_DISCOVERY_DISABLED`. [Receipt acceptance](docs/evidence/INTELLIGENCE_PRODUCTION_RECEIPTS_2026_12_03.json)
- The genuine PIEVERSE `CaseRegistered` event was independently read from two BNB Chain RPCs at block 137148565, log 298, at 07:17:55 UTC. Sender, Agent ID balance, case commitment and zero transferred value matched. The exact finding draft subsequently published as recorded below. [Case and draft evidence](docs/evidence/INTELLIGENCE_GENUINE_PIEVERSE_CASE_2026_12_03.json)
- Wallet Detective’s bounded lookup shipped disabled. Its dedicated new-lookups budgets are 3/client/hour, 40 globally/hour and 200 globally/day, with no more than 14 requested RPC methods per lookup. Production per-IP firewall isolation now has live evidence. Hosted wallet lookup and PublicNode permission for the intended application and redistribution remain unverified. Existing curated investigations remain available. [Allnodes terms](https://www.allnodes.com/terms) · [PublicNode service](https://publicnode.com/)

## Scout collection diagnosis and candidate

- PIEVERSE remained current and eligible. Its due collection job carried no recent failure or provider block. The last historical checkpoint had BSC block 133957452 from November 16, ingested November 21. There was no live checkpoint and no recorded PIEVERSE attempt in the latest window. The production audit found 19 completed BSC scans in 24 hours. The serial multichain rotation and limited duty window leave a large due backlog. Passive swap collection is reserved for tokens selected for intensive research under existing limits.
- The refreshed Binance registry reported 287 current BSC contracts at the December 3 07:42 UTC reconciliation. All 287 matched production and had a configured job. Production still marked SPACE current while the official feed marked it offline. The prior snapshot's 288 count and 164 wallet holdings remain valid at their recorded times. Nineteen current contracts had a complete bounded window in the prior day, one had a canonical transfer, and none had a verified swap in seven days.
- The candidate reserves the first eligible scan and then one in six existing scan turns for due BSC tokens with canonical active public mandates. Normal job leases, chain rotation, retry rules and provider ceilings continue to apply. The UI and API report collection state, the latest covered block time, matched evidence and coverage separately. Scout now has a prepare-and-submit form for users signing with their own Binance CLI even when hosted pilot mode is disabled. These code changes require a separate promotion of the exact reviewed revision.
- An isolated run of the existing collector discovered 25 EVAA transfers and seven PIEVERSE transfers in fresh eight-block windows. The official BNB RPC independently matched four of the PIEVERSE receipts and the end-block hash. The same downstream Forensics code found a genuine three-transaction repetition observation, with the source transactions and interpretation limits preserved. The capture used a disposable database. Production still needs fresh data for the specific signed mandate. [Scout freshness evidence](docs/evidence/INTELLIGENCE_SCOUT_FRESHNESS_2026_12_03.json)
- Revision `130afa172fb2f5c31d18e6ac49724035d435295a` passed all 200 application tests, the production build and GitHub CI. The approved release is live at Vercel deployment `dpl_4za8gyYHoTf22SYoWuNDiNh2pwFS` and Render deployment `dep-dc8p07tg1s2s73algo5g`. Anonymous production mobile Chromium verified the Scout preview, zero-value Binance command, recoverable publication JSON and receipt field. The Owner Workspace redirected to login, and wallet lookup returned `ALPHA_DISCOVERY_DISABLED`. [Release CI](https://github.com/sopskistar/Flownix/actions/runs/47062393570)

## Production collection freshness after the approved rollout

- PIEVERSE was the first BSC scan of the existing 16:02 UTC cycle. Production indexed all six transfers in blocks 137217714–137217723. A full-window PublicNode comparison matched transaction hashes, log indexes, amounts, participants and block hashes. The official BNB RPC agreed on the end block and independently matched a receipt. A public Scout preview exposed four matching transfers for one recipient. The signed owner's scope was `recent`, with zero wallet matches within partial coverage. Its scheduled sample refreshed at 16:05:30.438 UTC. [Production audit](docs/evidence/INTELLIGENCE_PRODUCTION_SCOUT_2026_12_03.json)
- The cycle ended at 16:25:59 UTC with exit code 0. It completed ten BSC scan jobs across ten contracts, including nine beyond PIEVERSE. The earlier 24-hour audit found bounded windows on 19 of 287 current contracts. The post-cycle audit found windows on 20, with at most ten recorded blocks per contract. Another 267 had stale or unavailable 24-hour coverage. Zero had complete 24-hour coverage, zero current BSC jobs were in retry or failed state, one contract had a canonical transfer within 24 hours, and none had a verified swap in seven days. [Production audit](docs/evidence/INTELLIGENCE_PRODUCTION_SCOUT_2026_12_03.json)
- EVAA received no production window in the audited cycle. It had no near-head checkpoint and 59 current BSC jobs had earlier due times. A separate chain read found 21 ordinary transfers in eight blocks and independently confirmed two receipts. The shared 32-contract log trial returned HTTP 403 before reconciliation completed. It adds no coverage to the production ledger. [EVAA and wider-coverage evidence](docs/evidence/INTELLIGENCE_PRODUCTION_SCOUT_2026_12_03.json)
- An official BNB Chain RPC verified balances for all 287 catalog contracts in a bounded local direct read. It returned CORS headers, and hosted Chromium recorded a `connect-src` violation from the production wallet page. A narrowly scoped direct browser path or the user's configured wallet RPC remains a candidate after service permission, verified hosted reads and resource controls. The public feature flag remains off. BNB Chain disables `eth_getLogs` on its documented public mainnet endpoints. [BNB Chain JSON-RPC documentation](https://docs.bnbchain.org/bnb-smart-chain/developers/json_rpc/json-rpc-endpoint/)
- The read-only BSC coverage reporter now includes near-head checkpoints and due times. At 19:53 UTC it recorded 277 due current BSC scopes. The oldest due time was November 21 at 15:31:42 UTC. These are open scheduling gaps. [Queue and coverage evidence](docs/evidence/INTELLIGENCE_PRODUCTION_SCOUT_2026_12_03.json)

## Genuine Sentinel finding and Proof verification

- At 19:52:12 UTC, the owner's genuine Agent ID published the PIEVERSE finding at BSC block 137248263, log 154. PublicNode and BNB Chain RPC matched the canonical receipt and exact zero-value calldata. PublicNode returned Agent ID balance 1 at the receipt block, and the BNB RPC returned 1 at a later confirmed block. Both verified the registry runtime. The transaction used 103,919 gas and paid 0.000005908258628740 BNB.
- Anonymous indexing returned HTTP 200. Sentinel and Proof expose the same original claim. A separate SHA-256 implementation independently reproduced the indexed commitment from the public canonical document. Production rejected the altered claim with HTTP 422 and `ATTESTATION_REJECTED`. The original still verified afterward. One wallet has three genuine indexed interactions. The provisional unique count remains one. [Finding and integrity evidence](docs/evidence/INTELLIGENCE_GENUINE_PIEVERSE_FINDING_2026_12_03.json)

## Public research and collector capacity candidate

- The public candidate adds a canonical-receipt Alpha Radar, two-block curated wallet comparison, local saved Scout mandates and sample comparisons, worker wake disclosure and a direct route from evidence to Proof and subsequent evaluation. Existing accounts and private Watchlist remain unchanged. The review handoff exposes the original JSON and exact Binance preview command.
- Production measurement found 10 BSC scans, 83 BSC RPC calls and approximately 1,880 Alchemy CU in the 23-minute 48-second cycle. Solana used 929 seconds of foreground scan time. The candidate adds an opt-in per-cycle Solana time allowance and removes unused decimals reads from empty ordinary scans while keeping canonical verification. The allowance defaults to disabled. A separate approved worker rollout and measured cycle are required. [Measured capacity, alternatives and costs](docs/ARCHITECTURE.md#public-intelligence-capacity-and-december-3-candidate)
- The live finding and its tamper check remain verified. Public arbitrary wallet lookup remains disabled. The candidate `/start` uses the existing unsigned draft endpoint, generates separate AI Pro preview and authorization prompts, and restores the original draft for public receipt verification. Production `/start` returned 404 on December 4 while the existing developer guide returned 200. The AI Pro custom call still awaits the owner's in-product preview. [Beginner and reviewer guide](docs/AGENT_ID_PILOT.md)
- The unsigned sopski.ai AI Pro pilot follows a distinct PIEVERSE wallet over 24 hours. Two RPCs agreed at block 137287071 on Agent ID balance 1, registry runtime and the simulated mandate ID. Both estimated 0.00000492605 BNB in gas, with 0 BNB transferred. The public draft showed four matching transfer logs in partial coverage. Save the original publication and submit only a genuine receipt. The existing three interactions still represent one provisional unique participant. [Exact pilot prompt and evidence](docs/AI_PRO_SCOUT_PILOT.md)
- The Creative Studio brief, original social artwork and storyboard are in [Public research experience](docs/PUBLIC_EXPERIENCE.md). Production promotion is separate from Git branch review. No final video has been rendered.
- Candidate verification used disposable PostgreSQL on loopback. Migrations applied, all 200 application tests across 37 files passed, TypeScript and lint passed, and the production webpack build succeeded. Three Chromium tests passed covering anonymous navigation and owner protection, curated wallet comparison, and beginner-guide receipt checks. A separate Chromium scenario verified wallet-specific prompt generation, draft recovery across a reload, the genuine Proof page and the signed mandate's scheduled sample API. An independent local recalculation matched the canonical finding and changed when the claim was altered. Desktop, tablet and mobile captures are held locally under `artifacts/intelligence/premium-2026-12-04/`.
- Continuation order is to replay the owner pilot preview inside Binance AI Pro and record whether it supports the exact call. Obtain separate approval for the reviewed Vercel revision and optional Render duty allocation. Verify the deployed guide and receipt handoff, measure the next worker cycle against the documented baseline, and reconcile the first independent review only after its genuine canonical receipt.
- December 4 registry recheck used the existing production parser on Binance's public response. BSC had 503 unique contracts, of which 287 were current and 216 offline. The production Scout API still returned the December 3 16:05:30.438 UTC scheduled sample, with zero matching events within partial coverage for the signed wallet. The Proof API still matched the genuine commitment and had no indexed review or correction. [Official Alpha registry](https://www.binance.com/bapi/defi/v1/public/wallet-direct/buw/wallet/cex/alpha/all/token/list)
- GitHub Actions and the Vercel Preview check passed for application commit `fb28333b5a7b643c19f8c8f5c17309a136e9ff1c`. The additional local full browser attempt recorded a cold Next.js development chunk timeout in the private Rotation page. The focused Chromium suite against the production build passed separately. [GitHub Actions run](https://github.com/sopskistar/Flownix/actions/runs/47241668156)

## Flagship public interaction candidate

- The Intelligence Flow connects the historical 50,000 PIEVERSE receipt, fixed-block wallet balance, Forensics, the published sopski.ai finding, the indexed Proof commitment and the separate follow-up. Each stage has a keyboard and touch control and leads to its actual research surface. The Radar filter searches the bounded captured sample and expands the exact receipt and prefilled Scout scope.
- Proof displays block and log alongside the publication receipt and hash comparison. Sentinel shows the canonical observations as a timeline. The public homepage links to the genuine active Scout mandate. The existing flow mark, wordmark and favicon are retained, and the social art echoes the research sequence. [Design research and refinement](docs/PUBLIC_EXPERIENCE.md#flagship-visual-pass)
- Production promotion needs the exact reviewed web revision. This candidate introduces no new migration, provider or worker setting. The separate collection experiment, AI Pro pilot, arbitrary wallet lookup and independent review gates remain open.

The flagship production build, TypeScript and lint completed. The full application suite passed 200 tests across 37 files. Four focused Chromium tests passed against the final build. Desktop and mobile separately exercised the verified production evidence imported into a disposable database. The intervening smoke failure came from port 3074 already being occupied; the final smoke used separate ports and confirmed the expected page before running tests. Screenshots and QA recordings are under `artifacts/intelligence/flagship-2026-12-04/`.

The owner successfully previewed the exact AI Pro pilot. Two RPCs independently simulated the identical calldata at block 137337279. Binance returned no fee or decoded ABI and did not broadcast. The next manual action is a fresh preview and a separate authorization only after reviewing the exact outcome, expiry and fee. [Pilot verification](docs/AI_PRO_SCOUT_PILOT.md)

### December 4 approved production rollout

Vercel production serves exact approved commit `fb28333b5a7b643c19f8c8f5c17309a136e9ff1c` at deployment `dpl_AzMPXjSZiQoZsQNsS8xE3wyzK2aY`. Anonymous desktop and mobile loaded `/start`, navigated to the genuine matched Proof commitment and verified the owner redirect. Desktop replayed the existing signed Scout receipt and resolved to the original active mandate. An initial headless client loaded HTML without its static assets. Curl verified the assets, and the known Flownix edge passed the complete Chromium checks with TLS and the canonical hostname. [Production evidence](docs/evidence/INTELLIGENCE_APPROVED_WEB_ROLLOUT_2026_12_04.json)

The normal 04:02 UTC cycle completed ten bounded BSC windows. It collected three canonical transfers for ordinary Alpha token O. Independent RPCs matched the three logs and the live Scout preview returned them under partial coverage. PIEVERSE received a fresh ten-block window with zero transfers. EVAA had no window in that cycle. The earlier one-cycle plan used local timers before the 16:02 UTC wake. The prior allowance was zero at preflight. [Independent evidence](docs/evidence/INTELLIGENCE_FRESH_ALPHA_SCOUT_2026_12_04.json)

The flagship implementation began at `344eb59f301ad3922edc504c32437c281b2d4315`. The follow-up adds a derived per-draft transaction review and separately timed receipt observations. See the subsequent flagship production checkpoint for the approved full revision.

At 07:55 UTC, production had 287 enabled current BSC scopes, 19 with a complete bounded window in the rolling 24 hours, and 268 without one. Nine canonical observed transfers involved two contracts. No contract covered a full 24-hour interval ending five minutes before the audit. 277 scopes were due, intensive selection was empty, and the trailing seven days contained zero indexed verified swaps. EVAA had no near-head checkpoint and its latest complete stored window was November 21 at 15:44 UTC. [Rolling coverage and Scout evidence](docs/evidence/INTELLIGENCE_APPROVED_WEB_ROLLOUT_2026_12_04.json)

The flagship's exact GitHub workflow passed the build, application suite and full Playwright stage. Live mobile Chromium verified the curated two-block wallet comparison and saved Scout navigation. A test device replayed two archived genuine worker sample timestamps and displayed zero new events under partial coverage. This verifies comparison behavior. Independent repeat usage awaits actual participants. [Exact flagship CI](https://github.com/sopskistar/Flownix/actions/runs/47290698396)

### December 4 resumed checkpoint

The recovered final candidate build completed successfully. The full application suite passed 201 tests across 37 files, TypeScript and lint passed, and all four focused Chromium tests passed. Initial loopback connection refusals occurred during server startup. The onboarding scenario then verified the derived transaction details, generated prompts, draft recovery across a reload, genuine Proof rendering and HTTP 200 from the original mandate API. The follow-up scenario verified that the original PIEVERSE cutoff stayed fixed and its actual evidence remained insufficient. Separate synthetic logs in a disposable database exercised the shared-source comparison and proved the published case remained unchanged through the API.

At that checkpoint the Vercel alias still resolved to the first approved deployment. Render's three trial timers were disarmed before launch. The local user manager showed `Linger=no`, so a WSL shutdown can stop every local timer. The existing Render revision and the prior unset allowance were preserved. No trial cycle, restoration redeploy, plan change or measurement is claimed. No existing hosted Render credential was found in the repository secret-name list. The local trial scaffold and baseline remain in `/tmp/flownix-dec4/`.

Binance's 12:12 UTC public registry capture had 288 current BSC contracts and 215 offline. NES, `ALPHA_1156`, became current at `0x097acf27503753e77bca940277806156c5925b81`. The 12:08 UTC worker audit still had 287 enabled contracts, all due. It recorded 19 complete bounded windows, zero full 24-hour windows, nine canonical transfers across two contracts, zero intensive scopes and zero verified swaps in the preceding seven days. EVAA still had no near-head checkpoint. [Production evidence](docs/evidence/INTELLIGENCE_APPROVED_WEB_ROLLOUT_2026_12_04.json)

### December 4 flagship web production checkpoint

Vercel built and promoted the owner-approved `891c2b3071f55ef69774e38268847a5906e9a637` web revision. A full-SHA metadata filter and inspection of the canonical alias identify production deployment `dpl_8qpDh8LbWzeGYcotRyuCtFPqdibW` as Ready. This release involved no database migration, worker deployment or configuration change, or registry redeployment. [Vercel deployment](https://vercel.com/sopskistars-projects/flownix/8qpDh8LbWzeGYcotRyuCtFPqdibW) · [Successful CI](https://github.com/sopskistar/Flownix/actions/runs/47332884132)

Production Chromium verified desktop keyboard navigation and enabled stage motion, mobile touch and reduced motion, eight Radar receipts with four PIEVERSE matches, receipt disclosure and Scout handoff, the curated two-block wallet comparison, unsigned transaction review with separate AI Pro prompts, saved-draft reload recovery, and the genuine Sentinel and Proof record. Desktop replayed the already indexed CLI receipt and recovered the original active Scout mandate. Both browsers received HTTP 307 to `/login` from `/owner`. The fixed PIEVERSE follow-up remained `insufficient_data` under partial coverage. Homepage captures at 1440, 1280, 768 and 390 pixels had no horizontal overflow. [Production smoke and capture index](docs/evidence/INTELLIGENCE_FLAGSHIP_WEB_PRODUCTION_2026_12_04.json)

The AI Pro pilot still requires the owner's acceptable fee-bearing preview and a genuine receipt. Independent review and participation remain open. Arbitrary public wallet discovery still requires provider permission and hosted safeguards. Coverage and verified swap ingestion still depend on collection, and a measured worker trial requires a restoration path outside WSL. [Acceptance gate](FUNCTIONAL_ACCEPTANCE.md)

### Independent fee-review candidate

The repeated owner AI Pro preview passed simulation but supplied no transaction fee or gas limit. The unchanged pilot produced a fresh read-only independent estimate at block 137403869. Two BNB Chain RPCs matched the deployed registry, Agent ID ownership, exact calldata simulation, 98,521 gas and a 0.05 gwei price, yielding 0.00000492605 BNB at the recorded time. The separate Binance gas lookup is documented as a per-unit observation, and local access returned `SESSION_EXPIRED`. It does not establish the custom-call fee or how Binance selects it. [Read-only evidence](docs/evidence/INTELLIGENCE_AI_PRO_INDEPENDENT_FEE_2026_12_04.json)

The web candidate rebuilds the transaction on the server, uses two explicitly configured independent HTTPS RPCs, caps public fee requests at 40 per day and applies the durable provider budget. It displays freshness, gas assumptions, Agent ID, simulation, balance and uncertainty, and keeps the Binance fee requirement in place. Vercel promotion and the fee-provider settings require separate approval. The proposed estimate-based owner-only review policy also requires separate approval. The flagship release remains live and the original pilot is unsigned. [Policy and supported alternatives](docs/AI_PRO_SCOUT_PILOT.md#independent-fee-review-candidate)

### Bounded collection and Render trial candidate

A new PublicNode address-array probe matched 39 transfer log keys from three independent per-contract calls over ten blocks. It reduced three log requests to one and did not improve elapsed time in that sample. Two RPCs also verified the Pancake V3 factory and canonical O-side swap at block 137406102, log 121. The settlement remains unattributed. The 15:53 UTC production audit still had only 19 complete bounded windows out of 287 configured scopes and zero recent indexed verified swaps. General coverage, persistent accumulation analysis and arbitrary public wallet access remain gated. [Bounded collection and swap evidence](docs/evidence/INTELLIGENCE_BSC_BOUNDED_COLLECTION_2026_12_04.json)

The new worker trial binds the temporary 300-second allowance to one exact persisted wake. The supervisor atomically reserves the wake under its existing budget transaction and passes the override only to that cycle’s child. A missed or consumed wake expires without requiring cleanup from a laptop. Render production settings and the prior effective allowance remain unchanged. A separate approval must identify the worker commit and the next eligible absolute wake. [Trial and measured alternatives](docs/ARCHITECTURE.md#one-cycle-hosted-render-trial-candidate)

PublicNode's published RPC terms now supply a clear first-party display basis for the existing server-side Wallet Detective path. The 16:00 UTC isolated test checked all 288 current BSC Alpha contracts. The curated address had 164 nonzero balances and no failed token reads. Two RPCs independently matched three balances, which also matched the December 2 pinned snapshot. The production feature flag remains off pending hosted quota, error handling and independent client checks. [Wallet evidence](docs/evidence/INTELLIGENCE_PUBLICNODE_ALPHA_WALLET_2026_12_04.json)

### Receipt recovery CI correction

GitHub run 47371587653 passed the build and application suite, then failed one of 17 browser tests. In an isolated copy at 9300516, Chromium held back the client scripts and reproduced an enabled server-rendered recovery button before its click handler could run. The corrected form disables browser-dependent controls until hydration. The same test then passed, preserving the missing-draft alert and checking that a real browser-storage load clears it. GitHub did not retain the failed job's local trace, so CI now uploads failure traces. The independent PostgreSQL health probe now specifies the existing test database and role. The separately approved fee revision contains the pre-fix form and was held from production. [Failed run](https://github.com/sopskistar/Flownix/actions/runs/47371587653/job/145175606457)

The authorized Render candidate `5fc44500a0a9da3d10038b5c26c676296d625cab` is live as `dep-dc9jmu8u01pc73ab9ojg`. Read-only verification after deploy showed the exact December 5 04:02:13.277 UTC wake still pending, the normal Solana allowance unset, and Telegram disabled. The server-side trial expires after its reserved cycle. Its measured results are pending the actual wake.

A separate default-off collector candidate persisted one genuine Pancake V3 O-side swap in a disposable database and reconciled the block, receipt and classification with an independent RPC. This is a partial pool window with no wallet attribution. [Swap evidence](docs/evidence/INTELLIGENCE_BSC_SWAP_PERSISTENCE_2026_12_04.json)

### Local wallet activation checks and frontage candidate

The same-origin wallet endpoint passed isolated cache and durable budget checks. Desktop and mobile each investigated a different address against all 288 catalog contracts through the local production build. Each scan verified all 288 balances, and repeat requests returned the identical cached observation. Client headers were emulated locally. Vercel reported no isolated preview environment variables, so the production flag stays off pending trusted-host isolation and quota validation with an isolated hosted database. [Local browser wallet evidence](docs/evidence/INTELLIGENCE_WALLET_LOCAL_RELEASE_GATE_2026_12_04.json)

The homepage candidate adopts an expanded seven-stage evidence visualization, keyboard/pointer/touch interaction, a separate monitoring stage and scroll motion with a reduced-motion fallback. Four viewport captures and two QA recordings use the candidate production build and disposable public fixtures. [Visual acceptance evidence](docs/evidence/INTELLIGENCE_ATLAS_QA_2026_12_04.json)

The 23:15 UTC read-only production audit found all 288 official current BSC scopes configured. Nineteen had complete bounded windows, 269 did not, and none had full 24-hour coverage. Six contracts had 42 canonical transfers in the rolling day. There were zero intensive scopes and zero indexed verified swaps during the rolling week. This audit predates the reserved Render trial. [Coverage evidence](docs/evidence/INTELLIGENCE_BSC_COVERAGE_2026_12_04_2315.json)

### December 5 authorized trial completed

Render recorded the exact trial reservation once, applied the 300-second allowance only to its collection process, and finished with exit code zero after 23 minutes 47 seconds. The next persisted wake is 16:02:14.060 UTC, which cannot match the expired trial. The configured baseline remains unset and evaluates to zero. No follow-on duty cycle has been observed yet. [Production trial ledger](docs/evidence/INTELLIGENCE_RENDER_AUTHORIZED_TRIAL_2026_12_05.json)

The trial delivered 73 distinct complete BSC windows versus 10 in the comparison cycle, with 562 estimated BSC RPC requests versus 83 and 12,510 attributed Alchemy CU versus 1,880. Solana completed three scans using 304.3 summed seconds, including the permitted drain. BSC stored 111 canonical ordinary transfers across 14 tokens, with zero swaps. PIEVERSE was the first BSC scan. It and EVAA had independent canonical reconciliation of 3 and 57 logs respectively. The rolling snapshot at 06:01 UTC recorded 82 bounded windows out of 288, up from 19 in the 23:15 UTC pretrial snapshot, and 150 ordinary transfers across 18 contracts. No token had full 24-hour coverage. [Production trial and coverage](docs/evidence/INTELLIGENCE_RENDER_AUTHORIZED_TRIAL_2026_12_05.json)

The public EVAA Scout preview used 32 matching transfers in a recent partial sample. It showed a circular transfer path, a repeated-transaction pattern and one shared-source receipt observation. Evidence was insufficient for purchase and persistent-balance claims. The existing owner PIEVERSE mandate refreshed at 04:05:20 UTC and found zero matches for its own wallet under partial coverage. [EVAA public Scout scope](https://flownix.xyz/intelligence/scout?wallet=0x26deb24a2623cf54452ab5183e2c34551831d54d&token=0xaa036928c9c0df07d525b55ea8ee690bb5a628c1)

### December 5 corrected web release and mobile handoff

Vercel production deployment `dpl_DD7mU3TnDS6JiXQyCaCLvyNULdg8` is Ready at the
approved `7ca8489c00bef58cbd62a8b59ce2b6cc77d1a191` revision. GitHub Actions
`47439670019` passed for that revision. The deployed two-RPC fee review returned
98,521 gas at 0.05 gwei and an independent range of 0.00000492605 BNB at block
137524609. That quote has expired.
[Deployment and fee evidence](docs/evidence/INTELLIGENCE_APPROVED_FEE_WEB_ROLLOUT_2026_12_05.json)

The mobile candidate prepares the exact existing owner pilot and recovers it
with a public hash. The route defaults to off. The independent Pokter receipt
demonstrates a successful external reference, and the Flownix pilot remains
awaiting a separate owner-only web rollout and the owner's on-device
authorization. [Mobile handoff and primary-source evidence](docs/AI_PRO_SCOUT_PILOT.md)

The approved prior swap candidate limits one receipt per duty process. A
replacement candidate adds a UTC expiry and atomically consumes one durable
reservation before swap-specific provider requests. This keeps the approval
bounded across future duty cycles and restarts. The prior allowance remains the
default, and the next ordinary Render cycle has yet to run. The worker change
requires separate approval. [Worker collection architecture](docs/ARCHITECTURE.md)

The isolated production build returned the exact owner calldata and a fresh quote
in Chromium at 390 px. A retry reused the response. The owner gate rejected an
unrelated address, and receipt recovery rejected invalid hashes and foreign
origins. The browser run stopped at preparation.
[Mobile browser evidence](docs/evidence/INTELLIGENCE_MOBILE_OWNER_BROWSER_2026_12_05.json)

The owner mobile and one-shot swap candidate is
`e8284c5f0f2bb134663a12fd1f73041675d2652c`. The isolated full application suite
passed all 225 tests. GitHub passed TypeScript, lint, the production build,
application tests and its complete browser suite for that exact commit. Both
candidate rollout scopes await approval.
[Exact GitHub Actions run](https://github.com/sopskistar/Flownix/actions/runs/47491549416)

The live corrected web release passed desktop saved-draft recovery, replay of
the original signed Scout receipt, Proof integrity and anonymous owner-login
redirection. Mobile Chromium checked fee review, empty and saved recovery and
Proof on that release.
[Desktop browser evidence](docs/evidence/INTELLIGENCE_APPROVED_FEE_WEB_BROWSER_2026_12_05.json)

The December 5 07:07 UTC read-only production audit found 288 configured
current BSC contracts, 82 with a completed bounded window and 150 canonical
transfers across 18 contracts in the trailing 24 hours. It found zero verified
swaps in seven days. The last completed EVAA window ended at 04:21:45 UTC
and PIEVERSE at 04:02:15 UTC. Three indexed canonical transactions still
represent one distinct Agent ID author. Render remains on `5fc4450`, with the
foreground override unset and the next regular wake at 16:02:14 UTC.
[Saved production audit](docs/evidence/INTELLIGENCE_PRODUCTION_SCOPE_2026_12_05.json)

The Alpha Research Radar extends the public Universe Ledger with chain-aware
contract search, current and historical scopes, keyboard sorting and links to
canonical transaction evidence. The browser checked desktop, laptop, tablet
and phone widths using the saved 288-contract official catalog and public
PIEVERSE evidence. Existing market snapshots are available to the presentation
behind the redistribution gate. The isolated regression proves that the gate
hides prices by default and excludes mismatched chains and inactive listings.
A fresh Binance list check confirms 288 unique current BSC contracts and 215
offline identities. The public participation total is derived from the
canonical registry index. The candidate awaits a separate web promotion.
[Official registry evidence](docs/evidence/INTELLIGENCE_OFFICIAL_ALPHA_COUNT_2026_12_05.json)
· [Desktop capture](artifacts/intelligence/alpha-radar-2026-12-05-desktop.png)
· [Mobile capture](artifacts/intelligence/alpha-radar-2026-12-05-mobile.png)

### December 5 resumed owner and hosted QA milestone

Vercel production was verified at `36a141f` on
`dpl_GNVr6JHeABmCiUn3KjAPfaobhZF5`. The owner-only PIEVERSE request returned
fresh independent fee evidence and rejected a different wallet with HTTP 404.
The desktop fee panel returned HTTP 200 estimated and the existing signed
Scout receipt replay opened the same result. The owner has yet to supply the
new mobile transaction hash. Rollback is `dpl_2KtN51hu7ja5oX5dQzqVXf1UDXJ1`.
[Desktop check](docs/evidence/INTELLIGENCE_OWNER_DESKTOP_RETEST_2026_12_05.json)

Render `dep-dc9t54t9el5s73fhfsv0` became live at 09:00:47 UTC on `e8284c5`.
It had not consumed the O/USDT reservation at the 11:25 UTC check. The normal
wake is 16:02:14.060 UTC. Expiry is 16:30 UTC. The Solana foreground override
is unset. Capture actual observations after the cycle.

Neon `neondb_owner` could create a login but lacked SET ROLE for the original
QA login. No database existed after that failing operation. A blank database
now uses the existing compute with a separate restricted QA login that has
zero production application table access. Preview migrations and the genuine
288-contract registry seed are in place. Only the intended Git branch's
Preview environment is connected. Hosted testing is in progress.
[Current handoff](docs/RESUME_CHECKPOINT.md)

### December 5 afternoon verification

The normal Render cycle finished at 16:26 UTC using the default foreground
allocation. It completed ten BSC scopes using an estimated 77 RPC calls,
indexed eight transfers across one token, and refreshed one Scout mandate.
The O/USDT reservation expired without a claim, swap window or verified
receipt. The authorized attempt was tied to an eligible recent token scan.
A separate approval would be required for a new attempt.
[Production cycle](docs/evidence/INTELLIGENCE_NORMAL_DUTY_SWAP_EXPIRY_2026_12_05.json)

The terminal candidate passed Chromium checks at 1440, 1280, 768 and 390
pixels for search, sorting, evidence details and keyboard chart navigation.
A shared server cache served two genuine Alpha observations and Chromium
rendered the subsequent price change. Public prices remain gated while
redistribution rights and production freshness are verified. Production
inventory included 226 active Alpha pairs, 223 with a recent quote and no
recent derivatives observations for the single verified futures association.
[Market verification](docs/evidence/INTELLIGENCE_MARKET_TERMINAL_QA_2026_12_05.json)

In the protected Wallet Detective preview, concurrent lookups returned one
complete response and one pending response. The cache returned the identical
snapshot. A forged forwarding header hit the same client quota and a
different origin was rejected. Global quota, independent balances and hosted
browser checks are tracked separately. The public feature remains disabled.

### December 5 hosted verification and release

GitHub Actions run 47546309107 passed TypeScript, ESLint, the application
suite, the production build, the packaged worker check and Playwright for web
revision `22bdfb56bcf1a937a242a304c3c31d170e63f60d`. Vercel rebuilt it using
the Production environment as `dpl_DJaMWZpghg6USSyUEJmzEtb94H7F`, now serving
`flownix.xyz`. Known-good rollback is `dpl_GNVr6JHeABmCiUn3KjAPfaobhZF5`.
[Exact checks](https://github.com/sopskistar/Flownix/actions/runs/47546309107)

The protected wallet preview rejected exhausted global quota and rolled back
the client debit. Independent BNB Chain and PublicNode RPCs agreed on the
block hash and three holdings at block 137609124. Desktop and mobile Chromium
compared real equivalent snapshots. A QA-only fixture with no balance method
was classified as unavailable and removed. Genuine second-network per-client
isolation is the remaining hosted gate. Production arbitrary lookup stays off.
[Hosted wallet evidence](docs/evidence/INTELLIGENCE_HOSTED_WALLET_QA_2026_12_05.json)

The 17:16 UTC production audit found 288 current and configured BSC contracts,
82 with completed bounded windows and zero with a full single 24-hour window.
The rolling 24-hour transfer count was 119 across 14 contracts. The seven-day
verified swap count remained zero. PIEVERSE and EVAA had completed bounded
collection through 16:02:16 and 04:21:45 UTC respectively. The index showed
one unique provisional participant across three canonical transactions.
[Coverage and participation](docs/evidence/INTELLIGENCE_CURRENT_PRODUCTION_COVERAGE_2026_12_05.json)


The production audit confirmed that the O token received zero of the ten
BSC turns during the approved window. The replacement worker candidate
prioritizes the due sample on a normal BSC turn only for the exact wake
allocated by the duty supervisor. The expired or consumed state restores
the ordinary schedule. Production worker deployment and settings remain
unchanged pending separate authorization.
[Candidate scope](docs/ARCHITECTURE.md#replacement-bounded-swap-sample-candidate)

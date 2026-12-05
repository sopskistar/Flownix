# Flownix functional acceptance

Updated December 3, 2026 UTC. Production is at [flownix.xyz](https://flownix.xyz). The first genuine Scout transaction is confirmed, indexed and visible through its public mandate endpoint. Development changes require a separate application rollout. [Production rollout](docs/evidence/INTELLIGENCE_PRODUCTION_ROLLOUT_2026_12_02.json) · [Scout receipt and results](docs/evidence/INTELLIGENCE_GENUINE_SCOUT_2026_12_02.json)

| # | Requirement | Status and acceptance evidence |
| --- | --- | --- |
| 1 | Scout discovers a relevant genuine event | **Verified in production.** A public Scout preview returned four actual PIEVERSE transfers for one recipient. The production collector's six logs matched an independent read of the complete ten-block window. The signed mandate is recent and reports zero matches for its wallet within partial coverage. [Production collection and Scout audit](docs/evidence/INTELLIGENCE_PRODUCTION_SCOUT_2026_12_03.json) |
| 2 | Wallet Detective retrieves verified holdings for a user-supplied wallet | **Verified with live BSC reads and an isolated database.** Fixed-block Multicall3 verified balances for 288 current BSC Alpha contracts. Concurrent requests shared one budget debit and a replay used the cache. Production migration 0020 is applied and the feature is deployed disabled pending RPC terms, hosted testing and independent client isolation. [Lookup evidence](docs/evidence/INTELLIGENCE_FUNCTIONAL_CHECKS_2026_12_03.json) |
| 3 | Discover additional Alpha holdings | **Verified on-chain.** The supplied wallet held positive balances for 164 current Alpha identities at BSC block 137085057. Seven reported contracts matched independent direct balance reads. [Wallet evidence](docs/evidence/BSC_ALPHA_WALLET_5437_2026_12_02.json) |
| 4 | Reproducible Forensics | **Verified for genuine transfer and repetition evidence.** The live case preserves its inconclusive purchase interpretation. In a separate fresh window, a three-transaction PIEVERSE repetition was observed and independently checked. Intent and common control remain unverified. [Observation and source logs](docs/evidence/INTELLIGENCE_SCOUT_FRESHNESS_2026_12_03.json) |
| 5 | Genuine Agent ID finding | **Verified in production.** Two RPCs matched the canonical PIEVERSE `FindingPublished` log 154 at BSC block 137248263 at December 3 19:52:12 UTC. Anonymous indexing accepted it, and the claim appears in Sentinel. [Finding evidence](docs/evidence/INTELLIGENCE_GENUINE_PIEVERSE_FINDING_2026_12_03.json) |
| 6 | Independent Agent ID review | **Pending.** A second genuine participant must use their own Agentic Wallet and authorize their review. No reviewer identity or transaction has been recorded. |
| 7 | Proof verifies a genuine research commitment | **Verified in production.** Independent SHA-256 canonicalization of the public document reproduced the indexed on-chain commitment. The public Proof page matched the finding and its canonical receipt. [Finding evidence](docs/evidence/INTELLIGENCE_GENUINE_PIEVERSE_FINDING_2026_12_03.json) |
| 8 | Altered documents fail verification | **Verified in production.** An altered claim produced a different hash and the production API rejected it against the original receipt with HTTP 422 `ATTESTATION_REJECTED`. The original remained intact and verified. [Tamper evidence](docs/evidence/INTELLIGENCE_GENUINE_PIEVERSE_FINDING_2026_12_03.json) |
| 9 | Genuine scheduled production Scout sample | **Verified.** The first sample appeared at 04:05:19.876 UTC on December 3. After the production freshness rollout, the worker refreshed it at 16:05:30.438 UTC following a new PIEVERSE collection. The report lists coverage through 16:02:12 UTC and zero matches for the mandate wallet within partial coverage. [Production audit](docs/evidence/INTELLIGENCE_PRODUCTION_SCOUT_2026_12_03.json) |
| 10 | Subsequent evaluation preserves original evidence | **Partial.** The production fixed-window PIEVERSE follow-up returned `insufficient_data` while retaining the original case. The proposed July BTW reconstruction is unavailable from the stored evidence. |
| 11 | Measure exact BSC coverage | **Verified as of December 3 16:28 UTC.** Production matched all 287 current BSC contracts. Twenty had a complete bounded window in the prior 24 hours, up from 19. There were 267 stale or unavailable scopes, zero failed or retrying current scopes, and zero complete 24-hour scopes. One contract had a canonical transfer in 24 hours and none had a verified swap in seven days. [Production audit](docs/evidence/INTELLIGENCE_PRODUCTION_SCOUT_2026_12_03.json) |
| 12 | Anonymous judge access | **Verified.** Production Chromium opened the homepage, Alpha, Wallet Detective, Sentinel and a mobile case-to-Scout-to-Proof flow. Private routes redirected to OAuth. [Browser evidence](docs/evidence/INTELLIGENCE_PRODUCTION_ROLLOUT_2026_12_02.json) |
| 13 | Retrieve useful research via API | **Verified.** The active mandate, exact original PIEVERSE case and receipt are available through structured public endpoints. [Scout API](https://flownix.xyz/api/v1/intelligence/scout/0xae27798dc9613829c3b28ad15642d79d1ba5d5ae8f970152f59746480f6f9661) · [Case API](https://flownix.xyz/api/v1/intelligence/cases/0x353b2d39fce85786dd347711b11f9119890ec016fb85485bd60dd1a19b396e1f) |
| 14 | Independent onboarding | **Anonymous receipt submission verified.** Production accepted the genuine case receipt without a login and accepted an idempotent replay of the already-active genuine Scout receipt. A different Agent ID holder still needs to complete an end-to-end activation or review. [Receipt acceptance](docs/evidence/INTELLIGENCE_PRODUCTION_RECEIPTS_2026_12_03.json) |
| 15 | Abuse protection and budgets | **Production per-IP isolation verified.** The local client received 30 successes and reached HTTP 429. An independent Iceland node returned HTTP 200 on the same path while the local client remained at 429. The separate wallet lookup budgets passed isolated tests. Provider terms and a hosted wallet lookup still need verification before enablement. [Production probe and budget evidence](docs/evidence/INTELLIGENCE_PRODUCTION_RECEIPTS_2026_12_03.json) |

## BSC coverage and recovery

The December 2 official response contained 288 current BSC identities. The December 3 post-cycle reconciliation matched all 287 current contracts without extra current entries. The 16:02 UTC cycle completed ten BSC windows for ten distinct contracts. PIEVERSE was first, and nine others received turns. The longest recorded window was ten blocks. EVAA remained overdue without a production window. Its separate eight-block observation found 21 ordinary transfers and independently verified two receipts. Only production-collected evidence counts toward Flownix coverage. [Production cycle and independent evidence](docs/evidence/INTELLIGENCE_PRODUCTION_SCOUT_2026_12_03.json)

The earlier 375-identity full-recovery NO-GO still holds. A new unpaid EVAA control returned 14 logs across four consecutive eight-block shards at blocks 137087694–137087725. BNB’s endpoint and 1RPC returned `-32005`, and dRPC returned HTTP 429. The 14 logs yielded no supported positive repetition pattern. The range still needs independent reconciliation before it can support a historical coverage claim. [Bounded control evidence](docs/evidence/INTELLIGENCE_FUNCTIONAL_CHECKS_2026_12_03.json) · [Historical benchmark](artifacts/indexing-blockers/REPORT.md)

## Wallet and BTW case notes

All seven reported current BSC contracts had positive exact balances at block 137085057. The current SHARE contract is distinct from an offline contract with the same symbol. The direct Alpha survey excludes other tokens, realizable value and asset price claims. The stored PIEVERSE receipt is a transfer observation without a verified purchase, sale or wallet-control attribution. [Canonical wallet holdings](docs/evidence/BSC_ALPHA_WALLET_5437_2026_12_02.json)

BTW resolves to current Binance Alpha identity `ALPHA_778` and BSC contract `0x444045b0ee1ee319a660a5e3d604ca0ffa35acaa`. The original July 2 post, exact year, ten wallet addresses and transactions are unverified. Testing July 2, 2026 as a provisional cutoff found zero stored complete collection windows in July 1–3 and zero usable pre-cutoff market observations. The stored BTW collection begins November 21 and its first official market observation begins November 17. The claims about $130 million and $30 million to $8 billion remain unverified. The fixed-block balance in the unrelated supplied wallet does not establish the ten-wallet hypothesis. The current data cannot support a historical outcome study from that cutoff.

## Production operations and signing

The existing Starter Render worker completed its first post-mandate cycle on December 3 at 04:25:59 UTC with exit code zero. The scan job last completed at 04:25:28 UTC. Two scan observations reported retry over the trailing 24 hours. Notification processing ran. Telegram live delivery and digests remain disabled. The stored prior delivery and authorization boundaries were preserved. A reliable in-app feed has priority over any new Telegram behavior.

The owner authorized one genuine zero-value Scout transaction through the official Binance CLI. BNB Chain block 137087523, log 103, matches the exact mandate, commitment and verified registry. The canonical transaction time is December 2 23:39:52 UTC. Actual gas was 97,551 at 72,588,204 wei per gas unit. The first address is recorded as potentially qualifying. The organizer makes the final decision, and 29 additional qualifying addresses are needed. [Scout receipt](https://bscscan.com/tx/0xdc1f2e37e77a6cb5f253ad850ba7ae9c4d6aa5247d11644e7e3453f7ba335fd1) · [Official rules](https://www.binance.com/en-ZA/support/announcement/detail/95f5dbe0ea674a48a739b59e046648bf)

## Judge workflow

Open [the PIEVERSE case](https://flownix.xyz/intelligence/cases/0x353b2d39fce85786dd347711b11f9119890ec016fb85485bd60dd1a19b396e1f), inspect the receipt and Forensics, then view the active [Scout mandate](https://flownix.xyz/intelligence/scout/0xae27798dc9613829c3b28ad15642d79d1ba5d5ae8f970152f59746480f6f9661). The public [onboarding and API guide](https://flownix.xyz/intelligence/developers#agent-id) explains independent contribution preparation. Binance DYOR provides Alpha research metrics including holder and liquidity data. Flownix’s demo centers on source-linked observations, falsifiable findings and Agent ID-attributed research history. [Official Binance DYOR announcement](https://www.binance.com/en/square/post/365145338580576)

Deferred commercial work includes paid plans, entitlements beyond the current API boundaries, all-token valuation and continuous multichain collection. Existing plans, duty windows and provider ceilings remain in force.

## Recurring research acceptance gate

Production serves approved web commit `891c2b3071f55ef69774e38268847a5906e9a637`. The flagship rollout verifies the browser journeys below and does not alter earlier collection measurements. [Production provenance and browser evidence](docs/evidence/INTELLIGENCE_FLAGSHIP_WEB_PRODUCTION_2026_12_04.json)

Phone-only signing has a public guide and canonical transaction preparation. Chromium generated separate wallet-specific prompts and recovered the saved draft after reload. Two RPCs independently re-simulated and priced the unchanged pilot. The owner's repeated AI Pro preview passed simulation and omitted the fee. The independent estimate is a web candidate and the alternate owner-only review policy awaits approval. Authorization, an AI Pro receipt and mandate activation remain open. CLI signing and production receipt submission have separate verification. [Pilot acceptance evidence](docs/AI_PRO_SCOUT_PILOT.md)

The December 4 01:10 UTC registry recheck found 287 current and 216 offline BSC contracts. The December 4 04:05:27.641 UTC signed Scout sample still had zero events in the monitored wallet scope under partial coverage. The public Proof API matched the original commitment and returned empty review history.

| Requirement | Implementation and local status | Production evidence and remaining action |
| --- | --- | --- |
| Fresh general Alpha discovery | Public Alpha Radar uses the existing canonical receipt query. It shows event time, collected time, chain, contract and explorer log reference. | Production verified. The December 4 cycle collected three ordinary transfers for current Alpha token O. Two RPCs independently matched the logs and the live Scout preview returned all three under partial coverage. |
| Tokens without active mandates | The scheduler still reserves ordinary turns. The new foreground allowance is opt-in. | Production verified for sampled scopes. Nine ordinary contracts received BSC turns in the December 4 cycle. Token O produced three canonical transfers. |
| Fresh personalized Scout monitoring | Saved mandate, actual planned worker wake and previous saved sample comparison in the candidate. | The signed sample refreshed at 04:05 UTC and returned zero within partial coverage. A separate public O scope returned fresh canonical evidence. A later comparable positive sample is pending. |
| Fair scheduling | The existing 50-mandate feed test and isolated chain rotation are preserved. An isolated PostgreSQL test verifies the wake-bound trial is reserved once and a restart cannot reapply it to that wake. | Ordinary and prioritized turns are production verified. The new 300-second trial requires separate Render approval for an exact UTC wake. The prior allowance remains in place. |
| Arbitrary wallet research | PublicNode permits first-party display, and an isolated server-side scan read all 288 catalog balances with three independent pinned checks. | Hosted trusted-client quotas, cache isolation and failure behavior still need verification. Arbitrary lookup stays disabled. The same-origin server path can retain the existing browser CSP. |
| Portfolio comparison | Compares native and matching contract positions across two verified blocks of the curated wallet. | Production desktop and mobile showed the multi-token holdings and fixed-block comparison. |
| Accumulation-related evidence | Private Watchlist and wallet research are preserved. Locally verified follow-up shows shared-source receipts in separate windows. A read-only two-RPC probe independently established that the address in the O example is a Pancake V3 pool. | Longitudinal balance and concentration claims still need comparable production samples. The probed current pool swap had no supported wallet attribution. |
| Forensics | Published cases and Scout preserve window, rules, results and references. | Original transfer evidence is live. A separate production preview returned no supported repetition in its available sample. The positive repetition example was independently checked in isolation. |
| Genuine Sentinel finding | Existing publication and receipt verified. | Mainnet log 154 is linked from Sentinel, Proof and the production evidence ledger. |
| Independent Agent ID review | Candidate displays the exact preview command and saved document next to public receipt submission. | The live form pre-fills the target and author. A distinct researcher must provide evidence and authorize their own contribution. |
| Proof and tamper detection | Existing public digest verification is preserved. | Independent SHA-256 matched. An altered document was rejected in production against the genuine receipt. |
| Subsequent evaluation | Published cases link to a separate follow-up and preserve the original document. | Both production browsers verified that the frozen PIEVERSE 24-hour interval shows insufficient evidence. The API returned `insufficient_data` and partial coverage. |
| Repeat research visits | Local-only saved mandates show comparison when a newer sample arrives. | The device-local production interface is promoted. Repeat visits by independent users are pending. |
| Independent feedback | The reviewer instructions and verified links are ready to share. | Feedback is pending genuine voluntary participants. |
| Responsive public presentation | Scoped landing, evidence ledger, comparison and Scout layouts reuse the original brand and tokens. | The flagship is live and passed Chromium at 1440, 1280, 768 and 390 pixels without horizontal overflow. Desktop and mobile interaction recordings are available. |
| Qualifying participants | Registry and deduplication evidence preserved. | One provisional unique address, with three canonical interactions. Organizer determination remains authoritative. |

## Flagship interaction acceptance

| Experience | Production evidence | Remaining limitation |
| --- | --- | --- |
| Historical case discovery | Six linked stages reuse the previously verified PIEVERSE case, wallet, finding and commitment. The map represents research order. | Evidence freshness and coverage keep their dated scope. |
| Public Radar | Both browsers filtered eight live sample receipts to four PIEVERSE matches, exercised the filtered-empty state, expanded a receipt and opened the prefilled Scout scope. | The sample represents bounded coverage. |
| Proof and follow-up | Inspect the genuine indexed publication and its matching hash. The case offers a separately dated follow-up and independent review form. | Independent review still awaits a genuine second Agent ID. |
| Input and motion | Desktop stage tabs responded to Arrow Right, Home and End. Mobile tap activated the stages. The computed node animation was enabled on desktop and absent in the mobile reduced-motion context. | Verified in Chromium with mobile viewport and touch emulation. |
| Agent ID onboarding | Both browsers prepared an unsigned Scout draft, inspected the registry arguments, opened separate prompts and recovered the saved draft after reload. Desktop replayed the already indexed CLI receipt and recovered the same mandate. | A genuine AI Pro receipt and activation are still pending. |

## December 4 correction and candidate acceptance

- Receipt recovery passed on corrected SHA `7ca8489c00bef58cbd62a8b59ce2b6cc77d1a191`, including cold hydration, missing draft, saved draft load and validation. The production fee rollout awaits approval of that exact fix. [Corrected hosted CI](https://github.com/sopskistar/Flownix/actions/runs/47439670019)
- The wallet candidate requires a complete match of the saved and current Alpha contract universe before inferring zeros at either pinned block. A disposable PostgreSQL test verified deduplication, cache reuse, per-client isolation, the global limit and explicit partial reads. Hosted wallet signup is still disabled. [Portfolio and provider evidence](docs/evidence/INTELLIGENCE_PUBLICNODE_ALPHA_WALLET_2026_12_04.json)
- The new collector persisted one genuine swap on isolated PostgreSQL with two-provider reconciliation. Broader live swap ingestion is still gated on separate Render approval. [Genuine swap persistence](docs/evidence/INTELLIGENCE_BSC_SWAP_PERSISTENCE_2026_12_04.json)
- The homepage candidate passed the four viewport checks and real interactions, including pointer, keyboard, touch and reduced motion. Final visual judgment and production promotion are still pending. [Visual acceptance evidence](docs/evidence/INTELLIGENCE_ATLAS_QA_2026_12_04.json)
- Each of the 30 sustained product and release gates has a distinct status in the [completion audit](docs/FUNCTIONAL_COMPLETION_AUDIT.md).

## December 5 measured production acceptance

- The single-use hosted trial completed with 73 distinct BSC windows and 111 ordinary transfers across 14 contracts. PIEVERSE led the BSC lane. EVAA's 57 logs and PIEVERSE's three logs independently reconciled. The later rolling snapshot had 82 bounded scopes out of 288 and zero full 24-hour windows. [Trial evidence](docs/evidence/INTELLIGENCE_RENDER_AUTHORIZED_TRIAL_2026_12_05.json)
- A fresh EVAA public Scout preview found a circular path and repeated transfer pattern within partial coverage, together with a shared-source receipt observation. Purchase and balance persistence remain unresolved for that scope. The owner’s active PIEVERSE mandate again returned zero matching transfers within partial coverage. [Public EVAA Scout](https://flownix.xyz/intelligence/scout?wallet=0x26deb24a2623cf54452ab5183e2c34551831d54d&token=0xaa036928c9c0df07d525b55ea8ee690bb5a628c1)
- The trial marker cannot recur. The subsequent normal cycle verified default scheduling. The one-pool reservation expired unclaimed and production swap ingestion remains zero.

### December 5 release evidence

| Requirement | Production evidence and pending acceptance |
| --- | --- |
| Receipt recovery and protected owner access | Exact corrected Vercel release `7ca8489` is Ready. Fee review returned an agreed production estimate. |
| Mobile onboarding and recurring Scout research | Wallet-specific mobile handoff and canonical hash recovery implemented behind an off-by-default setting. Owner rollout and a genuine mobile Scout receipt are pending. |
| Genuine participation and independent review | Provisional count remains 1 of 30. Pokter activity is on a different registry. Independent Flownix review is pending. |

### Alpha Research Radar candidate

The existing public ledger now supports searches by chain and contract, a
current/historical listing filter, sortable visible rows, timestamped indexed
chain evidence, and Scout navigation for a supported BSC public receipt. The
dated December 5 rollup reports 82 of 288 with completed bounded windows and 0
with full 24-hour coverage. Price observations use the existing market snapshot
pipeline with public distribution off by default. Live streaming, public
derivatives and a verified outcome study remain pending.

## Thirty-requirement completion audit

| # | Requirement | Verified state or next gate |
| --- | --- | --- |
| 1 | Preserve repo history and release identity | Exact approved web and worker revisions recovered. Candidate changes use the existing branch. |
| 2 | Production rollback | Owner-only rollback Vercel deployment recorded in the resume checkpoint. |
| 3 | Owner mobile request | Live canonical PIEVERSE request returns; unrelated wallet returns 404. |
| 4 | Independent fee review | Two RPCs verify ownership, registry and simulation. Desktop retest returned estimated. Fee quote expires. |
| 5 | Exact transaction preview | Chain 56, zero value and canonical calldata match. Owner on-device preview is pending. |
| 6 | Explicit authorization | App prepares requests. The wallet owner confirms the exact successful preview separately. |
| 7 | Receipt recovery | Public hash recovery and existing signed Scout replay verified. New owner pilot hash pending. |
| 8 | Phone-first onboarding | Candidate includes a wallet-bound prompt and guided recovery. Public mode awaits separate approval. |
| 9 | Participation integrity | One indexed distinct canonical author across three transactions. |
| 10 | Recruitment and independent review | Invitation drafts, troubleshooting and independent research review link prepared. |
| 11 | Wallet data rights and balanced quotas | PublicNode first-party application terms verified. Durable quota lanes remain required. |
| 12 | Hosted Wallet Detective isolation | QA uses a blank Neon database and an unprivileged role with zero production table access. Hosted checks tracked separately. |
| 13 | Fixed-block holdings and comparisons | Local pinned evidence and equivalent-snapshot comparisons verified. Public arbitrary lookup remains gated. |
| 14 | Exact Alpha market identity | PIEVERSE BSC contract maps to Binance Alpha ID ALPHA_469 and its active USDT pair. |
| 15 | Shared cached prices | Candidate ticker reads stored source observations with a one-minute shared cache. Public quote gate remains off. |
| 16 | Historical chart | Candidate review uses actual observation timestamps, quote units and keyboard selection against genuine fixture evidence. |
| 17 | Responsive research | Desktop table and stacked phone rows preserve contract details, collection, transfers, swaps and conditional market cells. |
| 18 | Market cap, FDV and volume expansion | Quote volume present where available. Cap/FDV and comparable completed-volume baselines remain pending for the public grid. |
| 19 | Futures positioning | Existing research paths remain. Broader verified instrument matching and public display rights remain pending. |
| 20 | BSC collection coverage | Observed 82 completed bounded windows of 288 current contracts; full 24-hour coverage is unverified. |
| 21 | Sustainable multichain collection | One cycle measured 73 distinct BSC windows. The subsequent default cycle completed 10 BSC and nine Solana windows. Broad continuous coverage is open. |
| 22 | Verified swaps | The scoped O/USDT reservation expired unclaimed after an ordinary cycle. No sample window or receipt exists. |
| 23 | Accumulation Watchlist | Existing persistent evidence remains. Full volume, ownership and downstream transfer attribution requires supporting observations. |
| 24 | Runner Lab | Existing research remains available. The Terminal Nox-style combined prospective profile remains partial. |
| 25 | Forensics | Public research distinguishes transfers from purchases and uncertain attribution from proof. |
| 26 | Scout | Public deterministic research and signed draft recovery remain. Genuine AI Pro completion is pending. |
| 27 | Sentinel and Proof | Existing Agent ID attribution, published evidence and commitment verification remain live. |
| 28 | Performance Lab | Existing prospective evaluation remains. Comprehensive fresh benchmark outcomes are pending. |
| 29 | Alerts, Journal and Data Health | Existing capabilities and evidence controls remain. Telegram is disabled and the audited collection gaps are disclosed. |
| 30 | Submission and demo readiness | Storyboard and candidate evidence prepared. Final demo and organizer-confirmed participation threshold are pending. |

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


Production terminal smoke verified responsive evidence at all four widths,
the existing owner-only mobile handoff and public Proof. GitHub Playwright
reported 17 passing tests for the production code. The next worker candidate
addresses selection of an eligible sample on the authorized wake. A production
swap remains an open acceptance requirement.
[Production web evidence](docs/evidence/INTELLIGENCE_TERMINAL_WEB_RELEASE_2026_12_05.json)

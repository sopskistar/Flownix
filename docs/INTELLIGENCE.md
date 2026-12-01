# Flownix Proof of Intelligence

Scout uses existing on-chain observations to preview and rerun a research mandate. Forensics tests discrete explanations. Sentinel preserves a case and its evidence cutoff. Proof records who published, challenged or corrected a document and when its commitment reached BNB Chain.

## Access and data flow

- Public routes start at `/intelligence`. They read explicitly published case and portfolio rows. Token lists read the chain and contract keyed Alpha registry. Public routes never join private notes, labels, journal entries, paper positions or watchlists.
- The anonymous intelligence overview is served at `/` and `/intelligence`. The existing GitHub OAuth workspace opens at `/owner`. The public Alpha universe is at `/intelligence/alpha`. Case publication and provider refresh require the existing server-side owner check and same-origin requests. Owner publication is explicit. Public portfolio distribution is off by default. When enabled, an explicit owner action publishes only the latest saved snapshot per network.
- Anyone can preview a submitted research document. Indexing requires a successful direct transaction from the stated author. The registry gates each write on current Agent ID ownership. Browser signing remains unavailable. Separate researcher OAuth accounts, API keys and tenant entitlements are future work.
- Owner Wallet Detective pulls at most two 100-row index pages per network and verifies up to 12 discovered ERC-20 balances and their decimals, plus the native balance at a pinned block. It retries through later explicit refreshes, uses a 15-minute snapshot cache and limits provider refreshes to 12 per day. Each chain has independent status. BNB Chain and Ethereum are supported. Standard RPC alone cannot enumerate a wallet’s token holdings.
- Public reads never trigger provider inventory scans. Wallet Detective includes two curated fixed-block investigations from direct RPC observations. Public snapshots produced by indexed discovery require both explicit publication and `INTELLIGENCE_PUBLIC_PORTFOLIOS=true`. Leave that flag and quote distribution off until owner review confirms redistribution rights for the provider account. Curated investigations have no published valuation. Quote redistribution is separately gated by `INTELLIGENCE_PUBLIC_QUOTES`. The holdings table labels the difference between a direct read and an index result. An unpriced asset has no value estimate. A price requires an observed venue timestamp and the nominal estimate also requires a fresh fixed-block balance and reported liquidity of at least 100,000 quote units. The liquidity input is registry-reported and does not measure executable depth.
- Scout is an on-demand service. A mandate persists its configuration, ownership and activation state. Each run reads canonical transfers, attributed swaps and sampled balances and returns collected coverage and last completed scan time. The optional existing-worker feed refreshes at most eight active mandates in the outcomes job, reading up to 20 already collected canonical transfers per mandate. It issues zero RPC requests and uses a three-second statement timeout and an hourly minimum refresh age. Render duty scheduling determines actual cadence. The feed filters away orphaned transfers at read time. Telegram delivery and private mandate commitments are deferred. Owner delivery stays on its existing policy.

## Coverage and methods

Forensics methodology `flownix-forensics/1` checks five things. A purchase requires a wallet-attributed verified swap matching both the receipt's transaction and block hash. Return paths start and end at the focal wallet in two or three chronological edges. Repetition requires three distinct transactions with the same atomic amount or counterparty in the same direction. Persistence needs a prior sample, an initial post-receipt increase and a later block that still reflects at least that increase. Evidence sufficiency describes assembly and missing inputs. Each check carries a timestamp, observation window, coverage, limitations and original references.

These tests are bounded to collected evidence. Incomplete results stay partial. A receipt can have several economic interpretations. A circular path does not substantiate common ownership. Snapshot persistence cannot show intra-window activity. Wallet entity status derives from direct account-code observation. Unknown entity attribution stays unknown.

Case documents freeze their original window and observation availability to preserve exactly what research could know at publication. Existing Journal and Performance Lab expose links to Proof and public cases. The public case follow-up fixes a 24-hour observation period from the original cutoff and reports available evidence, pending windows and insufficient coverage. The existing outcome pipeline remains available for the private workspace. Public finding-specific outcome scoring remains open.

## Case and portfolio evidence

The initial wallet is `0x543714f349970cd3b02d6dc6a85ac8641f2bb3a3`. A bounded BNB Chain fetch verified an outgoing **50,000 PIEVERSE** Transfer at block 136718707, log 115. A later fixed-block read confirmed **10,684,856 PIEVERSE** at block 136725963. A separate confirmed read observed **248,810,619 BTW** at block 136725066. The bounded BTW transfer lookup found no matching index records in its tested window. These are quantities, and the available evidence does not determine trade classification, causality or the claimed portfolio valuation. [PIEVERSE transaction](https://bscscan.com/tx/0x2490d558455d4afc59508f9975d70008eb4f80d2a4dfe9ae20e9b74673d627a9) · [PIEVERSE block](https://bscscan.com/block/136725963) · [BTW block](https://bscscan.com/block/136725066)

The portfolio probe returned 100 BNB Chain rows including BNB and 10 Ethereum rows including ETH. The BNB Chain index stopped after one page and a failed continuation. Ethereum reached the end of its provider response. Native balances were **77.063952140325 BNB** and **0 ETH**, at blocks 136722761 and 26532133 respectively. The amount of native ETH says nothing about its ERC-20 balances. The probe produced no trusted dollar total. The portfolio capture is in the ignored local `artifacts/intelligence/` directory. The [verified receipt and fixed-block balance capture](evidence/INTELLIGENCE_PIEVERSE_BNB_2026_12_01.json) is tracked.

Run the capture commands with scoped, server-only provider variables. These commands issue only read calls.

```sh
node --import tsx scripts/wallet-portfolio.ts WALLET OUTPUT_JSON
node --import tsx scripts/wallet-case-evidence.ts WALLET TOKEN OUTPUT_JSON BLOCK_SPAN
```

`apps/web/scripts/load-local-investigation.ts` imports captures into a disposable loopback database. It takes the official registry JSON, its UTC observation timestamp, the portfolio capture, and the evidence capture in that order. The owner UI can then publish from collected production evidence after approval.

## Research format and API

`flownix-case/1`, `flownix-mandate/1` and `flownix-research/1` are versioned JSON documents. The canonical format writes JSON without whitespace, sorts every object’s keys as UTF-16 code units, preserves array order and uses ordinary JSON string escaping. It supports JSON booleans, strings, null, safe integers and JSON trees. Atomic amounts are decimal strings. There is no Unicode normalization. SHA-256 hashes the UTF-8 serialization. A `0x` prefix marks the 32-byte hex digest. The contract stores that digest as `bytes32`. The contract’s Keccak namespace keys are separate from document digests.

```sh
node --import tsx scripts/research-hash.ts document.json EXPECTED_HASH
```

All API paths below start at `/api/v1/intelligence`. Responses use the `flownix-intelligence/1` envelope with either `data` or `error.code`. Lists accept `limit` from 1 to 50 and `offset` from 0 to 9999. Requests are no-store. Logs and counters use fixed resource lanes without wallet identifiers, source URLs or payloads.

| Method and path                                                                      | Scope                                                             |
| ------------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| GET `/tokens/{chain}` and `/tokens/{chain}/{contract}`                               | Registry and linked cases                                         |
| GET `/portfolios/{address}`                                                          | Explicitly published snapshots                                    |
| GET `/cases` and `/cases/{caseHash}`                                                 | Published case list and full documents                            |
| GET `/wallet-activity/{caseHash}`                                                    | Case transfer sample                                              |
| GET `/follow-up/{caseHash}`                                                          | Fixed 24-hour follow-up and available evidence                    |
| GET `/forensics/{caseHash}`                                                          | Versioned checks                                                  |
| GET `/evidence/{caseHash}/{transaction}`                                             | Evidence tied to that published case                              |
| GET `/findings/{caseHash}`                                                           | Published findings, corrections and reviews                       |
| GET `/proof/{hash}`                                                                  | Document, commitment, original block/transaction, related history |
| GET `/mandates` and `/mandates/{id}`                                                 | Public list and version history                                   |
| GET `/scout/{id}`                                                                    | Active registered scope and current on-demand results             |
| POST `/scout`                                                                        | Deterministic public preview for a published scope                |
| POST `/draft`                                                                        | Case-registration, research or mandate transaction preparation    |
| POST `/submit`                                                                       | Confirm and index a submitted envelope plus transaction hash      |
| POST `/portfolio-refresh`, `/portfolio-publish`, `/case-publish` and `/watch-wallet` | Same-origin owner operations                                      |

Public previews accept a mandate with `format`, `author` (an address), `chainId`, `token`, `wallet`, `windowHours` (1–168), `minimumRaw` (an unsigned decimal string) and `visibility: "public"`. Draft envelopes are `{ type: "research", document }`, `{ type: "case", caseId, author }`, or `{ type: "mandate", action, reference, version, document }`. Create uses an opaque `bytes32` local reference and version 1. Later versions use the resulting namespaced mandate ID. Research requires `kind`, `author`, `caseId`, `category`, `claim`, `methodology`, `limitations`, `alternatives` and transaction/log evidence. Corrections also require `previous`. Reviews require `target`, `targetAuthor` and `reviewKind`. The schema lives in `packages/core/src/research-proof.ts`.

An external research agent can list cases, obtain portfolio and evidence, and prepare a document. The integration uses deterministic checks and validates structured input. Fetched and submitted content is untrusted display data. No AI provider or signing session is required. Slash-command agents and provider keys are optional future integrations.

## Agent ID and publication

The optional `POST /pilot` accepts `{ publication, developerModeChecked: true }` when `INTELLIGENCE_AGENT_ID_PILOT=true`. It verifies the official balance and configured registry runtime at a confirmed BNB block and returns a zero-value local preview command. Approval, execution and any App confirmation happen on the participant's device. See [pilot setup](AGENT_ID_PILOT.md).

Binance identifies the Agentic Wallet as separate from the existing MPC Wallet. Its documented standard mode does not allow arbitrary transactions. The documented custom-call route requires Developer Mode enabled in the Binance App and explicit review. Flownix has found no official browser/mobile dApp route for a custom transaction using the exact Agent ID address. There has been no device or mainnet signing test. Flownix does not collect pairing codes, session tokens, keys or wallet secrets. An organizer-provided alternative or explicit owner approval of the documented advanced flow is needed for a signing demonstration. [Binance Agentic Wallet](https://web3.binance.com/en/dev-docs/products/agentic-wallet/introduction) · [Verified Agent ID ABI](https://sourcify.dev/server/v2/contract/56/0x60b9262456de011f7d15a54cdd8c48baaa8b022f?fields=abi)

Publication requires a configured registry address, BNB RPC and the SHA-256 of the verified deployed runtime bytes. The server validates chain ID 56, the exact event fields, direct sender and recipient, successful receipt, 20 blocks of depth, the canonical block hash and the registry’s bytecode and Agent ID getter. Events use registry, transaction and log index as their idempotency key. If the same transaction and log index reappear in a different canonical block, ingestion stops on a conflict while preserving the original history. Reconcile that edge case before accepting any affected production submissions. The owner can ingest bounded windows with `node --import tsx apps/web/scripts/index-intelligence.ts FIRST_BLOCK LAST_BLOCK`. Importing an event alone preserves proof that its commitment exists with content unavailable. Repeat the same range to reconcile stored block hashes. Orphaned receipts remain in history and are excluded from current activity and participation. Use explorer links or an independent node to verify indexed proof. Integrity and attribution concern preserved bytes and the transaction sender. Blockchain claims remain subject to research evidence and independent review.

## Cost, rights and deployment

Existing worker deployment and billing remain unchanged. The portfolio bound is 32 RPC calls per configured chain per refresh. At current published Alchemy method weights, a maximal two-chain refresh is approximately 1,508 CU, excluding independent history, chain-event imports and unrelated workload. Twelve maximum daily refreshes imply roughly 543,000 CU per 30-day month. This is a planning bound and is separate from the worker's historical-recovery budget. Use an independent, scoped provider credential. The global API cap is an initial abuse control. Add edge-level and per-tenant budgets, request metrics and entitlements before wider traffic. [Alchemy CU schedule](https://www.alchemy.com/docs/reference/compute-unit-costs) · [Alchemy Token API](https://www.alchemy.com/docs/reference/alchemy-gettokenbalances)

Review a provider’s contract, plan, attribution and pass-through data rights before commercial API use. Alchemy's published agreement restricts reselling access and sublicensing its service. Get explicit clearance before offering raw index data or price feeds commercially. Review Binance’s Alpha redistribution terms before enabling quotes or using registry information in a paid feed. Preserve original attribution and avoid advertising official partnership. [Alchemy Legal Center](https://legal.alchemy.com/) · [Binance terms](https://www.binance.com/en/terms)

Use the repository migration runner with a direct database URL. Test on a disposable Neon branch or local PostgreSQL before production. Configure the deployment only after owner approval. Review the [contract runbook](../contracts/README.md). The hackathon requires a live product, source verification on BscScan and at least 30 distinct genuine Agent ID addresses interacting with submitted contracts during November 18 08:00 UTC through December 9 08:00 UTC. The organizer determines eligibility. The owner dashboard counts observed confirmed interactions from the configured registry in that interval and discloses ingestion scope. [Official hackathon rules](https://www.binance.com/en/square/post/389517582957261)

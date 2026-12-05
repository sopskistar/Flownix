# Flownix Sentinel release tracker

Target: **Agent Application Innovation Award**. Deadline **December 9, 2026 at 08:00 UTC**. The submission period started November 18 at 08:00 UTC. The award weights are 30% Agent ID depth, 25% practicality and feasibility, 25% completion, and 20% innovation. Binance requires a live product, publicly open-source contracts verified on BscScan, and at least 30 genuine qualifying addresses during the window. The organizer makes the eligibility determination. [Official announcement](https://www.binance.com/en-ZA/support/announcement/detail/95f5dbe0ea674a48a739b59e046648bf)

## Requirements traceability

“Verified” below identifies the stated environment. Production state is tracked separately.

| Original master section            | Status                | Implementation, evidence and open work                                                                                                                                                                                                                    |
| ---------------------------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1, 25 Execution                    | Implemented           | Incremental changes on the existing development branch. Reuse the existing web, DB, workers and collector.                                                                                                                                                |
| 2 Mission                          | Implemented           | Independent Alpha intelligence, research and accountable publication. Existing owner tools stay in the product. Trading, custody, payment and token issuance are outside the scope.                                                                       |
| 3 Audit                            | Verified              | Reconciled Git, existing auth and workers, benchmark artifacts, schema, runbooks and the preserved Tron patch. See DEVELOPMENT_STATUS.md.                                                                                                                 |
| 4 Product workflow                 | Implemented           | Wallet Detective links to case evidence, Forensics, Scout and Proof under one public workspace with the versioned API.                                                                                                                                    |
| 5 Official rules                   | Verified              | Official contract, scoring, participation window and safety requirements read. Eligibility is a separate release gate.                                                                                                                                    |
| 6 Onboarding and explicit approval | Partially implemented | Anonymous preview and optional on-device Developer Mode handoff. The app checks official Agent ID balance, exact author and registry. Genuine signing requires the owner pilot.                                                                           |
| 7 Access boundaries                | Partially implemented | Anonymous published reads, signed contribution checks, and protected GitHub owner routes. Ordinary researcher sessions and commercial entitlements are deferred.                                                                                          |
| 8 Scout                            | Partially implemented | Versioned create/update/deactivate records, evidence preview, immediate on-demand activation, and optional cached worker samples. Public published scopes, limited checks and existing duty schedule. Per-user Telegram and private preferences deferred. |
| 9 Forensics                        | Implemented           | Five deterministic checks with explicit inputs, uncertainty, methodology, timestamps, evidence refs and coverage. Wallet activity classification only uses verified swaps where available.                                                                |
| 10 Sentinel                        | Partially implemented | Published fingerprinted cases, findings, challenge/correction history and 24-hour follow-up. Finding-level outcome studies and full case lifecycle are deferred.                                                                                          |
| 11 Proof                           | Implemented           | Canonical SHA-256, immutable documents, indexed receipt comparison, exact attribution, related reviews and orphaned commitment state. External production anchor blocked.                                                                                 |
| 12 Contract                        | Mainnet confirmed     | Solidity registry, ABI and deployment script. Agent ID holder enforcement on writes and no administrator roles. Mainnet deployment and runtime confirmed. BscScan confirmed source verification.                                                                                      |
| 13a Portfolio discovery            | Partially implemented | BNB Chain and Ethereum owner discovery, fixed-block native/ERC-20 reconciliation, bounded fallbacks and explicit incomplete inventory. Anonymous readers can investigate two curated wallets without live provider calls.                                                                                 |
| 13b Holding and valuation          | Partially implemented | Exact identities, holding sources, Alpha status, quote age/liquidity gate, filters, sorts and an evidence ledger. Unknown prices and unreliable valuations remain unavailable.                                                                            |
| 13c Portfolio history              | Partially implemented | Saved snapshot differences and first receipt/latest activity in sampled evidence. Complete 24-hour, 7-day and 30-day net positions and entry-price studies are deferred.                                                                                  |
| 13d Acquisition classification     | Partially implemented | Verified buy/sell where a stored verified swap attributes the wallet. Transfer, mint and burn provenance. Bridge, distribution, and venue attribution stay unknown unless supported.                                                                      |
| 13e–h Candidate research           | Partially implemented | Alpha/evidence filters, monitored scopes, cases and Scout links. Code detection is factual, owner attribution is unestablished, and complete entity/history research is deferred.                                                                         |
| 14 Agent integration               | Implemented           | Structured reads, deterministic analysis, publication preparation and external signer pilot. Optional LLM orchestration is deferred.                                                                                                                      |
| 15 Commercial API                  | Partially implemented | Versioned schemas, publication/ownership separation, global request caps and server-held provider access. Commercial rights and per-client quotas require owner review.                                                                                   |
| 16 Interface                       | Implemented           | Evidence-first public surface, existing brand and owner workspace, portfolio coverage states, mobile access and optional pilot.                                                                                                                           |
| 17 Database                        | Implemented           | Additive 0017–0019 migrations, constraints, deduplication and canonicality annotations. Neon production approval and application are pending.                                                                                                             |
| 18 Infrastructure                  | Implemented           | Bounded discovery and cache use, reuse of an existing worker job, zero extra RPC for scheduled Scout samples. Full historical recovery remains a separate NO-GO.                                                                                          |
| 19 Focused security review         | Partially implemented | Auth and origin checks, typed limits, address/registry/runtime/receipt matching, tested durable caps. Per-IP edge mitigation, production configuration and independent review remain open.                                                                |
| 20 Testing                         | See release checks    | 198/198 application tests in 36 files. Both prior timing failures passed. Six local Solidity tests and the mock Agent ID release workflow passed. Separate local and production outcomes.                                                                 |
| 21 Genuine participation           | Partially implemented | Owner ledger scoped to the configured registry and exact UTC bounds, with confirmed canonical transaction references. No deployed registry or genuine qualifying transactions verified.                                                                   |
| 22–23 Priorities and done          | Partially implemented | Real read-only investigation and local application workflow. Signing, live web/registry verification and participant threshold block the hackathon-ready release.                                                                                         |
| 24 Handover                        | Implemented           | This tracker, the implementation/runbook docs, canonical capture and operator checklist.                                                                                                                                                                  |

## Release gates

GitHub CI passed 198 application tests and all 14 browser tests on `44207fe`. Local Foundry passed all six contract tests. The exact Solidity source was retrieved anonymously from GitHub and matched the local source. [Passing build and browser checks](https://github.com/sopskistar/Flownix/actions/runs/46647936556)

| Gate                                                                   | State                                                                                                                                                                                                                                                                                                                                                 |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Anonymous intelligence and isolated owner workspace                    | Verified on flownix.xyz in unauthenticated Chromium. The Owner Workspace and private routes require login. GitHub OAuth handoff was emitted. Real owner sign-in is pending.                                                                                                                                                                                                                                                                |
| Official signing path                                                  | Documented optional external pilot. The owner-supplied address held one Agent ID at BNB block 136776042, independently matched by two RPC endpoints. The verified handle is sopski.ai. The exact token ID and mint receipt are in the development handover. The owner authorized the zero-value Scout pilot via the Binance CLI. The matching canonical receipt and active public results are verified. [Pilot evidence](docs/evidence/INTELLIGENCE_GENUINE_SCOUT_2026_12_02.json) |
| Production web and worker rollout                                      | Public Vercel rollout is live. Production Neon migrations 0017–0019 and the real PIEVERSE case are applied. The approved Render Scout deployment is live on the existing Starter plan. The first genuine scheduled sample was verified at December 3 04:05:19.876 UTC in both the public API and Neon. [Production rollout evidence](docs/evidence/INTELLIGENCE_PRODUCTION_ROLLOUT_2026_12_02.json)                                                                                                                            |
| Mainnet registry address, deployment transaction, BscScan verification | Deployed at `0x583693778D5dE49A48EaD8197fE4C454d931e0ca` in block 136919333. Canonical receipt and runtime matched on two RPCs. BscScan confirmed source verification. [Receipt](https://bscscan.com/tx/0x99c1cbd12d08dd96d078339648c71d8f75a629bcaa1881a2652229cb6c017769) · [Evidence](docs/evidence/INTELLIGENCE_MAINNET_DEPLOYMENT_2026_12_02.json)                                                                                                                                                                                                                                                                                                        |
| Qualifying participant count                                           | One genuine qualifying interaction is independently verified within the submission window, subject to Binance’s final determination. The contract deployment and local fixtures are excluded.                                                                                                                                                                                                                                       |
| Hackathon eligible                                                     | The site is live and contract source is verified. The first genuine interaction is recorded. At least 29 additional qualifying addresses and Binance confirmation remain outstanding.                                                                                                                                                                                                                                              |

## Owner approvals and rollout order

1. The owner broadcast the approved deployment and the canonical receipt is confirmed within the approved cap. Separately approve the one-person Developer Mode pilot. [Approval parameters](docs/PRODUCTION_RELEASE_APPROVAL.md)
2. Use the completed disposable PostgreSQL rehearsal, or repeat against an existing staging branch. Read-only pooled and direct checks matched production fingerprint `0680f95e6d42` with migrations 0001–0016. Then explicitly authorize the production migration and web promotion. Confirm the exact direct and pooled DB targets, Vercel project and existing GitHub OAuth session settings before promotion. Additive migrations stay in place during code rollback. [Deployment runbook](docs/DEPLOYMENT.md)
3. The mainnet receipt, runtime and BscScan source verification are confirmed. Set `INTELLIGENCE_REGISTRY` and `INTELLIGENCE_REGISTRY_RUNTIME_SHA256` on the web/indexer and the server-only `INTELLIGENCE_BSC_RPC_URL`. Configure `INTELLIGENCE_ETH_RPC_URL` for owner portfolio refresh. Enable public portfolio distribution only after rights review and explicit snapshot publication.
4. Promote the approved Git revision to the existing Vercel environment. Verify anonymous `/`, `/intelligence` and their public APIs. Verify unauthenticated `/owner`, `/journal`, `/participation` and owner APIs still require access. Have the owner exercise genuine GitHub sign-in and confirm the existing records. If smoke checks fail, roll back the deployment to the last healthy revision and disable the pilot. Retain database migrations, research documents and chain records.
5. Enable the pilot on the approved deployment and complete one genuine Scout mandate. Verify the event and activate the service. Have an independent genuine Agent ID researcher challenge a finding. Index confirmed ranges starting at the deployment block, at most 1,000 blocks and 50 events per call, with overlapping validation of previously indexed ranges. Reconcile missing ranges and confirmed transaction references before recruitment. [Pilot instructions](docs/AGENT_ID_PILOT.md)
6. The existing Render worker is live with `SCOUT_FEED_REGISTRY` and the original duty profile. Its next wake at rollout was December 2 at 16:02:10 UTC. The normal post-signing worker cycle produced the first sample at December 3 04:05:19.876 UTC. The result contained zero matching transfers within partial coverage. [Worker rollout evidence](docs/evidence/INTELLIGENCE_SCOUT_WORKER_2026_12_02.json) The feed runs inside the existing outcomes job, reads only already collected canonical transfers, and makes zero extra RPC requests. It updates up to eight mandates per job with up to 20 events each, uses a minimum hourly refresh age, and has a three-second query timeout. Removing the variable or rolling back the worker stops new samples. A previously cached sample retains its timestamp. On-demand results stay available independently.
7. The production edge rule is active and returned HTTP 429 after 30 successful requests in a bounded single-IP test. Application limits remain globally shared. Protect the owner APIs with the existing OAuth account and avoid untrusted forward headers as identity.

## December 3 release checkpoint

- The genuine Scout mandate is active. The live report and first scheduled sample show partial coverage and zero matching transfers. One potentially qualifying address is recorded. [Scout receipt and production sample](docs/evidence/INTELLIGENCE_GENUINE_SCOUT_2026_12_02.json)
- Production returned 503 on the genuine signed receipt submission. Using the verified receipt and existing durable provider budget, the application indexer successfully recorded the exact mandate. The web fix scopes preview, submission and reconciliation RPCs to the same durable policy. Promote this fix before inviting participants to self-submit signed receipts.
- The next application release adds additive Neon migration 0020 and a default-off BSC Alpha balance lookup. Strict client and global limits, cached responses, and deduplication bound the lookups. It also adds recent canonical Scout ideas and an oldest-first refresh of up to 56 active mandates per existing worker run with zero new RPCs. Fifty synthetic mandates completed in seven batches on isolated PostgreSQL. This rollout requires separate production approval.
- Production validated the unsigned PIEVERSE case and finding requests. Genuine case registration, publication and an independent review still require their respective wallet authorizations. A second egress IP is also needed to complete live rate-limit isolation testing. [Functional acceptance](FUNCTIONAL_ACCEPTANCE.md) · [Functional checks](docs/evidence/INTELLIGENCE_FUNCTIONAL_CHECKS_2026_12_03.json)

## December 3 approved production rollout

- Neon migration 0020 applied at 07:13:17 UTC. Render `dep-dc8hgcec6qcc73f23a30` deployed approved commit `0f32655afbf91b1af604c674dad0fd5142c74b7c`. The existing duty schedule and disabled Telegram state were preserved. The later freshness release used the same workers and databases.
- The approved Vercel revision uses the existing authenticated BSC archive. Anonymous production submission accepted the genuine PIEVERSE case receipt with HTTP 200 at 14:20:51 UTC. Replay of the genuine Scout receipt also returned HTTP 200 and the same active mandate. Independent IP isolation passed. Public arbitrary lookup remains disabled pending provider permission and hosted wallet lookup verification. [Production evidence](docs/evidence/INTELLIGENCE_PRODUCTION_RECEIPTS_2026_12_03.json)
- The genuine PIEVERSE case registration is canonical at block 137148565, log 298. The verified case commitment and sender match the prepared draft. The signed transaction comes from the same previously counted owner address. The finding draft passed independent simulation. An independent review and genuine published Proof record remain outstanding. [Case evidence](docs/evidence/INTELLIGENCE_GENUINE_PIEVERSE_CASE_2026_12_03.json)
- The separate Scout candidate prioritizes canonical active BSC mandates within existing scan turns and exposes covered-through time, stale scope, failure and incomplete coverage. The collector discovered fresh real PIEVERSE and EVAA evidence against disposable PostgreSQL. Four PIEVERSE receipts and the end block were independently checked. [Scout diagnosis and discovery](docs/evidence/INTELLIGENCE_SCOUT_FRESHNESS_2026_12_03.json)

## December 3 Scout freshness rollout

- Approved revision `130afa172fb2f5c31d18e6ac49724035d435295a` is live on Vercel and Render. Anonymous production mobile Chromium passed the signing-command and public receipt-form smoke. The existing 12-hour duty interval, 25-minute active budget and spending controls were retained. Wallet lookup remains disabled pending RPC permission and hosted balance verification.
- At the normal 16:02 UTC wake, PIEVERSE was the first BSC scan. Six production transfers in a complete ten-block window matched an independent read. A public Scout preview returned four transfers for one recipient. The signed owner mandate refreshed at 16:05:30.438 UTC and remained at zero matches for its specific wallet under partial coverage. [Production audit](docs/evidence/INTELLIGENCE_PRODUCTION_SCOUT_2026_12_03.json)
- The production cycle completed ten BSC scans, including nine other contracts. The trailing 24-hour bounded coverage increased from 19 to 20 of 287 current contracts. Zero had full 24-hour coverage and EVAA remained outside this cycle's production coverage. At 19:53 UTC, 277 current BSC scopes were due. Wider freshness remains open. [Production audit](docs/evidence/INTELLIGENCE_PRODUCTION_SCOUT_2026_12_03.json)
- The genuine PIEVERSE finding was confirmed by two BNB Chain RPCs and indexed anonymously. Sentinel and Proof show the original evidence-backed claim. Independent hash recomputation matched, and a production tamper attempt returned HTTP 422 with the original preserved. The existing author still counts as one provisional unique participant. The independent review awaits a separate Agent ID holder. [Production finding and tamper evidence](docs/evidence/INTELLIGENCE_GENUINE_PIEVERSE_FINDING_2026_12_03.json) · [Reviewer instructions](docs/AGENT_ID_PILOT.md#review-the-published-pieverse-finding)

## Submission materials and demo

- **Project name** Flownix Sentinel — Proof of Intelligence.
- **Canonical product URL** `https://flownix.xyz`. Confirm the deployed page before submitting.
- **Code** `https://github.com/sopskistar/Flownix`, development branch `codex/flownix-proof-of-intelligence`. Use BscScan verified source for the actual deployed address when available.
- **Product and Agent ID use** Discover significant Binance Alpha wallet activity and test misleading interpretations. A genuine Agent ID holder can authorize their own Scout research scope and bind a finding to its evidence and publication time. An independent holder can challenge it. Corrections append history.
- **Contract permissions** The registry has no administrator. Active writes require the caller's official Agent ID balance. Owners control their mandates and finding corrections. No assets enter the registry.
- **Evidence and limits** Demonstrate the 50,000 PIEVERSE outgoing receipt, the fixed-block balance of 10,684,856 PIEVERSE, and BNB Chain/Ethereum holdings beyond the reported social sample. Explain coverage, provenance and unknown valuation. [PIEVERSE capture](docs/evidence/INTELLIGENCE_PIEVERSE_BNB_2026_12_01.json) · [Fresh fixed-block public RPC evidence](docs/evidence/INTELLIGENCE_WALLET_RPC_2026_12_01.json)
- **Demo sequence** Start at Wallet Detective, filter and sort observed Alpha holdings, open PIEVERSE, run Forensics and inspect the receipt. Activate Scout for a genuinely useful scope. Show a genuine authorized finding, an independent challenge and Proof. End with the frozen 24-hour follow-up. Record the signed segments after their production checks. Use the installed video skills only after that.
- **Fields awaiting production proof** Genuine unique addresses, confirmed qualifying interactions and final demo recording. [BscScan verified source](https://bscscan.com/address/0x583693778d5de49a48ead8197fe4c454d931e0ca#code). The confirmed deployment address and transaction are recorded above. Submit these from the same registry and time window. The official announcement identifies the project name, website, addresses and Agent ID usage description. The linked form's fields beyond those were unavailable through the public fetch. Review them in Binance before submitting. [Official form](https://app.binance.com/uni-qr/user-survey/fb26d2bd25e04329b1ba77c7b3811d23)

## Public research candidate rollout

- Separate Vercel approval covers the public Radar and evidence-led landing, fixed-block wallet comparisons, browser-local Scout bookmarks, sample changes, contribution handoff and `/start`. The new guide prepares exact unsigned wallet operations and recovers confirmed receipts using the existing verifier. It requires no new migration, contract or public provider credential.
- Separate Render approval is required for the candidate worker changes. The proposed first monitored setting is `WORKER_DUTY_SOLANA_FOREGROUND_SECONDS=300` with all existing duty and provider settings retained. Record BSC completions, other-chain turns, RPC deltas and collection lag before assessing improvement. The production revision stays at `130afa1` until the approved rollout.
- Review invitation points directly to [the live verified PIEVERSE finding](https://flownix.xyz/intelligence/proof?hash=0x2a6c7e60c403337f5c8b60c37af54989263b993ce13ea83bc1f80c0f7227239a). The CLI is the demonstrated signing path. The independent review and observed repeat use still need actual participants. [Recruitment and review instructions](docs/AGENT_ID_PILOT.md)
- The no-terminal pilot is prepared and simulated. The release gate is a successful exact preview in Binance AI Pro, separate participant authorization, canonical receipt and visible Scout service. AI Pro requires account eligibility. Participation is one provisional unique address across three verified interactions, with 29 more required before organizer review. [Owner pilot](docs/AI_PRO_SCOUT_PILOT.md) · [Official AI Pro setup](https://web3.binance.com/en/dev-docs/products/agentic-wallet/ai-pro)
- The candidate passed 200 application tests, TypeScript, lint, production build and three Chromium tests. A separate browser run with genuine public evidence checked exact prompt generation and reload recovery, the published Proof record and the signed mandate's stored sample. [Local and production acceptance](FUNCTIONAL_ACCEPTANCE.md)
- The reviewed deployable candidate is `fb28333b5a7b643c19f8c8f5c17309a136e9ff1c`. The public GitHub branch verified the revision and both GitHub Actions and Vercel Preview succeeded for it. The December 4 production recheck showed the same signed Scout sample and no independent review. [Candidate source](https://github.com/sopskistar/Flownix/commit/fb28333b5a7b643c19f8c8f5c17309a136e9ff1c) · [Vercel Preview](https://vercel.com/sopskistars-projects/flownix/EyjpCEQ7vboKpeWZAq9GpZMtyqyK) · [GitHub Actions](https://github.com/sopskistar/Flownix/actions/runs/47241668156)

## Flagship public release gate

- The web candidate adds the Intelligence Flow and captured-evidence Radar filter. It builds on the existing `/start`, wallet comparison, signed Scout, Sentinel and Proof surfaces. The release approval covers the web revision only.
- Recheck the anonymous stage-to-evidence links, live Proof record, raw Radar receipt and Scout prefill after promotion. Use the already documented owner AI Pro pilot and genuine reviewer guide for their separate acceptance gates. The production participation baseline remains one provisional genuine address.

## December 4 production and participant status

- Vercel promoted the exact approved fb28333 revision. Share the live `/start` guide. Production Chromium checked desktop and mobile navigation and the original Proof record. The desktop receipt form replayed the existing genuine Scout transaction and opened the established mandate. [Start guide](https://flownix.xyz/start) · [Rollout evidence](docs/evidence/INTELLIGENCE_APPROVED_WEB_ROLLOUT_2026_12_04.json)
- The owner preview succeeded with no broadcast. Two independent RPCs verified the ABI arguments, Agent ID, runtime and simulation. A fresh preview and separate on-device authorization are needed. The recommended review threshold is 0.00001 BNB and the Binance flow has no documented hard monetary cap. [Pilot and official fee limitations](docs/AI_PRO_SCOUT_PILOT.md)
- Render remains on `130afa1` with the prior effective allowance of zero. All three local trial timers were disarmed before activation. The user manager had `Linger=no`, and WSL shutdown stops both activation and restoration jobs. The trial requires an independent durable restoration path. The existing duty cycle proceeds on its approved settings.
- The signed owner mandate, case and finding still represent one provisional unique address. A preview has no participation effect. Independent contributions and repeat use await actual participants. [Public review entry](https://flownix.xyz/start#review)

## December 4 flagship web promotion

- The exact owner-approved web revision `891c2b3071f55ef69774e38268847a5906e9a637` is live on `flownix.xyz` through Vercel deployment `dpl_8qpDh8LbWzeGYcotRyuCtFPqdibW`. Production checks confirmed the flagship interaction, Radar receipt and Scout link, curated portfolio comparison, unsigned Scout review and separate prompts, draft reload recovery, genuine matched Proof, fixed-window follow-up, and Owner Workspace redirect. The CLI receipt replay reopened the existing mandate. [Production evidence and captures](docs/evidence/INTELLIGENCE_FLAGSHIP_WEB_PRODUCTION_2026_12_04.json)
- This was a web-only rollout. AI Pro wallet execution, qualifying independent participation and an independent Sentinel review still need genuine transaction evidence. Share the public guide for preparation and use the verified CLI path where needed. [Start guide](https://flownix.xyz/start) · [Owner AI Pro pilot](docs/AI_PRO_SCOUT_PILOT.md)

## December 4 AI Pro fee-review gate

- The owner’s matching custom preview again returned no fee or gas limit. Two independent BNB Chain RPCs separately estimated the exact unchanged pilot. The expiry-aware Flownix review is a web candidate. Binance’s displayed fee remains required for the existing authorization flow. The alternate owner-only review policy awaits approval. [Evidence](docs/evidence/INTELLIGENCE_AI_PRO_INDEPENDENT_FEE_2026_12_04.json) · [Owner-only policy proposal](docs/AI_PRO_SCOUT_PILOT.md#independent-fee-review-candidate)
- Phone-only execution awaits an actual receipt. The participant count remains one provisional unique address. An independent participant can inspect the public finding and use the verified CLI route under the applicable fee-review policy. [Beginner guide](https://flownix.xyz/start) · [Independent review](https://flownix.xyz/start#review)

## December 4 collection candidate

- The read-only production coverage audit remains at 19 complete bounded windows out of 287 configured scopes, zero full 24-hour windows and zero indexed verified swaps in seven days. The isolated three-contract transfer benchmark reduced log requests and independently reconciled a current, unattributed Pancake V3 swap. [Collection evidence](docs/evidence/INTELLIGENCE_BSC_BOUNDED_COLLECTION_2026_12_04.json)
- The Render worker candidate carries the 300-second Solana allowance only in the child of one exact approved duty reservation. It expires through shutdowns or restarts. The production worker trial still awaits separate approval. [Trial procedure](docs/ARCHITECTURE.md#one-cycle-hosted-render-trial-candidate)
- PublicNode's terms allow app display of chain data. The isolated 288-contract wallet test matched three balances independently and against the earlier curated snapshot. Public lookup remains disabled pending a hosted protections test. Standalone data resale requires separate permission. [Wallet evidence](docs/evidence/INTELLIGENCE_PUBLICNODE_ALPHA_WALLET_2026_12_04.json)

## December 4 corrected web and worker checkpoints

- Exact fee revision `9138ca0` was held because browser-dependent receipt controls were enabled before hydration. The corrected exact commit `7ca8489c00bef58cbd62a8b59ce2b6cc77d1a191` passed full hosted CI and needs separate promotion approval. The independent fee estimate and the separate owner-only signing decision remain distinct. [Corrected CI](https://github.com/sopskistar/Flownix/actions/runs/47439670019)
- Exact authorized worker revision `5fc44500a0a9da3d10038b5c26c676296d625cab` is live, deployment `dep-dc9jmu8u01pc73ab9ojg`. It remains at the normal default until the one reserved wake at December 5 04:02:13.277 UTC. Trial metrics follow the actual run. The separate one-pool swap candidate was verified locally and is not part of that trial.
- The independent review and qualifying participation count are unchanged. The fee candidate, wallet lookup and focused redesign retain separate acceptance gates. [Full completion audit](docs/FUNCTIONAL_COMPLETION_AUDIT.md)

## December 5 authorized Render trial evidence

- Render finished the exact approved one-cycle trial with exit code zero. BSC ran 73 complete bounded windows in 23 minutes 47 seconds. The comparison cycle had 10. Estimated BSC RPC requests rose from 83 to 562, while Solana's sampled foreground use fell from 941 to 304.3 seconds and the trial finished three Solana scans. The next wake is ineligible for the expired trial. No permanent allowance has been enabled. [Production trial evidence](docs/evidence/INTELLIGENCE_RENDER_AUTHORIZED_TRIAL_2026_12_05.json)
- The verified EVAA and PIEVERSE trial windows and EVAA public Scout results are ready for discovery and Forensics demonstrations. The EVAA results do not establish a purchase, wallet ownership or manipulation. The production swap ledger remains unchanged and the owner’s AI Pro pilot and independent review are still pending.

### December 5 corrected onboarding release

- Corrected web revision `7ca8489c00bef58cbd62a8b59ce2b6cc77d1a191` is live at
  [Flownix](https://flownix.xyz/start) on Vercel deployment
  `dpl_DD7mU3TnDS6JiXQyCaCLvyNULdg8`. The live fee estimate agreed across two
  server-side RPCs.
- Pokter's canonical receipt was reconciled using two independent RPC endpoints.
  It belongs to the Pokter registry and does not qualify as a Flownix interaction.
- Flownix's mobile handoff candidate is off pending owner-only release approval.
  The pilot awaits a genuine Flownix receipt, with ordinary participant
  enablement subject to separate approval. The provisional count remains 1 of 30.

- The O/USDT sample has an updated candidate with a durable one-attempt
  reservation and deadline. The previous approved revision could reapply the
  setting in each duty process. Request approval for the corrected exact worker
  revision before enabling the pool. Production swap evidence remains pending.

- The separate Alpha Radar candidate extends the public Universe Ledger using
  stored source observations. It needs independent web promotion approval.
  Market quote publication remains gated. Latest measured trial coverage is 82
  of 288 with bounded windows and zero with a verified full day.

- The new owner-only mobile/one-shot swap candidate `e8284c5` passed the
  [exact GitHub workflow](https://github.com/sopskistar/Flownix/actions/runs/47491549416).
  Await separate Vercel and Render promotion approvals.
- Production audit at 07:07 UTC found one observed participant across three
  canonical interactions. EVAA and PIEVERSE both have verified fresh bounded
  windows from the completed trial. Render's next regular cycle remains
  scheduled for 16:02:14 UTC.
  [Production scope and participation evidence](docs/evidence/INTELLIGENCE_PRODUCTION_SCOPE_2026_12_05.json)

- Exact Vercel `36a141f` is live and retains the tested owner-only request and
  fee review. It awaits an actual owner mobile receipt. The prepared phone
  instructions and invitations remain gated on public-policy approval.
  [Participation kit](docs/MOBILE_PARTICIPATION.md)
- Render `e8284c5` is live for the authorized O/USDT sample. The reservation
  remained unconsumed at 11:25 UTC. Use the 16:02:14 UTC normal wake and
  16:30 UTC expiry when checking the outcome.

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

### Replacement swap attempt candidate

The authorized O/USDT opportunity expired with zero O token jobs scheduled.
A new default-off worker candidate prioritizes the sample on an ordinary BSC
turn, binds it to one exact persisted wake and retains the existing atomic
single claim and one-receipt cap. Production remains on the previous worker.
Any replacement requires approval for the exact new SHA, the then-current
persisted wake and a separate expiry.
[Replacement scope](docs/ARCHITECTURE.md#replacement-bounded-swap-sample-candidate)

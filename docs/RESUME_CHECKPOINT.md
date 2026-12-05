# Flownix continuation checkpoint

December 5, 2026, 18:12 UTC. Use the current branch HEAD for evidence
updates. Production code and its passing checks are pinned below.

- Vercel production is `22bdfb56bcf1a937a242a304c3c31d170e63f60d`, deployment
  `dpl_DJaMWZpghg6USSyUEJmzEtb94H7F`. GitHub Actions run `47546309107`
  passed the full verification job. Known-good rollback is `36a141f`,
  deployment `dpl_GNVr6JHeABmCiUn3KjAPfaobhZF5`.
- Production Chromium verified the responsive Radar at 1440, 1280, 768
  and 390 pixels. Owner mobile still works and another wallet gets 404.
  Proof and the anonymous Owner Workspace boundary pass. Public quotes and
  arbitrary wallet discovery are gated. See
  `docs/evidence/INTELLIGENCE_TERMINAL_WEB_RELEASE_2026_12_05.json`.
- Render `e8284c5f0f2bb134663a12fd1f73041675d2652c`, deployment
  `dep-dc9t54t9el5s73fhfsv0`, finished its default cycle at 16:26 UTC.
  No O token job ran during the ten BSC turns, so the O/USDT reservation
  expired unclaimed. Do not extend it. The next persisted wake was
  04:02:14.826 UTC on December 6 at the time of the audit.
- The 17:16 UTC read-only audit found 288 current configured Alpha
  contracts, 82 bounded completions, 119 transfers across 14 contracts,
  and zero verified swaps in seven days. Production scope and cycle
  evidence are under `docs/evidence/`.
- Wallet QA is on a restricted isolated database. Global quota rejection
  and debit rollback, two-RPC pinning, desktop/mobile comparison, one
  unavailable balance and stale-cache behavior passed. Second-network
  client isolation is pending. Use the protected immutable preview
  `https://flownix-ak3ye1c5x-sopskistars-projects.vercel.app`. Do not expose
  Preview credentials or activate production until that test passes.
- The exact owner pilot remains unsigned as far as the canonical index
  shows. If a new public hash arrives, independently verify its receipt
  against the existing mandate. One unique participant is verified.
  Public mobile mode still needs the outcome and separate policy approval.
- Responsive screenshots and recordings are in
  `/tmp/flownix-dec5/resume/`. The public quote gate awaits applicable
  redistribution permission and production freshness checks.

The newest worker change is a default-off replacement candidate. It binds a
sample to one exact persisted wake and reschedules its token within the
ordinary BSC turns. Check its exact CI before asking to approve any new wake.
No worker rollout or setting change has been made. See [worker
constraints](ARCHITECTURE.md#replacement-bounded-swap-sample-candidate).

Next read-only status command:
`gh run list --branch codex/flownix-proof-of-intelligence --limit 3`.

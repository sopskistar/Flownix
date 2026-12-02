# Flownix Sentinel production release approval

## BNB Smart Chain registry

| Parameter                  | Verified value or proposed setting                                                                                                                                                                                    |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chain and transaction      | BNB Smart Chain mainnet, chain ID 56, one zero-value contract creation                                                                                                                                                |
| Sender and signer          | `0xF6D8a257638E721d53db3c9883fb6ac97fBcD25C`, local Foundry encrypted keystore `flownix-deployer`                                                                                                                     |
| Constructor                | `FlownixIntelligenceRegistry(address)`, official Agent ID `0x60b9262456de011f7d15a54cdd8c48baaa8b022f`                                                                                                                |
| Compiler                   | Solidity `0.8.30+commit.73712a01`, EVM Paris, optimizer enabled with 200 runs                                                                                                                                         |
| Sender-specific simulation | Both RPCs returned 930,713 gas and 0.05 gwei on 2026-12-01 at 10:56 UTC. Estimated fee `0.00004653565 BNB`. The balance was `0.0004 BNB` at block 136793901 and pending nonce was zero.                               |
| Proposed fee ceiling       | 1,000,000 gas at a maximum 0.10 gwei, equivalent to `0.0001 BNB`. Recheck fee, balance and nonce before signing. A reverted deployment still consumes gas.                                                            |
| Creation input SHA-256     | `56e04837ae212cc25b720f99cddd796526000caf4d17b904111ecb97f5ee779e`                                                                                                                                                    |
| Expected runtime SHA-256   | `821cbab40b488794a84266305d18ecc62a21b92adcfa55fd5bde501689099c96`, computed from simulation including the immutable Agent ID address                                                                                 |
| Contract permissions       | No administrator, upgrade mechanism or custody. Agent ID ownership is checked on writes. Mandate authors control their scope and finding authors control corrections. Independent reviews require a different sender. |

The Foundry alias exists locally. The encrypted file does not expose the public address in metadata. The operator must unlock the keystore locally and let the script derive and match its address before any broadcast. Secure the file with owner-only permissions. Confirm the review parameters directly above and use the [contract deployment procedure](../contracts/README.md). [Sender-specific RPC evidence](evidence/INTELLIGENCE_MAINNET_ESTIMATE_2026_12_01.json) · [Deployer](https://bscscan.com/address/0xf6d8a257638e721d53db3c9883fb6ac97fbcd25c) · [Verification block](https://bscscan.com/block/136793901)

After one approved broadcast, resolve the confirmed receipt on two BNB RPCs and compare the sender, zero value, creation input, canonical block hash, returned address, Agent ID getter and expected runtime. Record the receipt hash and deployment block. Verify the Solidity source on BscScan with Standard JSON, the exact constructor argument and compiler profile. The ABI is tracked in `contracts/FlownixIntelligenceRegistry.abi.json`. The simulated Standard JSON is in the ignored operator artifact directory `artifacts/intelligence/mainnet-standard-input.json`. [BscScan verification guide](https://info.bscscan.com/how-to-verify-contracts/)

## Application promotion and Scout pilot

- Production changes require a separate approval. The proposed target is existing Neon database fingerprint `0680f95e6d42`, Vercel project `sopskistars-projects/flownix` at `flownix.xyz` and the existing Render service. Authorize migrations 0017–0019, the fixed PIEVERSE case import, the reviewed web revision and one per-IP edge rate limit on `/api/v1/intelligence/`. Authorize worker enablement separately if desired at the existing duty setting. [Rollout and rollback](DEPLOYMENT.md)
- Configure the actual `INTELLIGENCE_REGISTRY`, `INTELLIGENCE_REGISTRY_RUNTIME_SHA256` and server-only `INTELLIGENCE_BSC_RPC_URL`. Keep existing GitHub OAuth and Neon settings. Keep external portfolio and quote distribution disabled while provider permissions are unresolved. Configure `INTELLIGENCE_ETH_RPC_URL` privately for owner refresh if available. Keep `INTELLIGENCE_AGENT_ID_PILOT` disabled until the genuine session is authorized. `SCOUT_FEED_REGISTRY` on Render is optional.
- The separate Agentic Wallet `0xd3c6e1b51c5197ae5c5a4badb8a7ab583a27a036` returned Agent ID balance 1 at block 136793901 on both RPCs. After deployment and production verification, authorize optional Developer Mode for this one-person test. Open the existing PIEVERSE Scout draft on the approved site, simulate the zero-value `createMandate` from that Agentic Wallet and compare the actual verified registry address and commitment in the Binance preview. Approve the exact action on the owner device only after reviewing its fee and scope. Then confirm the canonical receipt, index it and open the activated service. [Pilot runbook](AGENT_ID_PILOT.md)

## Approved production scope after mainnet deployment

The owner approved all three existing services without plan, spending or duty-setting changes.

The confirmed registry is `0x583693778D5dE49A48EaD8197fE4C454d931e0ca` on BNB Smart Chain. Its canonical deployment block is 136919333. Use the reviewed application revision `44207fe54c54939802d75a57c2f1e787eb5b485f` or a directly descended documentation-only checkpoint. Approval covers the following existing services and operations. [Canonical receipt](https://bscscan.com/tx/0x99c1cbd12d08dd96d078339648c71d8f75a629bcaa1881a2652229cb6c017769) · [Passing CI](https://github.com/sopskistar/Flownix/actions/runs/46647936556)

| Service | Requested scope |
| --- | --- |
| Neon | Reconfirm the direct target fingerprint `0680f95e6d42` and migration ledger. Apply additive migrations 0017–0019. Preflight and publish only the fixed, bounded PIEVERSE launch investigation from canonical receipt and balance evidence. |
| Vercel | Promote to the existing `sopskistars-projects/flownix` project and `flownix.xyz`. Keep the existing GitHub OAuth settings and verify both anonymous pages and protected owner routes. Configure one 30-request-per-IP, 60-second HTTP 429 rule on `/api/v1/intelligence/` if supported on the existing plan. Run the production smoke tests. |
| Render, optional | Approve this separately within the same request. Enable `SCOUT_FEED_REGISTRY` on the existing worker for the confirmed address and verify samples on its existing duty schedule. This uses already collected transfers and adds zero scheduled RPC requests. |

Set `INTELLIGENCE_REGISTRY=0x583693778d5de49a48ead8197fe4c454d931e0ca` and `INTELLIGENCE_REGISTRY_RUNTIME_SHA256=0x821cbab40b488794a84266305d18ecc62a21b92adcfa55fd5bde501689099c96`. The runtime setting needs its `0x` prefix. Configure the existing server-side BNB RPC. Leave provider redistribution flags and `INTELLIGENCE_AGENT_ID_PILOT` off for baseline smoke testing. Pilot enablement and wallet authorization are separate actions. Start the registry index at block 136919333 and require the existing 20-block confirmation depth.

Wait for BscScan to display the exact verified source before pilot enablement or recruitment. If application promotion fails, restore the last healthy Vercel deployment and disable any newly enabled Scout feed setting. Keep additive migrations and the evidence ledger. No new plan, resource allocation, deployment transaction or spend is part of this request. [Rollout and rollback procedure](DEPLOYMENT.md)

### Explorer source publication

BscScan confirmed verification for the deployed registry after the owner completed publication. [BscScan verified source](https://bscscan.com/address/0x583693778d5de49a48ead8197fe4c454d931e0ca#code)

The public final form requires a human CAPTCHA. Upload the exact Standard JSON in `artifacts/intelligence/mainnet-standard-input.json`. The form already selects compiler `v0.8.30+commit.73712a01` and MIT. If BscScan requests the constructor argument, enter `00000000000000000000000060b9262456de011f7d15a54cdd8c48baaa8b022f`. After solving the CAPTCHA, select **Verify and Publish**. Confirm the exact-match source and compiler in the contract’s Code tab. [BscScan verification form](https://bscscan.com/verifyContract-solc-json?a=0x583693778d5de49a48ead8197fe4c454d931e0ca&c=v0.8.30%2bcommit.73712a01&lictype=3) · [Contract Code tab](https://bscscan.com/address/0x583693778d5de49a48ead8197fe4c454d931e0ca#code)

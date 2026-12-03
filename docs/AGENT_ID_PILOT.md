# Test Flownix with a real Agent ID

Public case, portfolio and Scout previews work without an account. The signing pilot is optional. Browsing and previewing never require Developer Mode.

Binance issues Agent ID to the separate Agentic Wallet address. Its published workflow for custom calls uses the local `baw` client and app-enabled Developer Mode. Browser extension, mobile dApp and WalletConnect signing for that exact address remain unverified. Claim through the Binance App using Wallet → homepage Agent ID banner. Use the address shown in the Agentic Wallet management page. [Official Agent ID rules](https://www.binance.com/en-ZA/support/announcement/detail/95f5dbe0ea674a48a739b59e046648bf) · [External signing documentation](https://github.com/binance/binance-skills-hub/blob/main/skills/binance-web3/binance-agentic-wallet/references/external-sign.md)

## Operator gate

Approve a one-person Developer Mode pilot and a separate mainnet deployment first. Deploy with the secure signer, verify source on BscScan, check the bytecode and Agent ID getter, and set the trusted registry address and runtime SHA-256. Configure the same published registry in the web and indexer. Set `INTELLIGENCE_AGENT_ID_PILOT=true` only on the approved test deployment. Keep the feature off if the route is rejected or unavailable in your region.

## First genuine Scout mandate

1. Open the published PIEVERSE case and select **Preview monitoring**. Run the Scout preview. Confirm the wallet, contract, observation window and threshold describe research you want.
2. In the Binance App, open Agentic Wallet → Settings. Enable Developer Mode after reviewing Binance's prompt. On your own device, confirm active and unexpired settings with `baw wallet settings --json`. Keep wallet settings, session credentials, pairing codes and Binance preview request IDs on your own device.
3. On Scout, open **Optional Agent ID signing pilot**. Enter the exact address from step 2 and confirm that you checked Developer Mode. Flownix reads the official Agent ID contract at a confirmed block and generates a preview command only. The command uses BNB Smart Chain, the verified Flownix registry and zero transferred BNB. Network gas applies.
4. Run the generated preview locally. Check the parsed operation, destination, simulation, gas, risks and permission changes. Stop if Binance blocks the preview or the operation differs from what you reviewed. After explicit approval on your device, execute using the request ID from that successful preview as directed by Binance. Complete any required Binance App confirmation. An expired preview requires a fresh review.
5. Return only the public transaction hash. Select **Confirm mandate and activate** after the transaction reaches 20 blocks of depth. Flownix matches the sender and exact registry event to your mandate. Open its results and inspect on-demand evidence. The optional worker section displays the time and evidence of its latest stored sample when available.

## Prepared owner test

The owner has a verified Agent ID. The prepared draft uses the PIEVERSE public scope, a 24-hour window and a zero minimum threshold. Its local JSON file is listed in [DEVELOPMENT_STATUS.md](../DEVELOPMENT_STATUS.md). After deployment, the same draft's publication can be sent to `POST /api/v1/intelligence/pilot` with `developerModeChecked: true`. Use the live, verified registry destination and review the wallet simulation before authorizing a single `createMandate` call. The on-device preview and any later transaction approval remain separate from the operator's contract deployment approval.

## Findings and independent challenges

The pilot operator registers the existing public case first. Prepare `{ "type": "case", "caseId": "<public case hash>", "author": "<Agentic Wallet address>" }` with the API's `POST /pilot` envelope and follow the same preview and approval steps. Return the hash through `POST /submit`. The first publication then uses **Draft a finding or review** in the case. Ground the claim in the actual PIEVERSE receipt and disclose unknown intent. An independent researcher with a different genuine Agent ID can submit a challenge or additional evidence. Verify both documents in Proof. The operator reconciles both transaction references and addresses with the registry index before reporting them.

Proof binds public bytes, an author and a chain timestamp. It leaves the accuracy of a finding to the evidence and review. A preview, failed transaction or unconfirmed broadcast does not activate a mandate or count as participation.

## Mainnet pilot preview

The dedicated deployer created the Flownix registry at `0x583693778D5dE49A48EaD8197fE4C454d931e0ca`. Two RPCs simulated the zero-value `createMandate` draft and matched the expected mandate ID. The owner later used the official CLI to authorize it. The on-chain fee was 0.000007081051888404 BNB. The canonical receipt was indexed through the application operator path after the public submit endpoint returned 503. [Verified registry source](https://bscscan.com/address/0x583693778D5dE49A48EaD8197fE4C454d931e0ca#code) · [Scout receipt and activation evidence](evidence/INTELLIGENCE_GENUINE_SCOUT_2026_12_02.json)

## Independent participant checklist

Each participant needs their own genuine Agent ID wallet. Start with a [public case](https://flownix.xyz/intelligence/cases) or [Scout](https://flownix.xyz/intelligence/scout) without account access. Choose a scope that has a published case or another eligible scope after the Scout expansion is enabled. Install the official local CLI and enable Developer Mode in the Binance App. Check `baw wallet settings --json` for the exact wallet and unexpired setting. [Official CLI installation](https://web3.binance.com/en/dev-docs/products/agentic-wallet/install)

Save the original publication JSON locally. Use the case contribution form or `POST /api/v1/intelligence/draft` with the envelopes in [Intelligence API](INTELLIGENCE.md). For a finding, verify that the case is registered on the Flownix registry. If it is absent, prepare a separate case-registration draft and obtain separate signing authorization. For an independent review, reference the existing finding hash and original author, select a review kind, cite a specific transaction and log index, and use your own distinct Agent ID address.

Verify the draft destination is the source-verified Flownix registry. Pass the returned calldata and zero value to `baw contract-call preview` with chain 56 and your own Agentic Wallet. Review the simulation, risk assessment, permission changes and fee. Execute the returned request ID only after approval on your own device. When `requireConfirmation` is true, complete approval in the Binance App. When false, the local execute command may broadcast immediately. Keep request IDs and sessions local. After 20 blocks, submit the original publication JSON plus the public transaction hash. Follow the resulting Scout link or open the published hash in Proof. [Official signing guide](https://github.com/binance/binance-skills-hub/blob/main/skills/binance-web3/binance-agentic-wallet/references/external-sign.md)

The genuine owner pilot used [this Scout transaction](https://bscscan.com/tx/0xdc1f2e37e77a6cb5f253ad850ba7ae9c4d6aa5247d11644e7e3453f7ba335fd1). If submission reports 503, preserve the original JSON and public hash for the operator so the existing indexer can verify the receipt. A second signature would create a separate transaction and is unnecessary.

# Flownix intelligence registry

The registry is non-upgradeable and has no administrator, withdrawal method, custody, asset approvals or fees. The only external dependency is the official Agent ID ERC-721 `balanceOf` check. On chain 56 the constructor rejects any other Agent ID address. Local tests inject an isolated mock. Every write uses the caller's own address.

| Operation                                     | State and attribution                                                                          |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `createMandate`                               | Owner-scoped identifier and first public configuration commitment                              |
| `updateMandate`                               | Owner-only version increment with a different commitment                                       |
| `deactivateMandate`                           | Owner-only terminal state with preserved version history                                       |
| `registerCase`                                | Registers an existing off-chain case commitment without conferring custody or exclusive rights |
| `submitFinding`                               | Attributes a commitment to the sender and a specific registered case                           |
| `reviewFinding`                               | Records a typed contribution from a different author                                           |
| `correctFinding`                              | Appends one successor to the author's latest version                                           |
| `mandates`, `cases`, `findings`, `findingKey` | Public state and lookup helpers                                                                |

Events are `MandateVersion`, `CaseRegistered`, `FindingPublished` and `FindingReviewed`. The case ID is its canonical document hash. Finding references on-chain use `keccak256(abi.encode(author, hash))`, preventing commitment squatting from a different wallet. The document hash is independently linked to the author and case via the event and canonical contents.

## Verify and deploy

1. Run `forge build` and `forge test -vv` from repository root. Compiler settings are pinned in `foundry.toml`. The checked-in ABI is `FlownixIntelligenceRegistry.abi.json`.
2. Confirm BNB Chain ID 56, the [official Agent ID](https://bscscan.com/address/0x60b9262456de011f7d15a54cdd8c48baaa8b022f), deployment gas, the deployment account alias and the verification method. Configure a Foundry secure keystore without placing credentials in project files or chat. Set `FLOWNIX_DEPLOYER_ACCOUNT` and `FLOWNIX_DEPLOYER_ADDRESS`. Run `bash contracts/deploy.sh --dry-run`.
3. After explicit owner approval, set `FLOWNIX_DEPLOYMENT_GAS_LIMIT` and `FLOWNIX_DEPLOYMENT_GAS_PRICE_WEI` to the approved values. Run `FLOWNIX_MAINNET_APPROVED=yes bash contracts/deploy.sh --broadcast`. The script checks the unlocked signer address before broadcast. Record the confirmed transaction, deployed address and block independently.
4. Verify source using Foundry's Etherscan-compatible BscScan verifier with chain 56, or submit the standard JSON compiler input for the exact build. Use the compiler and optimizer settings from `foundry.toml` and constructor args from the dry run. Record the verified explorer URL, retrieve runtime code independently, and compare the code with the verified deployment before setting its SHA-256 in the web environment.
5. Apply the reviewed database migrations to the target Neon database, set `INTELLIGENCE_REGISTRY`, `INTELLIGENCE_REGISTRY_RUNTIME_SHA256` and `INTELLIGENCE_BSC_RPC_URL`, and deploy the web app. Exercise a genuine user-authorized operation only after verifying the supported signer route. Import eligible windows and check the owner participation dashboard.

The solc 0.8.30 Paris build with optimization enabled used **922,226 gas** for deployment on a disposable chain-56 EVM. The local test installed the fixture identity at the official address. Estimate again against BNB mainnet with the chosen deployer before authorization. The BNB fee depends on the live gas price.

The browser path for the exact Agentic Wallet remains unverified. The [optional pilot](../docs/AGENT_ID_PILOT.md) uses Binance's documented on-device preview and explicit confirmation. Current local tests use mock identities and a local EVM. The confirmed mainnet registry is `0x583693778D5dE49A48EaD8197fE4C454d931e0ca`. BscScan confirmed source verification. [BscScan verified source](https://bscscan.com/address/0x583693778d5de49a48ead8197fe4c454d931e0ca#code). [Deployment receipt](https://bscscan.com/tx/0x99c1cbd12d08dd96d078339648c71d8f75a629bcaa1881a2652229cb6c017769) · [RPC evidence](../docs/evidence/INTELLIGENCE_MAINNET_DEPLOYMENT_2026_12_02.json)

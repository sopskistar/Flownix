# Unsigned sopski.ai Scout pilot

This pilot follows PIEVERSE transfers for `0x238a358808379702088667322f80ac48bad5e6c4` over 24 hours. It is a different research wallet from the active sopski.ai mandate. The December 4 public preview returned four matching transfer logs under partial coverage. Future windows may show different results.

Two independent RPCs reported Agent ID balance 1 and returned the expected mandate ID when simulating the exact call at block `137287071`. Both estimated 98,521 gas at 0.05 gwei, or **0.00000492605 BNB**. The actual fee depends on the Binance preview and eventual receipt. The call transfers **0 BNB** and creates a Flownix research mandate. It grants no token or signing permissions. [Read-only evidence and original publication JSON](evidence/INTELLIGENCE_AI_PRO_SCOUT_PILOT_2026_12_04.json)

1. Open Binance AI Pro using an account with AI Pro enabled. Sign in to the existing Agentic Wallet inside Binance. Confirm the address ends in `7a036` and that Developer Mode is active and unexpired. [Official AI Pro instructions](https://web3.binance.com/en/dev-docs/products/agentic-wallet/ai-pro)
2. Paste the preview prompt below as one message. Save the original publication JSON before signing. Generate a fresh preview for the same operation and review the fee before authorizing.

```text
Use the built-in official Binance Agentic Wallet tools to preview only. Check active Developer Mode for my exact existing Agentic Wallet. Do not execute, broadcast, change settings, approve tokens, transfer funds, or request credentials. Use this exact custom contract-call preview. If unsupported, stop and say which step is unavailable.

baw contract-call preview --binanceChainId 56 --from 0xd3c6e1b51c5197ae5c5a4badb8a7ab583a27a036 --to 0x583693778d5de49a48ead8197fe4c454d931e0ca --value 0 --inputData 0x8d04af5796c56ba82ca10e8f148d643411f1c5910309849e5d7a16288d96d00d38a95ba9a2cb03594c7a1cfbc6010cc8ae662734ef9961eebcd41d32cefbb987b1f92ed3 --json

Report the decoded createMandate operation, chain ID, sender, destination, zero value, simulation, gas, fee, risk and permission changes. Wait for me. Keep any request ID in this Binance conversation.
```

3. Verify BNB Smart Chain (56), the sender `0xd3c6e1b51c5197ae5c5a4badb8a7ab583a27a036`, the registry `0x583693778d5de49a48ead8197fe4c454d931e0ca` and value 0 BNB. Review the fee, simulation and every risk or permission shown. Stop on a mismatch, unavailable preview, failed simulation, or unexpected permission.
4. If you choose to authorize, send a separate message: “I have reviewed the exact successful Flownix createMandate preview, fee and permissions. Execute only that unexpired request ID once. If Binance requires App approval, tell me. Return the public transaction hash after broadcast.” This may broadcast immediately. For an expired preview, repeat step 2 using the same calldata. For a pending or broadcast operation, recover the first public hash before considering another operation. [Official custom-call reference](https://github.com/binance/binance-skills-hub/blob/main/skills/binance-web3/binance-agentic-wallet/references/external-sign.md)
5. After 20 confirmations, use **Recover a signed Scout draft**. Paste the `publication` object from the evidence JSON and the public transaction hash. Follow the Scout results link once the receipt verifies. [Production receipt recovery](https://flownix.xyz/start#recover-receipt) · [Live Scout scope](https://flownix.xyz/intelligence/scout?wallet=0x238a358808379702088667322f80ac48bad5e6c4&token=0x0e63b9c287e32a05e6b9ab8ee8df88a2760225a9)

Expected mandate ID `0x76c49e1ab618eb8ddf90878929d2788605c81a78f7b51ad7a34c8cb1474030b9`. This pilot is unsigned. It does not add another qualifying unique address.

## Owner preview result and next action

The owner reported a successful Binance AI Pro preview with Developer Mode active until December 10 at 19:52 UTC. Binance reported a zero-value BSC contract interaction from the expected wallet, selector `0x8d04af57`, simulation code `000000000`, no listed risks or balance, allowance or permission changes, and `requireConfirmation=false`. Binance supplied no fee, explicit gas limit or ABI decode. The owner reported no broadcast. The signed Scout service and unique participation count have no change from this preview. [Owner report and independent recheck](evidence/INTELLIGENCE_AI_PRO_OWNER_PREVIEW_2026_12_04.json)

Foundry derived `0x8d04af57` from the registry ABI signature `createMandate(bytes32,bytes32)` and decoded both words. The first is the local reference `0x96c56ba82ca10e8f148d643411f1c5910309849e5d7a16288d96d00d38a95ba9`. The second is the SHA-256 document commitment `0xa2cb03594c7a1cfbc6010cc8ae662734ef9961eebcd41d32cefbb987b1f92ed3`. The contract scopes the first word to the sender and returns mandate ID `0x76c49e1ab618eb8ddf90878929d2788605c81a78f7b51ad7a34c8cb1474030b9`. The publication commits to the PIEVERSE contract, research wallet and 24-hour observation window. The 24 hours describe the evidence window. The registry arguments have no expiry field. Flownix can show this verification beside the prompt even when Binance shows a generic transaction type. [Registry ABI](../contracts/FlownixIntelligenceRegistry.abi.json)

At block `137337279`, two RPCs agreed on the runtime hash, Agent ID balance 1 and the exact simulated mandate ID. Both estimated 98,521 gas at 0.05 gwei, or 0.00000492605 BNB. A proposed maximum acceptable fee for manual review is **0.00001 BNB**. The Binance custom-call API does not document gas price or monetary cap parameters. Its optional EVM gas limit caps units, and execution only accepts the preview request ID. Use a fresh preview even when the previous simulation succeeded. If Binance omits the fee again, the proposed review threshold cannot be checked in Binance. A wallet fee quote, if shown, would still be an estimate. [Official custom-call reference](https://github.com/binance/binance-skills-hub/blob/main/skills/binance-web3/binance-agentic-wallet/references/external-sign.md)

Paste the exact existing preview command above with this instruction as a new message.

> Check Developer Mode for my existing Agentic Wallet. Preview this exact call only. Show the sender, chain, destination, value, calldata, simulation, risks, balance and permission changes, expiry, `requireConfirmation`, and any fee or gas values actually returned by Binance. If the fee is unavailable, say so. Stop after preview. Keep the request ID in this Binance conversation.

If the fresh preview matches and the Binance-displayed fee is acceptable, the owner may send a separate message.

> I reviewed the exact unexpired Flownix preview and the displayed fee. Execute that same successful request ID once. Do not replace, modify or retry it. If Binance requires App approval, tell me. Return the public BNB Chain transaction hash after broadcast.

With `requireConfirmation=false`, this authorization can broadcast immediately. If the preview does not supply the fee, stop under the proposed review threshold. Use a fee-capped supported wallet route if a hard monetary ceiling is required.

### Fee discovery follow-up

Binance's external signing reference continues to document only an optional gas-unit limit for EVM custom calls. Its AI Pro guide describes fee details for standard wallet workflows. The available documentation identifies no separate pre-authorization fee display or enforceable monetary cap for this custom call. A read-only RPC estimate can inform review, while Binance's preview remains the source of any fee shown by that wallet. The preserved owner preview had no returned fee. Keep the stop-before-authorization condition if a fresh preview also omits it. [Custom-call parameters](https://github.com/binance/binance-skills-hub/blob/main/skills/binance-web3/binance-agentic-wallet/references/external-sign.md#contract-call-preview) · [AI Pro wallet guide](https://web3.binance.com/en/dev-docs/products/agentic-wallet/ai-pro)

## Independent fee review candidate

The owner’s second exact custom preview again passed simulation, omitted the fee and gas limit, and returned `requireConfirmation=false`. `gasTokenFromData=0` identifies no usable fee quote. The reported $1,000 daily wallet limit is a Binance account control. It does not establish a cap on the BNB fee of this call. No broadcast was reported.

The documented `baw wallet gas-price --binanceChainId 56 --json` tool reports network prices per gas unit. Binance documents LOW, MEDIUM and HIGH tiers and names default tiers for certain standard operations. The custom-call reference specifies no tier, shared fee-selection guarantee, fee quote endpoint or gas-price parameter for this route. A manual gas-unit limit is an advanced fallback only when the user requests specific units. The local gas-price check returned `SESSION_EXPIRED`; authenticated availability in the owner’s AI Pro chat and its pricing at execution remain unverified. Official AI Pro documents gas levels for swap review. That is a different operation. [Gas lookup](https://github.com/binance/binance-skills-hub/blob/main/skills/binance-web3/binance-agentic-wallet/references/gas.md) · [External signing](https://github.com/binance/binance-skills-hub/blob/main/skills/binance-web3/binance-agentic-wallet/references/external-sign.md) · [AI Pro guide](https://web3.binance.com/en/dev-docs/products/agentic-wallet/ai-pro)

Flownix’s read-only fee review rebuilds the transaction from the original publication. It uses two distinct configured BNB Chain RPC operators, checks both against a recent common block and the verified registry, confirms ownership and the call’s simulated return, estimates the exact zero-value transaction, reads both network gas prices and checks the wallet balance. The review expires within 90 seconds and withholds a usable estimate when providers materially disagree, the simulation fails or the funds are insufficient. The upper end of any displayed range uses the higher observed gas price, with integer arithmetic. Binance can select a different price. At 15:34 UTC, both RPCs estimated 98,521 gas at 0.05 gwei for the unchanged pilot. The resulting 0.00000492605 BNB estimate has expired. [Independent read-only evidence](evidence/INTELLIGENCE_AI_PRO_INDEPENDENT_FEE_2026_12_04.json)

The existing stop-before-authorization requirement is still in force. The candidate keeps authorization hidden until the user has a fresh independent estimate and confirms that Binance itself displayed a fee for the matching unexpired preview. Estimates, wallet balances, daily limits and “no risks reported” cannot supply that Binance field. The prompt can use the gas-price tool when available, but it treats the response as network context only. After an expired preview, reuse the same draft and prepare a new preview. If an operation may have been broadcast, recover its public hash first.

**Alternative policy proposed for separate approval.** If Binance still omits a transaction fee, prompt for one consolidated owner-only pilot using the original saved publication. First confirm Developer Mode, exact sender, chain, registry, zero transferred value, exact calldata, successful simulation, and no unexpected risks, approvals or authority changes. Then refresh the independent fee review and verify current ownership, a matching simulation, sufficient gas balance and a higher estimate at or below 0.00001 BNB. Require the owner to explicitly accept that Binance’s final fee is unknown and can exceed the estimate, and use only that exact unexpired request once. If any check fails, the estimate expires, or the owner needs a hard cap, stop. This alternative is absent from the participant authorization flow until approved. It would replace the owner test’s review criterion, while preserving separate authorization.

Binance documents the custom external signer used by the existing verified CLI workflow. Its public AI Pro guide establishes access to the claimed Agentic Wallet, and the owner’s exact preview confirms that address for this operation. There is no verified public wallet-native review screen, browser or mobile connector, deep link, or WalletConnect flow that both provides the missing custom-call fee and signs from this exact Agentic Wallet. CLI signing is the verified execution fallback and still needs the applicable fee-review decision. No alternate account, private key, relayer or wallet session is used by Flownix. [Agentic Wallet capabilities](https://developers.binance.com/en/docs/products/agentic-wallet/welcome)

### Shareable invitation while the AI Pro pilot is open

> I’m testing Flownix, a Binance Alpha research tool. Start at https://flownix.xyz/start and explore a Scout research scope or the published PIEVERSE finding. If you already have a Binance Agent ID, you can prepare and preview your own Scout action. Please stop if your wallet omits the fee or asks for an unexpected permission. I’d value feedback on the research and onboarding. If you independently authorize through the verified CLI route, share only the public transaction hash. Please keep wallet credentials in Binance.

The December 4 23:06 UTC recheck used the same original calldata and expected mandate ID. Two RPCs agreed at block 137464059 and returned 98,521 gas at 0.05 gwei again. The estimate expired at 23:07:25 UTC. No additional Binance preview or broadcast was made. The hydration-corrected web candidate passed GitHub Actions. Its rollout and the owner-only fee decision are separate approvals. [Corrected web CI](https://github.com/sopskistar/Flownix/actions/runs/47439670019)

## December 5 mobile handoff candidate

The owner reported a successful phone-only Pokter post and a native Binance Web3
card with Confirm and Cancel. The [public Pokter receipt](https://bscscan.com/tx/0x36bcb8f8206a2ec607b2f913b9b4bf48f9f78b4a7ec0c84d738ab8673be9dabb)
and [two-RPC reconciliation](evidence/INTELLIGENCE_POKTER_REFERENCE_2026_12_05.json)
verify the signer, zero contract value, `postRequest(bytes32,uint64)`,
`RequestPosted` for request 26 and a fee of 0.000003543954419610 BNB.
The transaction carries no record of the Binance confirmation UI. The MIT-licensed
[Pokter source](https://github.com/pokter-xyz/pokter) provides the wallet-specific
text route and an approval prompt. Its inspected request path does not set a
force-confirmation option. Binance's documented external-sign flow calls for
preview, explicit authorization, and execution of that preview. A returned
`requireConfirmation=false` can permit immediate broadcast. Use the native
confirmation card when Binance offers it.
[Official Binance external-sign reference](https://github.com/binance/binance-skills-hub/blob/main/skills/binance-web3/binance-agentic-wallet/references/external-sign.md)

The Flownix candidate uses original code with a text response at
`/scout/try.txt?wallet=<public Agentic Wallet address>`. It is off by default.
The first rollout would set `INTELLIGENCE_MOBILE_SCOUT_MODE=owner` for the exact
canonical PIEVERSE draft above. The public setting needs separate approval after
the owner pilot. When approved, that setting prepares a 24-hour EVAA monitoring
objective from the verified receipt scope, subject to current public evidence
eligibility. Separate global and per-wallet limits cover preparation and
recovery. Successful estimates share the existing 40-per-day fee review lane
and existing provider limits; bounded instance caching and request
deduplication coalesce quick retries. The response expires with its fee review.
Reloading the same wallet produces the same canonical reference and calldata.

For the approved owner policy, Flownix must show two-RPC Agent ID ownership,
the exact simulated zero-value call, enough BNB for gas and a fresh upper
estimate of 0.00001 BNB or less. Actual fees can exceed the estimate. The
threshold is a review rule without an enforceable BNB cap. A missing Binance fee
field is acceptable in this owner pilot. Require a matching, successful,
unexpired Binance preview and separate explicit approval for the shown
operation. Cancel on unexpected assets, token approvals or authority changes.
If either preview or estimate expires, refresh the same request and review it
again. If Binance reports a broadcast, keep the hash and avoid executing again.
The native confirmation card is used when offered.

After a separately approved owner-only deployment, open
`/scout/recover?wallet=0xd3c6e1b51c5197ae5c5a4badb8a7ab583a27a036` on the phone and
copy the single prompt into Binance AI Pro. It discovers the wallet and fetches
the exact prepared call. Review the objective, effective fee estimate and
Binance safety result, then separately confirm the exact request if they match.
On success, use the returned recovery link. The recovery page redirects an
already indexed wallet-specific receipt to its Scout result. For an unindexed
receipt, paste the public hash only. The server reconstructs the canonical
document and verifies the existing on-chain event. Recovery never asks for
credentials, calldata, request IDs or publication JSON. Automatic discovery of
an unindexed on-chain receipt is pending.

The currently deployed corrected web release continues to require the existing
fee review policy for ordinary participants. The owner mobile candidate has no
Flownix broadcast or canonical activation receipt yet. The Pokter receipt does
not count toward Flownix participation.

Pokter paths reviewed were `src/app/(site)/board/try.txt/route.ts`,
`src/app/(site)/board/try/page.tsx`, and
`src/lib/board/{contract,drafts-server,server,try-reply}.ts`.
The read-only request for the owner's wallet returned an existing public result
for that request. No Pokter code or assets were reused.
[Pokter reference result](https://pokter.xyz/requests/23fed892-ca9d-415e-a80f-aeaaed10cd05)

The inspected `src/lib/board/ai-pro-message.ts` template confirms
Pokter asks for a preview and waits for the participant to confirm. It does not
supply a native-card override.
[Pokter prompt source](https://github.com/pokter-xyz/pokter/blob/main/src/lib/board/ai-pro-message.ts)

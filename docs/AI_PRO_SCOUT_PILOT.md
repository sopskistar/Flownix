# Unsigned sopski.ai Scout pilot

This pilot follows PIEVERSE transfers for `0x238a358808379702088667322f80ac48bad5e6c4` over 24 hours. It is a different research wallet from the active sopski.ai mandate. The December 4 public preview returned four matching transfer logs under partial coverage. Future windows may show different results.

Two independent RPCs reported Agent ID balance 1 and returned the expected mandate ID when simulating the exact call at block `137287071`. Both estimated 98,521 gas at 0.05 gwei, or **0.00000492605 BNB**. The actual fee depends on the Binance preview and eventual receipt. The call transfers **0 BNB** and creates a Flownix research mandate. It grants no token or signing permissions. [Read-only evidence and original publication JSON](evidence/INTELLIGENCE_AI_PRO_SCOUT_PILOT_2026_12_04.json)

1. Open Binance AI Pro using an account with AI Pro enabled. Sign in to the existing Agentic Wallet inside Binance. Confirm the address ends in `7a036` and that Developer Mode is active and unexpired. [Official AI Pro instructions](https://web3.binance.com/en/dev-docs/products/agentic-wallet/ai-pro)
2. Paste the preview prompt below as one message. Save the original publication JSON before signing. The exact AI Pro operation is awaiting a genuine in-product preview.

```text
Use the built-in official Binance Agentic Wallet tools to preview only. Check active Developer Mode for my exact existing Agentic Wallet. Do not execute, broadcast, change settings, approve tokens, transfer funds, or request credentials. Use this exact custom contract-call preview. If unsupported, stop and say which step is unavailable.

baw contract-call preview --binanceChainId 56 --from 0xd3c6e1b51c5197ae5c5a4badb8a7ab583a27a036 --to 0x583693778d5de49a48ead8197fe4c454d931e0ca --value 0 --inputData 0x8d04af5796c56ba82ca10e8f148d643411f1c5910309849e5d7a16288d96d00d38a95ba9a2cb03594c7a1cfbc6010cc8ae662734ef9961eebcd41d32cefbb987b1f92ed3 --json

Report the decoded createMandate operation, chain ID, sender, destination, zero value, simulation, gas, fee, risk and permission changes. Wait for me. Keep any request ID in this Binance conversation.
```

3. Verify BNB Smart Chain (56), the sender `0xd3c6e1b51c5197ae5c5a4badb8a7ab583a27a036`, the registry `0x583693778d5de49a48ead8197fe4c454d931e0ca` and value 0 BNB. Review the fee, simulation and every risk or permission shown. Stop on a mismatch, unavailable preview, failed simulation, or unexpected permission.
4. If you choose to authorize, send a separate message: “I have reviewed the exact successful Flownix createMandate preview, fee and permissions. Execute only that unexpired request ID once. If Binance requires App approval, tell me. Return the public transaction hash after broadcast.” This may broadcast immediately. For an expired preview, repeat step 2 using the same calldata. For a pending or broadcast operation, recover the first public hash before considering another operation. [Official custom-call reference](https://github.com/binance/binance-skills-hub/blob/main/skills/binance-web3/binance-agentic-wallet/references/external-sign.md)
5. After 20 confirmations, use **Recover a signed Scout draft** on `https://flownix.xyz/start#recover-receipt` once the candidate is deployed. Paste the `publication` object from the evidence JSON and the public transaction hash. Until rollout, share the public hash with the project owner so the live public receipt endpoint can verify it with the same saved JSON. [Live Scout scope](https://flownix.xyz/intelligence/scout?wallet=0x238a358808379702088667322f80ac48bad5e6c4&token=0x0e63b9c287e32a05e6b9ab8ee8df88a2760225a9)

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

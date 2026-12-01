#!/usr/bin/env bash
set -euo pipefail
: "${BNB_RPC_URL:?Configure a BNB Chain RPC URL privately}"
: "${FLOWNIX_DEPLOYER_ACCOUNT:?Set the Foundry keystore account alias}"
: "${FLOWNIX_DEPLOYER_ADDRESS:?Set the approved public BNB Chain deployment address}"
[[ "$FLOWNIX_DEPLOYER_ADDRESS" =~ ^0x[0-9a-fA-F]{40}$ ]] || exit 2
identity=0x60b9262456de011f7d15a54cdd8c48baaa8b022f
target=contracts/src/FlownixIntelligenceRegistry.sol:FlownixIntelligenceRegistry
chain=$(cast chain-id --rpc-url "$BNB_RPC_URL")
[[ "$chain" == 56 ]] || { echo "Expected BNB Smart Chain mainnet (56)" >&2; exit 1; }

args=(forge create "$target" --rpc-url "$BNB_RPC_URL" --from "$FLOWNIX_DEPLOYER_ADDRESS" --account "$FLOWNIX_DEPLOYER_ACCOUNT" --constructor-args "$identity")
case "${1:---dry-run}" in
  --dry-run) "${args[@]}" ;;
  --broadcast)
    : "${FLOWNIX_MAINNET_APPROVED:?Set FLOWNIX_MAINNET_APPROVED=yes after owner approval}"
    : "${FLOWNIX_DEPLOYMENT_GAS_LIMIT:?Set the approved deployment gas limit}"
    : "${FLOWNIX_DEPLOYMENT_GAS_PRICE_WEI:?Set the approved legacy gas price in wei}"
    [[ "$FLOWNIX_MAINNET_APPROVED" == yes ]] || exit 1
    [[ "$FLOWNIX_DEPLOYMENT_GAS_LIMIT" =~ ^[1-9][0-9]*$ ]] || exit 2
    [[ "$FLOWNIX_DEPLOYMENT_GAS_PRICE_WEI" =~ ^[1-9][0-9]*$ ]] || exit 2
    signer=$(cast wallet address --account "$FLOWNIX_DEPLOYER_ACCOUNT")
    [[ "${signer,,}" == "${FLOWNIX_DEPLOYER_ADDRESS,,}" ]] || { echo "Keystore signer does not match the approved deployer" >&2; exit 1; }
    "${args[@]}" --legacy --gas-limit "$FLOWNIX_DEPLOYMENT_GAS_LIMIT" --gas-price "$FLOWNIX_DEPLOYMENT_GAS_PRICE_WEI" --broadcast ;;
  *) echo "Usage: bash contracts/deploy.sh [--dry-run|--broadcast]" >&2; exit 2 ;;
esac

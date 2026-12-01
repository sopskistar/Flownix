#!/usr/bin/env bash
set -euo pipefail
: "${BNB_RPC_URL:?Configure a BNB Chain RPC URL privately}"
: "${FLOWNIX_DEPLOYER_ACCOUNT:?Set the Foundry keystore account alias}"
identity=0x60b9262456de011f7d15a54cdd8c48baaa8b022f
target=contracts/src/FlownixIntelligenceRegistry.sol:FlownixIntelligenceRegistry
chain=$(cast chain-id --rpc-url "$BNB_RPC_URL")
[[ "$chain" == 56 ]] || { echo "Expected BNB Smart Chain mainnet (56)" >&2; exit 1; }

args=(forge create "$target" --rpc-url "$BNB_RPC_URL" --account "$FLOWNIX_DEPLOYER_ACCOUNT" --constructor-args "$identity")
case "${1:---dry-run}" in
  --dry-run) "${args[@]}" ;;
  --broadcast)
    : "${FLOWNIX_MAINNET_APPROVED:?Set FLOWNIX_MAINNET_APPROVED=yes after owner approval}"
    [[ "$FLOWNIX_MAINNET_APPROVED" == yes ]] || exit 1
    "${args[@]}" --broadcast ;;
  *) echo "Usage: bash contracts/deploy.sh [--dry-run|--broadcast]" >&2; exit 2 ;;
esac

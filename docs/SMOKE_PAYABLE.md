# Smoke — payable upgrade (EGLD / ESDT / TRO)

Isolated product. Do not surface this inside the Culture City / RWA shell.

**Current arming (fail-closed):**

| Flag | Value | Flip only when |
| --- | --- | --- |
| `SLOT_CASINO_LIVE` | `false` | smoke below is signed |
| `SLOT_PAYABLE_CONFIRMED` | `false` | explorer shows `isPayable=true` |
| `SLOT_CASINO_CODEHASH_MAINNET` | empty | upgraded wasm hash (64 hex) |
| `TRO_ESDT_ID` | `TRO-94c925` | SC token whitelist contains this id |
| `USDC_ESDT_ID` | empty | exact mainnet USDC ESDT id confirmed |

`canSpinSlot()` is true only if **all** of LIVE, payable, address, and codeHash hold. Paper Fun mode stays the only public path until then.

## Pre-upgrade

1. Read account `erd1qqqqqqqqqqqqqpgquf3cuv2zsfsahy7ypvter3qcep4ptthsvhxqs4g34f`.
2. Confirm `isPayable=false` and record current codeHash.
3. Confirm house balance is unchanged (do not sweep).

## Upgrade

Workflow `upgrade-slot-payable.yml`, confirm string `UPGRADE_SLOT_PAYABLE`, secret `SC_DEPLOYER_PEM` only.

## Post-upgrade (required before any LIVE flag)

1. Explorer: `isPayable=true`. New codeHash ≠ previous. Paste it into `SLOT_CASINO_CODEHASH_MAINNET`.
2. Set `SLOT_PAYABLE_CONFIRMED = true`. Leave `SLOT_CASINO_LIVE = false` until steps 3–7 pass.
3. **EGLD lock:** wallet spin at min bet, client seed committed. Tx success. Pending spin view = 1.
4. **Delay:** wait `resolve_delay_blocks` (default 2). `resolveSpin` from a second caller (public resolve). Event `spinResolved` present. Payout or zero matches the roll table.
5. **Refund:** new lock, do not resolve, wait `timeout_blocks`, `refundSpin` returns the full stake.
6. **ESDT TRO:** whitelist `TRO-94c925` (18 decimals) then one `spinEsdt` at `spinCost` 50 TRO (paper unit; atomic = value × 10^18). Resolve. No EGLD value on that tx.
7. **Reject path:** ESDT id not whitelisted must fail. Empty `USDC_ESDT_ID` must not be sent.
8. Pause endpoint blocks new locks and still allows refund of pending spins.
9. Only then set `SLOT_CASINO_LIVE = true` in a follow-up commit. Do not set it in the same commit as the upgrade.

## Out of scope

- No route inside xArtists Culture City.
- No LIA trading flag change.
- No house claim until a separate owner tx is reviewed.

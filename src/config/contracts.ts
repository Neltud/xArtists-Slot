/** Slot-only contract addresses — isolated from main xArtists monorepo. */

export const SLOT_CASINO_ADDRESS =
  'erd1qqqqqqqqqqqqqpgquf3cuv2zsfsahy7ypvter3qcep4ptthsvhxqs4g34f'

/**
 * Fail-closed. Flip to true only after:
 * 1. upgrade --metadata-payable confirmed on explorer (isPayable=true)
 * 2. SLOT_CASINO_CODEHASH_MAINNET filled with the upgraded wasm hash
 * 3. smoke checklist in docs/SMOKE_PAYABLE.md signed
 */
export const SLOT_CASINO_LIVE = false

/** Independent of LIVE. Stays false until the account flag isPayable=true. */
export const SLOT_PAYABLE_CONFIRMED = false

/** 64 hex chars of the upgraded wasm. Empty = not armed. */
export const SLOT_CASINO_CODEHASH_MAINNET = ''

/** Mainnet ESDT. Whitelist on the SC before any TRO spin. */
export const TRO_ESDT_ID = 'TRO-94c925'

/** USDC ESDT ticker is not pinned here until the exact mainnet id is confirmed. */
export const USDC_ESDT_ID = ''

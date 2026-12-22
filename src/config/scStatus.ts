/**
 * Slot-only SC readiness (standalone).
 * Real spins require LIVE + payable + codeHash. Any missing gate stays paper.
 */
import {
  SLOT_CASINO_ADDRESS,
  SLOT_CASINO_CODEHASH_MAINNET,
  SLOT_CASINO_LIVE,
  SLOT_PAYABLE_CONFIRMED,
} from './contracts'

export {
  SLOT_CASINO_ADDRESS,
  SLOT_CASINO_CODEHASH_MAINNET,
  SLOT_CASINO_LIVE,
  SLOT_PAYABLE_CONFIRMED,
} from './contracts'

export function isUsableScAddress(addr: string | undefined | null): boolean {
  return !!addr && addr.startsWith('erd1') && addr.length >= 60
}

export function isPinnedCodeHash(hash: string | undefined | null): boolean {
  return !!hash && /^[0-9a-fA-F]{64}$/.test(hash)
}

/** On-chain spin allowed only when every arming flag is true. */
export function canSpinSlot(): boolean {
  return (
    SLOT_CASINO_LIVE &&
    SLOT_PAYABLE_CONFIRMED &&
    isUsableScAddress(SLOT_CASINO_ADDRESS) &&
    isPinnedCodeHash(SLOT_CASINO_CODEHASH_MAINNET)
  )
}

export function slotReceiverOrThrow(): string {
  if (!canSpinSlot()) throw new Error('Slot not ready')
  return SLOT_CASINO_ADDRESS
}

export function slotStatusLabel(): string {
  if (canSpinSlot()) return 'Ouvert · spin on-chain'
  if (isUsableScAddress(SLOT_CASINO_ADDRESS) && !SLOT_PAYABLE_CONFIRMED) {
    return 'Compte déployé · non payable · simulation active'
  }
  if (isUsableScAddress(SLOT_CASINO_ADDRESS)) return 'Bientôt disponible · simulation active'
  return 'Simulation'
}

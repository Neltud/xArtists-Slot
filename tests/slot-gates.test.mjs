/**
 * Fail-closed gates + TRO paper economy.
 * Run: node tests/slot-gates.test.mjs
 */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8')

const contracts = read('src/config/contracts.ts')
const status = read('src/config/scStatus.ts')
const economy = read('src/config/slotEconomy.ts')

assert.match(contracts, /export const SLOT_CASINO_LIVE = false/)
assert.match(contracts, /export const SLOT_PAYABLE_CONFIRMED = false/)
assert.match(contracts, /export const SLOT_CASINO_CODEHASH_MAINNET = ''/)
assert.match(contracts, /export const TRO_ESDT_ID = 'TRO-94c925'/)
assert.match(contracts, /export const USDC_ESDT_ID = ''/)

assert.match(status, /SLOT_CASINO_LIVE &&/)
assert.match(status, /SLOT_PAYABLE_CONFIRMED &&/)
assert.match(status, /isPinnedCodeHash\(SLOT_CASINO_CODEHASH_MAINNET\)/)
assert.doesNotMatch(status, /canSpinSlot\(\): boolean \{\s*return true/s)

assert.match(economy, /export type SlotAsset = 'EGLD' \| 'USDC' \| 'TRO'/)
assert.match(economy, /SLOT_USER_WIN_BPS = 8500/)
assert.match(economy, /SLOT_LIA_WIN_RAKE_BPS = 1500/)
assert.match(economy, /SLOT_PROGRESSIVE_CONTRIB_BPS = 2500/)
assert.match(economy, /TRO: \{\s*spinCost: 50,/s)
assert.match(economy, /esdtDecimals: 18/)

function roundAsset(n, decimals) {
  const f = 10 ** decimals
  return Math.round(n * f) / f
}

function settleTro({ tableGross, isGrand, progressiveBefore, betMult = 1 }) {
  const spin = roundAsset(50 * betMult, 2)
  const toProgressive = roundAsset((spin * 2500) / 10_000, 2)
  const spinToLia = roundAsset(spin - toProgressive, 2)
  let progressive = roundAsset(progressiveBefore + toProgressive, 2)
  let progressivePaid = 0
  let grossWin = tableGross * betMult
  if (isGrand) {
    progressivePaid = progressive
    grossWin = roundAsset(progressive + 250 * betMult, 2)
    progressive = 500
  }
  const userCredit = roundAsset((grossWin * 8500) / 10_000, 2)
  const liaRake = roundAsset(grossWin - userCredit, 2)
  return { toProgressive, spinToLia, progressive, progressivePaid, grossWin, userCredit, liaRake }
}

const line = settleTro({ tableGross: 175, isGrand: false, progressiveBefore: 500, betMult: 1 })
assert.equal(line.toProgressive, 12.5)
assert.equal(line.spinToLia, 37.5)
assert.equal(line.grossWin, 175)
assert.equal(line.userCredit, 148.75)
assert.equal(line.liaRake, 26.25)
assert.equal(line.userCredit + line.liaRake, line.grossWin)

const grand = settleTro({ tableGross: 0, isGrand: true, progressiveBefore: 500, betMult: 2 })
assert.equal(grand.toProgressive, 25)
assert.equal(grand.progressivePaid, 525)
assert.equal(grand.grossWin, 525 + 500)
assert.equal(grand.progressive, 500)
assert.equal(grand.userCredit + grand.liaRake, grand.grossWin)

const smoke = read('docs/SMOKE_PAYABLE.md')
assert.match(smoke, /isPayable=true/)
assert.match(smoke, /TRO-94c925/)
assert.match(smoke, /SLOT_CASINO_LIVE = false/)

console.log('slot-gates: ok')

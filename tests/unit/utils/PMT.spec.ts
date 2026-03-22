import { describe, expect, it } from 'vitest'

import PMT from '@/utils/PMT'

describe('PMT', () => {
  it('returns negative payment for standard loan (Excel sign convention)', () => {
    // $30,000, 24 months, 10% APR compounded monthly — matches Excel PMT(0.1/12, 24, 30000)
    const payment = PMT(0.1 / 12, 24, 30000)
    expect(payment).toBeCloseTo(-1384.35, 2)
  })

  it('handles zero interest as straight principal / periods', () => {
    expect(PMT(0, 12, 1200)).toBe(-100)
  })

  it('supports payment at beginning of period when type is 1', () => {
    const end = PMT(0.1 / 12, 24, 30_000, 0, 0)
    const beginning = PMT(0.1 / 12, 24, 30000, 0, 1)
    expect(beginning).toBeGreaterThan(end)
    expect(Math.abs(beginning)).toBeLessThan(Math.abs(end))
  })
})

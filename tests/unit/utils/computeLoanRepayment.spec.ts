import { describe, expect, it } from 'vitest'

import { computeLoanRepayment } from '@/utils/computeLoanRepayment'

describe('computeLoanRepayment', () => {
  it('returns null when inputs are invalid', () => {
    expect(
      computeLoanRepayment({
        principal: 0,
        annualRate: 0.1,
        paymentsPerYear: 12,
        termMonths: 60,
      })
    ).toBeNull()

    expect(
      computeLoanRepayment({
        principal: 10000,
        annualRate: 0.1,
        paymentsPerYear: 0,
        termMonths: 60,
      })
    ).toBeNull()

    expect(
      computeLoanRepayment({
        principal: 10000,
        annualRate: 0.1,
        paymentsPerYear: 12,
        termMonths: -1,
      })
    ).toBeNull()
  })

  it('computes per-period payment and total for a standard loan', () => {
    const result = computeLoanRepayment({
      principal: 10_000,
      annualRate: 0.1,
      paymentsPerYear: 12,
      termMonths: 60,
    })

    expect(result).not.toBeNull()
    expect(result!.numberOfPayments).toBe(60)
    expect(result!.ratePerPeriod).toBeCloseTo(0.1 / 12)
    expect(result!.repaymentPerPeriod).toBeCloseTo(212.47, 2)
    expect(result!.totalRepayment).toBeCloseTo(12748.23, 2)
  })
})

import PMT from '@/utils/PMT'

export type ComputeLoanRepaymentInput = {
  /** Loan principal (positive). */
  principal: number
  /** Nominal annual interest rate as a decimal (e.g. 0.1 for 10% p.a.). */
  annualRate: number
  /** Payments per year from the API: 52 (weekly), 26 (fortnightly), 12 (monthly). */
  paymentsPerYear: number
  /** Loan term in whole months. */
  termMonths: number
}

export type ComputeLoanRepaymentResult = {
  /** Number of repayment periods (derived from term and frequency). */
  numberOfPayments: number
  /** Interest rate applied each repayment period. */
  ratePerPeriod: number
  /** Absolute payment amount per period (Excel PMT is negative for money out). */
  repaymentPerPeriod: number
  /** repaymentPerPeriod × numberOfPayments */
  totalRepayment: number
}

/**
 * Amortising repayment using Excel-compatible {@link PMT}:
 * converts annual rate and term in months into per-period rate and period count, then returns payment and total paid.
 */
export function computeLoanRepayment (
  input: ComputeLoanRepaymentInput
): ComputeLoanRepaymentResult | null {
  const { principal, annualRate, paymentsPerYear, termMonths } = input

  if (
    !Number.isFinite(principal) ||
    !Number.isFinite(annualRate) ||
    !Number.isFinite(paymentsPerYear) ||
    !Number.isFinite(termMonths) ||
    principal <= 0 ||
    paymentsPerYear <= 0 ||
    termMonths <= 0
  ) {
    return null
  }

  const numberOfPayments = (termMonths / 12) * paymentsPerYear
  const ratePerPeriod = annualRate / paymentsPerYear
  const pmt = PMT(ratePerPeriod, numberOfPayments, principal)
  const repaymentPerPeriod = Math.abs(pmt)
  const totalRepayment = repaymentPerPeriod * numberOfPayments

  return {
    numberOfPayments,
    ratePerPeriod,
    repaymentPerPeriod,
    totalRepayment,
  }
}

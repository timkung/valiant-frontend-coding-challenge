/**
 * Periodic loan payment (Excel-compatible **PMT**).
 *
 * Matches Microsoft Excel’s {@link https://support.microsoft.com/en-us/office/pmt-function-0214da64-9a63-4996-bc20-214433fa6441 | PMT} behaviour:
 * given a constant rate per period and fixed payments, returns the payment amount per period.
 *
 * **Sign convention:** Like Excel, the result is typically **negative** when the payment is cash **out**
 * (repaying a loan), because `pv` is usually entered as a positive principal.
 *
 * @param rate - Interest rate **per period** (not annual unless `nper` is in years).
 *   Example: monthly rate = annual APR ÷ 12.
 * @param nper - Total number of payment periods (must be positive for a meaningful non-zero-rate payment).
 * @param pv - Present value: loan principal as a positive number when money is received upfront.
 * @param fv - Optional. Balance remaining after the last payment. Default `0` (loan fully repaid).
 * @param type - Optional. `0` = payment at **end** of each period; `1` = payment at **beginning**. Default `0`.
 * @returns Payment per period (usually negative for standard loan repayment).
 *
 * @example
 * // $30,000 loan, 24 monthly payments, 10% APR compounded monthly
 * PMT(0.1 / 12, 24, 30_000)
 */
export default function PMT (
  rate: number,
  nper: number,
  pv: number,
  fv: number = 0,
  type: 0 | 1 = 0
): number {
  const pvif = Math.pow(1 + rate, nper)
  return rate === 0
    ? -(fv + pv) / nper
    : -(rate * (fv + (pvif * pv))) /
      ((-1 + pvif) * (1 + rate * (type)))
}

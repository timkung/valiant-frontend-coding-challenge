/** Response shape from `GET /loan-purposes` */
export type LoanPurposeOptionResponse = {
  label: string
  value: string
  annualRate: number
}

/** Response shape from `GET /requested-repayment-periods` */
export type RequestedRepaymentPeriodResponse = {
  label: string
  value: number
}

/** Response shape from `GET /requested-term-months` */
export type RequestedTermMonthResponse = {
  label: string
  value: number
}

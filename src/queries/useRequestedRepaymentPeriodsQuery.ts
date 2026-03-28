import { useQuery } from '@tanstack/vue-query'

import { httpClient } from '@/api/httpClient'
import type { RequestedRepaymentPeriodResponse } from '@/api/types/loanOptions'

export const requestedRepaymentPeriodsQueryKey = ['requested-repayment-periods'] as const

export function useRequestedRepaymentPeriodsQuery () {
  return useQuery({
    queryKey: requestedRepaymentPeriodsQueryKey,
    queryFn: async () => {
      const { data } = await httpClient.get<RequestedRepaymentPeriodResponse[]>(
        '/requested-repayment-periods'
      )
      return data
    },
  })
}

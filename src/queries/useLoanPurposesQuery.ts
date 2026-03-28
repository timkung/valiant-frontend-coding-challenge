import { useQuery } from '@tanstack/vue-query'

import { httpClient } from '@/api/httpClient'
import type { LoanPurposeOptionResponse } from '@/api/types/loanOptions'

export const loanPurposesQueryKey = ['loan-purposes'] as const

export function useLoanPurposesQuery () {
  return useQuery({
    queryKey: loanPurposesQueryKey,
    queryFn: async () => {
      const { data } = await httpClient.get<LoanPurposeOptionResponse[]>('/loan-purposes')
      return data
    },
  })
}

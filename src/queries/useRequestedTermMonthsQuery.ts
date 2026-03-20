import { useQuery } from '@tanstack/vue-query'

import { httpClient } from '@/api/httpClient'
import type { RequestedTermMonthResponse } from '@/api/types/loanOptions'

export const requestedTermMonthsQueryKey = ['requested-term-months'] as const

export function useRequestedTermMonthsQuery () {
  return useQuery({
    queryKey: requestedTermMonthsQueryKey,
    queryFn: async () => {
      const { data } = await httpClient.get<RequestedTermMonthResponse[]>(
        '/requested-term-months'
      )
      return data
    },
  })
}

import { describe, expect, it } from 'vitest'

import { ceilToDollars } from '@/utils/money'

describe('ceilToDollars', () => {
  it('rounds up to the next whole dollar', () => {
    expect(ceilToDollars(99.1)).toBe(100)
    expect(ceilToDollars(100)).toBe(100)
  })
})

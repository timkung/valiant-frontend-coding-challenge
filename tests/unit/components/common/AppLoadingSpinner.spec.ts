// @vitest-environment happy-dom

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import AppLoadingSpinner from '@/components/common/AppLoadingSpinner.vue'

describe('AppLoadingSpinner', () => {
  it('renders a polite status region with a decorative spinner', () => {
    const wrapper = mount(AppLoadingSpinner)

    const root = wrapper.get('[role="status"]')
    expect(root.attributes('aria-live')).toBe('polite')

    const spinner = wrapper.get('.animate-spin')
    expect(spinner.attributes('aria-hidden')).toBe('true')
  })

  it('shows the default label when none is passed', () => {
    const wrapper = mount(AppLoadingSpinner)
    expect(wrapper.text()).toContain('Loading…')
  })

  it('shows a custom label when provided', () => {
    const wrapper = mount(AppLoadingSpinner, {
      props: { label: 'Fetching loan options…' },
    })
    expect(wrapper.text()).toContain('Fetching loan options…')
  })

  it('applies on-dark styling classes when variant is on-dark', () => {
    const wrapper = mount(AppLoadingSpinner, {
      props: { variant: 'on-dark' },
    })

    expect(wrapper.get('.animate-spin').classes()).toEqual(
      expect.arrayContaining(['border-t-calculator-fg'])
    )
    expect(wrapper.get('.text-sm').classes()).toEqual(
      expect.arrayContaining(['text-calculator-fg'])
    )
  })
})

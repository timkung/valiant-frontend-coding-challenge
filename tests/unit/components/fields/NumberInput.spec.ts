// @vitest-environment happy-dom

import { defineComponent, ref } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import NumberInput from '@/components/fields/NumberInput.vue'

function mountWithModel (initial = '') {
  const model = ref(initial)
  const wrapper = mount(
    defineComponent({
      components: { NumberInput },
      setup () {
        return { model }
      },
      template: '<NumberInput v-model="model" />',
    })
  )
  return { wrapper, model }
}

describe('NumberInput', () => {
  it('renders a numeric text field', () => {
    const { wrapper } = mountWithModel()
    const input = wrapper.get('input')

    expect(input.attributes('inputmode')).toBe('numeric')
    expect(input.attributes('pattern')).toBe('[0-9]*')
    expect(input.attributes('spellcheck')).toBe('false')
    expect(input.attributes('autocomplete')).toBe('off')
    expect(input.attributes('data-sentence-input')).toBe('')
    expect((input.element as HTMLInputElement).style.backgroundColor).toBe(
      '#262c2d'
    )
  })

  it('syncs the model to digits only on input', async () => {
    const { wrapper, model } = mountWithModel()
    const input = wrapper.get('input')

    await input.setValue('12abc34')
    expect(model.value).toBe('1234')
  })

  it('inserts only digits from a paste', async () => {
    const { wrapper, model } = mountWithModel('99')
    const el = wrapper.get('input').element as HTMLInputElement
    el.setSelectionRange(0, 0)

    const event = new Event('paste', { bubbles: true, cancelable: true })
    Object.defineProperty(event, 'clipboardData', {
      value: { getData: () => '1x2y3' },
    })
    el.dispatchEvent(event)
    await flushPromises()

    expect(model.value).toBe('12399')
  })

  it('handles beforeinput insertText by inserting digits only', async () => {
    const { wrapper, model } = mountWithModel()
    const el = wrapper.get('input').element as HTMLInputElement
    el.setSelectionRange(0, 0)

    const ev = new InputEvent('beforeinput', {
      bubbles: true,
      cancelable: true,
      data: 'a5b',
      inputType: 'insertText',
    })
    const prevented = !el.dispatchEvent(ev)
    expect(prevented).toBe(true)
    await flushPromises()

    expect(model.value).toBe('5')
  })
})

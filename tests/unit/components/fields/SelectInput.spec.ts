// @vitest-environment happy-dom

import { defineComponent, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import SelectInput from '@/components/fields/SelectInput.vue'
import type { SelectInputOption } from '@/components/fields/SelectInput.vue'

const sampleOptions: SelectInputOption[] = [
  { label: 'Weekly', value: 52 },
  { label: 'Monthly', value: 12 },
]

describe('SelectInput', () => {
  it('renders select field', () => {
    const model = ref<string | number | ''>('')
    const wrapper = mount(
      defineComponent({
        components: { SelectInput },
        setup () {
          return { model, options: sampleOptions }
        },
        template: '<SelectInput v-model="model" :options="options" />',
      })
    )

    const select = wrapper.get('select')
    expect(select.attributes('data-sentence-input')).toBe('')
    expect((select.element as HTMLSelectElement).style.backgroundColor).toBe(
      '#262c2d'
    )

    const opts = wrapper.findAll('option')

    // options + placeholder
    expect(opts).toHaveLength(1 + sampleOptions.length)
    expect(opts[0].attributes('disabled')).toBeDefined()
    expect(opts[0].attributes('value')).toBe('')
    expect(opts[1].text()).toBe('Weekly')
    expect(opts[2].text()).toBe('Monthly')
  })

  it('uses a custom placeholder label', () => {
    const model = ref<string | number | ''>('')
    const wrapper = mount(
      defineComponent({
        components: { SelectInput },
        setup () {
          return { model, options: sampleOptions }
        },
        template:
          '<SelectInput v-model="model" :options="options" placeholder="Pick one" />',
      })
    )

    expect(wrapper.get('option[disabled]').text()).toBe('Pick one')
  })

  it('updates v-model and emits change when the user selects an option', async () => {
    const model = ref<string | number | ''>('')
    const onChange = vi.fn()
    const wrapper = mount(
      defineComponent({
        components: { SelectInput },
        setup () {
          return { model, options: sampleOptions, onChange }
        },
        template:
          '<SelectInput v-model="model" :options="options" @change="onChange" />',
      })
    )

    await wrapper.get('select').setValue('52')
    expect(model.value).toBe('52')
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange.mock.calls[0][0]).toBeInstanceOf(Event)
  })

  it('coerces the model to a number when valueAsNumber is true', async () => {
    const model = ref<string | number | ''>('')
    const wrapper = mount(
      defineComponent({
        components: { SelectInput },
        setup () {
          return { model, options: sampleOptions }
        },
        template:
          '<SelectInput v-model="model" :options="options" value-as-number />',
      })
    )

    await wrapper.get('select').setValue('12')
    expect(model.value).toBe(12)
  })
})

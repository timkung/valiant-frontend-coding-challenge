<script setup lang="ts">
import { computed } from 'vue'

export type SelectInputOption = {
  label: string
  value: string | number
}

defineOptions({
  name: 'SelectInput',
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    options: SelectInputOption[]
    /** Label for the disabled placeholder `<option value="">`. */
    placeholder?: string
    /**
     * When true, selected values are coerced with `Number()` (use for numeric enums from the API).
     */
    valueAsNumber?: boolean
  }>(),
  {
    placeholder: 'Select…',
    valueAsNumber: false,
  }
)

const emit = defineEmits<{
  change: [event: Event]
}>()

const model = defineModel<string | number | ''>({ default: '' })

const displayValue = computed(() => {
  if (model.value === '' || model.value === undefined) {
    return ''
  }
  return String(model.value)
})

function parseRawValue (raw: string): string | number | '' {
  if (raw === '') {
    return ''
  }
  if (props.valueAsNumber) {
    const n = Number(raw)
    return Number.isNaN(n) ? '' : n
  }
  return raw
}

function onChange (event: Event) {
  const el = event.target as HTMLSelectElement
  model.value = parseRawValue(el.value)
  emit('change', event)
}
</script>

<template>
  <select
    class="rounded border border-slate-300 px-3 py-2"
    v-bind="$attrs"
    :value="displayValue"
    @change="onChange"
  >
    <option
      disabled
      value=""
    >
      {{ placeholder }}
    </option>
    <option
      v-for="option in options"
      :key="String(option.value)"
      :value="String(option.value)"
    >
      {{ option.label }}
    </option>
  </select>
</template>

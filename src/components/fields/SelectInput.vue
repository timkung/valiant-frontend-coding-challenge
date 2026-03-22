<script setup lang="ts">
import { computed, normalizeClass, useAttrs } from 'vue'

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
    /**
     * `bare`: no default border/padding — inline sentence fields (styles + inline bg/margins).
     */
    variant?: 'default' | 'bare'
    /** Merged onto the native control (declare explicitly so it always applies in CE/shadow DOM). */
    class?: string | string[] | Record<string, boolean>
  }>(),
  {
    placeholder: 'Select…',
    valueAsNumber: false,
    variant: 'default',
    class: undefined,
  }
)

const emit = defineEmits<{
  change: [event: Event]
}>()

const attrs = useAttrs()

const model = defineModel<string | number | ''>({ default: '' })

const rootClass = computed(() => {
  const base =
    props.variant === 'bare'
      ? ''
      : 'rounded border border-slate-300 px-3 py-2'
  const fromParent = normalizeClass(props.class)
  return [base, fromParent].filter(Boolean).join(' ')
})

const mergedStyle = computed(() => {
  const fromAttrs = attrs.style
  if (props.variant !== 'bare') {
    return fromAttrs
  }
  const bare = {
    backgroundColor: '#262c2d',
    marginLeft: '0.35em',
    marginRight: '0.35em',
    paddingTop: '0',
    paddingBottom: '0',
    paddingLeft: '0.35rem',
    paddingRight: 'calc(1rem + 0.35rem)',
  } as Record<string, string>
  if (fromAttrs == null) {
    return bare
  }
  if (typeof fromAttrs === 'string') {
    return bare
  }
  return { ...(fromAttrs as Record<string, string>), ...bare }
})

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
    :class="rootClass"
    :data-sentence-input="props.variant === 'bare' ? '' : undefined"
    v-bind="{ ...attrs, class: undefined, style: undefined }"
    :style="mergedStyle"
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

<style scoped>
select[data-sentence-input] {
  display: inline-block !important;
  width: auto !important;
  min-width: 0;
  max-width: 100%;
  margin-top: 0 !important;
  margin-bottom: 0 !important;
  border-width: 0 !important;
  border-bottom-width: 1px !important;
  border-style: dotted !important;
  border-color: rgb(255 255 192 / 0.35) !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  outline: none !important;
  vertical-align: baseline;
  font: inherit;
  color: inherit !important;
  cursor: pointer;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12' fill='none'%3E%3Cpath d='M3 4.5L6 7.5L9 4.5' stroke='%23ffffc0' stroke-opacity='0.65' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.35rem center;
  background-size: 0.65em 0.65em;
  -webkit-appearance: none;
  appearance: none;
  color-scheme: dark;
}

select[data-sentence-input]:focus-visible {
  border-bottom-style: solid !important;
  border-bottom-color: rgb(255 255 192 / 0.8) !important;
  box-shadow: 0 1px 0 0 rgb(255 255 192 / 0.85) !important;
}

select[data-sentence-input] option {
  background-color: #262c2d;
  color: #ffffc0;
}
</style>

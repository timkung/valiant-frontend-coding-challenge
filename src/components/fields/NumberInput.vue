<script setup lang="ts">
import { Field } from 'vee-validate'
import { computed, nextTick, normalizeClass, useAttrs } from 'vue'

defineOptions({
  name: 'NumberInput',
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    /** Merged onto the native control (declare explicitly so it always applies in CE/shadow DOM). */
    class?: string | string[] | Record<string, boolean>
    name: string
    /** Optional bounds surfaced as `data-min` / `data-max` on the input. */
    min?: number
    max?: number
  }>(),
  { class: undefined, min: undefined, max: undefined }
)

const attrs = useAttrs()

const model = defineModel<string>({ default: '' })

const rootClass = computed(() => {
  const fromParent = normalizeClass(props.class)
  return fromParent || ''
})

/** Inline bg + horizontal margin so Chrome can’t lose the cascade inside shadow DOM. */
const mergedStyle = computed(() => {
  const fromAttrs = attrs.style
  const sentence = {
    backgroundColor: '#262c2d',
    marginLeft: '0.35em',
    marginRight: '0.35em',
    paddingTop: '0',
    paddingBottom: '0',
    paddingLeft: '0.35rem',
    paddingRight: '0.35rem',
  } as Record<string, string>
  if (fromAttrs == null) {
    return sentence
  }
  if (typeof fromAttrs === 'string') {
    return sentence
  }
  return { ...(fromAttrs as Record<string, string>), ...sentence }
})

function digitsOnly (raw: string): string {
  return raw.replace(/\D/g, '')
}

/**
 * Inserts only digits from the incoming edit; non-digits are dropped.
 * If `insert` is empty, we bail after preventDefault: applying `''` would delete the
 * current selection without adding digits (e.g. typing only letters over a range).
 */
function onBeforeInput (event: Event) {
  const ev = event as InputEvent
  if (ev.data === null || ev.data === '') {
    return
  }
  if (ev.inputType !== 'insertText' && ev.inputType !== 'insertReplacementText') {
    return
  }

  const insert = digitsOnly(ev.data)
  ev.preventDefault()

  if (insert === '') {
    return
  }

  const el = ev.target as HTMLInputElement
  const start = el.selectionStart ?? 0
  const end = el.selectionEnd ?? 0
  const v = model.value
  model.value = v.slice(0, start) + insert + v.slice(end)

  nextTick(() => {
    const pos = start + insert.length
    el.setSelectionRange(pos, pos)
  })
}

function onPaste (event: ClipboardEvent) {
  event.preventDefault()
  const el = event.target as HTMLInputElement
  const paste = digitsOnly(event.clipboardData?.getData('text/plain') ?? '')
  const start = el.selectionStart ?? 0
  const end = el.selectionEnd ?? 0
  const v = model.value
  model.value = v.slice(0, start) + paste + v.slice(end)
  nextTick(() => {
    const pos = start + paste.length
    el.setSelectionRange(pos, pos)
  })
}

/** Syncs model (drag-drop, autofill, etc.). */
function onInput (event: Event) {
  const el = event.target as HTMLInputElement
  model.value = digitsOnly(el.value)
}

function doValidate (value: any): boolean | string {
  const numValue = parseFloat(value)

  if (isNaN(numValue)) {
    return 'Invalid number'
  }

  if (props.min !== undefined && numValue < props.min) {
    return `Loan amount must be greater than ${props.min}`
  }

  if (props.max !== undefined && numValue > props.max) {
    return `Loan amount must be less than ${props.max}`
  }

  return true
}
</script>

<template>
  <Field
    autocomplete="off"
    :name="name"
    :class="rootClass"
    :rules="doValidate"
    :size="10"
    :style="mergedStyle"
    :value="model"
    v-bind="{ ...attrs, class: undefined, style: undefined }"
    data-sentence-input=""
    inputmode="numeric"
    pattern="[0-9]*"
    spellcheck="false"
    type="text"
    @beforeinput="onBeforeInput"
    @paste="onPaste"
    @input="onInput"
  />
</template>

<style scoped>
/* Co-located with the control so rules apply inside custom-element shadow roots. */
input[data-sentence-input] {
  display: inline-block !important;
  width: auto !important;
  min-width: 2.5ch;
  /* Same cap as `sentence-control--frequency` / `--term` in LoanCalculatorForm */
  max-width: min(100%, 14rem);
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
  -webkit-appearance: none;
  appearance: none;
}

input[data-sentence-input]::placeholder {
  color: rgb(255 255 192 / 0.4);
}

input[data-sentence-input]:-webkit-autofill,
input[data-sentence-input]:-webkit-autofill:hover,
input[data-sentence-input]:-webkit-autofill:focus {
  -webkit-text-fill-color: #ffffc0;
  caret-color: #ffffc0;
  -webkit-box-shadow: 0 0 0 1000px #262c2d inset;
  box-shadow: 0 0 0 1000px #262c2d inset;
  transition: background-color 999999s ease-out 0s;
}

input[data-sentence-input]:focus-visible {
  border-bottom-style: solid !important;
  border-bottom-color: rgb(255 255 192 / 0.8) !important;
  box-shadow:
    0 0 0 1000px #262c2d inset,
    0 1px 0 0 rgb(255 255 192 / 0.85) !important;
}
</style>

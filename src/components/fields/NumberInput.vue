<script setup lang="ts">
import { nextTick } from 'vue'

defineOptions({
  name: 'NumberInput',
  inheritAttrs: false,
})

const model = defineModel<string>({ default: '' })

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
</script>

<template>
  <input
    class="rounded border border-slate-300 px-3 py-2"
    type="text"
    inputmode="numeric"
    pattern="[0-9]*"
    spellcheck="false"
    v-bind="$attrs"
    autocomplete="off"
    :value="model"
    @beforeinput="onBeforeInput"
    @paste="onPaste"
    @input="onInput"
  >
</template>

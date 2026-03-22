<script setup lang="ts">
withDefaults(
  defineProps<{
    label?: string
    /** High-contrast spinner for dark backgrounds. */
    variant?: 'default' | 'on-dark'
  }>(),
  { label: undefined, variant: 'default' }
)
</script>

<template>
  <div
    class="flex flex-col items-center gap-3"
    role="status"
    aria-live="polite"
  >
    <div
      class="size-9 animate-spin rounded-full border-2"
      :class="
        variant === 'on-dark'
          ? 'border-calculator-fg/25 border-t-calculator-fg'
          : 'border-slate-200 border-t-slate-800'
      "
      aria-hidden="true"
    />
    <span
      class="text-sm"
      :class="variant === 'on-dark' ? 'text-calculator-fg' : 'text-slate-600'"
    >
      {{ label ?? 'Loading…' }}
    </span>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  label?: string
}>()
</script>

<template>
  <div
    class="flex flex-col items-center gap-3"
    role="status"
    aria-live="polite"
  >
    <div
      class="size-9 animate-spin rounded-full border-2 border-slate-200 border-t-slate-800"
      aria-hidden="true"
    />
    <span class="text-sm text-slate-600">
      {{ label ?? 'Loading…' }}
    </span>
  </div>
</template>

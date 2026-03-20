<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    frequencyLabel: string
    repaymentPerPeriod: number
    totalRepayment: number
    /** ISO 4217 currency code (required by `Intl` for currency style). */
    currency?: string
  }>(),
  { currency: 'AUD' }
)

const currencyFormatter = computed(() =>
  new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: props.currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
)

function formatAmount (value: number): string {
  return currencyFormatter.value.format(value)
}
</script>

<template>
  <div class="flex flex-col gap-6 rounded-lg border border-slate-200 bg-slate-50 p-6">
    <h2 class="text-lg font-semibold text-slate-900">
      Results
    </h2>
    <dl class="flex flex-col gap-4">
      <div class="flex flex-col gap-1">
        <dt class="text-sm text-slate-600">
          Repayment ({{ frequencyLabel }})
        </dt>
        <dd class="text-2xl font-semibold tabular-nums text-slate-900">
          {{ formatAmount(repaymentPerPeriod) }}
        </dd>
      </div>
      <div class="flex flex-col gap-1">
        <dt class="text-sm text-slate-600">
          Total repayment
        </dt>
        <dd class="text-xl font-semibold tabular-nums text-slate-900">
          {{ formatAmount(totalRepayment) }}
        </dd>
      </div>
    </dl>
  </div>
</template>

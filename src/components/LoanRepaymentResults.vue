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
  <div class="flex min-h-0 flex-col gap-6">
    <h2 class="font-heading text-h2 font-normal tracking-tight text-results-fg">
      Repayment details
    </h2>
    <div
      class="rounded-[20px] bg-results-inner p-6 shadow-[6px_4px_17px_#00000040] ring-1 ring-results-fg/10"
    >
      <dl class="flex flex-col gap-5 text-results-fg">
        <div class="flex flex-col gap-1">
          <dt class="text-h4 font-medium">
            Repayment ({{ frequencyLabel }})
          </dt>
          <dd class="text-h3 font-semibold tabular-nums">
            {{ formatAmount(repaymentPerPeriod) }}
          </dd>
        </div>
        <div class="flex flex-col gap-1">
          <dt class="text-h4 font-medium">
            Total repayment
          </dt>
          <dd class="text-h3 font-semibold tabular-nums">
            {{ formatAmount(totalRepayment) }}
          </dd>
        </div>
      </dl>
    </div>
  </div>
</template>

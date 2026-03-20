<script setup lang="ts">
import { useForm } from 'vee-validate'
import { computed, ref } from 'vue'

import AppLoadingSpinner from '@/components/common/AppLoadingSpinner.vue'
import NumberInput from '@/components/fields/NumberInput.vue'
import SelectInput from '@/components/fields/SelectInput.vue'
import LoanRepaymentResults from '@/components/LoanRepaymentResults.vue'
import { useLoanPurposesQuery } from '@/queries/useLoanPurposesQuery'
import { useRequestedRepaymentPeriodsQuery } from '@/queries/useRequestedRepaymentPeriodsQuery'
import { useRequestedTermMonthsQuery } from '@/queries/useRequestedTermMonthsQuery'
import { computeLoanRepayment } from '@/utils/computeLoanRepayment'
import { ceilToDollars } from '@/utils/money'

type LoanCalculatorFormValues = {
  loanAmount: string
  loanPurpose: string
  repaymentFrequency: number | ''
  loanTermMonths: number | ''
}

type RepaymentResultsState = {
  hasResults: boolean
  repaymentPerPeriod: number
  totalRepayment: number
  frequencyLabel: string
}

// queries to retrieve loan options
const loanPurposesQuery = useLoanPurposesQuery()
const repaymentPeriodsQuery = useRequestedRepaymentPeriodsQuery()
const termMonthsQuery = useRequestedTermMonthsQuery()

// check if any of the queries are loading
const isOptionsLoading = computed(
  () =>
    loanPurposesQuery.isPending.value ||
    repaymentPeriodsQuery.isPending.value ||
    termMonthsQuery.isPending.value
)

// extract the options from the queries
const loanPurposeOptions = computed(() => loanPurposesQuery.data.value ?? [])
const repaymentFrequencyOptions = computed(() => repaymentPeriodsQuery.data.value ?? [])
const loanTermOptions = computed(() => termMonthsQuery.data.value ?? [])

/** purpose `value` → `annualRate` (rebuilt when options load / change). */
const purposeAnnualRateByValue = computed(() => {
  const map: Record<string, number> = {}
  for (const o of loanPurposeOptions.value) {
    map[o.value] = o.annualRate
  }
  return map
})

/** repayment frequency `value` (payments per year) → display label (lowercase). */
const frequencyLabelByPaymentsPerYear = computed(() => {
  const map: Record<number, string> = {}
  for (const o of repaymentFrequencyOptions.value) {
    map[o.value] = o.label.toLowerCase()
  }
  return map
})

const { defineField } = useForm<LoanCalculatorFormValues>({
  initialValues: {
    loanAmount: '',
    loanPurpose: '',
    repaymentFrequency: '',
    loanTermMonths: '',
  },
})

// One `defineField` per key keeps VeeValidate’s field-level typing and bindings.
const [loanAmount] = defineField('loanAmount')
const [loanPurpose] = defineField('loanPurpose')
const [repaymentFrequency] = defineField('repaymentFrequency')
const [loanTermMonths] = defineField('loanTermMonths')

const repaymentResults = ref<RepaymentResultsState>(emptyRepaymentResults())

function emptyRepaymentResults (): RepaymentResultsState {
  return {
    hasResults: false,
    repaymentPerPeriod: 0,
    totalRepayment: 0,
    frequencyLabel: '',
  }
}

function parsePrincipal (raw: string): number | null {
  const n = Number.parseFloat(raw)
  return Number.isFinite(n) && raw !== '' ? n : null
}

function runCalculation () {
  if (isOptionsLoading.value) {
    return
  }

  const principal = parsePrincipal(loanAmount.value)
  const annualRate = purposeAnnualRateByValue.value[loanPurpose.value]
  const paymentsPerYear = repaymentFrequency.value
  const termMonths = loanTermMonths.value

  // if any of the values are missing, clear the results
  if (
    principal === null ||
    annualRate === undefined ||
    paymentsPerYear === '' ||
    termMonths === ''
  ) {
    repaymentResults.value = emptyRepaymentResults()
    return
  }

  // compute the repayment
  const result = computeLoanRepayment({
    principal,
    annualRate,
    paymentsPerYear,
    termMonths,
  })

  if (!result) {
    repaymentResults.value = emptyRepaymentResults()
    return
  }

  const repaymentRounded = ceilToDollars(result.repaymentPerPeriod)
  repaymentResults.value = {
    hasResults: true,
    repaymentPerPeriod: repaymentRounded,
    totalRepayment: ceilToDollars(repaymentRounded * result.numberOfPayments),
    frequencyLabel:
      frequencyLabelByPaymentsPerYear.value[paymentsPerYear] ?? 'period',
  }
}
</script>

<template>
  <div class="grid gap-8 md:grid-cols-2 md:gap-10">
    <div class="relative min-h-[20rem] min-w-0">
      <Transition
        enter-active-class="transition-opacity duration-200"
        leave-active-class="transition-opacity duration-200"
        enter-from-class="opacity-0"
        leave-to-class="opacity-0"
      >
        <div
          v-if="isOptionsLoading"
          key="loading"
          class="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-white/90 backdrop-blur-[1px]"
        >
          <AppLoadingSpinner label="Loading loan options…" />
        </div>
      </Transition>

      <div
        class="flex flex-col gap-4"
        :class="{ 'pointer-events-none opacity-50': isOptionsLoading }"
      >
        <label class="flex flex-col gap-1">
          <span class="text-sm font-medium">Loan amount</span>
          <NumberInput
            v-model="loanAmount"
            name="loanAmount"
            @blur="runCalculation"
          />
        </label>

        <label class="flex flex-col gap-1">
          <span class="text-sm font-medium">Loan purpose</span>
          <SelectInput
            v-model="loanPurpose"
            name="loanPurpose"
            :options="loanPurposeOptions"
            placeholder="Select a purpose"
            @change="runCalculation"
          />
        </label>

        <label class="flex flex-col gap-1">
          <span class="text-sm font-medium">Repayment frequency</span>
          <SelectInput
            v-model="repaymentFrequency"
            name="repaymentFrequency"
            :options="repaymentFrequencyOptions"
            placeholder="Select a frequency"
            value-as-number
            @change="runCalculation"
          />
        </label>

        <label class="flex flex-col gap-1">
          <span class="text-sm font-medium">Loan term</span>
          <SelectInput
            v-model="loanTermMonths"
            name="loanTermMonths"
            :options="loanTermOptions"
            placeholder="Select a term"
            value-as-number
            @change="runCalculation"
          />
        </label>
      </div>
    </div>

    <div class="min-w-0">
      <LoanRepaymentResults
        v-if="repaymentResults.hasResults"
        :frequency-label="repaymentResults.frequencyLabel"
        :repayment-per-period="repaymentResults.repaymentPerPeriod"
        :total-repayment="repaymentResults.totalRepayment"
      />
      <div
        v-else
        class="flex h-full min-h-[12rem] items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/80 p-6 text-center text-sm text-slate-500"
      >
        Enter an amount and choices, then tab out or change a field to see repayments.
      </div>
    </div>
  </div>
</template>

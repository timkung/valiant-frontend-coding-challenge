<script setup lang="ts">
import { computed, ref } from 'vue'
import { useForm } from 'vee-validate'

import type { LoanPurposeOptionResponse } from '@/api/types/loanOptions'
import AppLoadingSpinner from '@/components/AppLoadingSpinner.vue'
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

const loanPurposesQuery = useLoanPurposesQuery()
const repaymentPeriodsQuery = useRequestedRepaymentPeriodsQuery()
const termMonthsQuery = useRequestedTermMonthsQuery()

const isOptionsLoading = computed(
  () =>
    loanPurposesQuery.isPending.value ||
    repaymentPeriodsQuery.isPending.value ||
    termMonthsQuery.isPending.value
)

const loanPurposeOptions = computed(() => loanPurposesQuery.data.value ?? [])
const repaymentFrequencyOptions = computed(() => repaymentPeriodsQuery.data.value ?? [])
const loanTermOptions = computed(() => termMonthsQuery.data.value ?? [])

function parsePrincipal (raw: string): number | null {
  const normalized = raw.replace(/[\s,]/g, '')
  const n = Number.parseFloat(normalized)
  return Number.isFinite(n) ? n : null
}

function purposeAnnualRate (
  purposeValue: string,
  purposes: LoanPurposeOptionResponse[]
): number | null {
  const opt = purposes.find((o) => o.value === purposeValue)
  return opt ? opt.annualRate : null
}

function frequencyLabel (
  paymentsPerYear: number,
  options: Array<{ label: string; value: number }>
): string {
  const opt = options.find((o) => o.value === paymentsPerYear)
  return opt ? opt.label.toLowerCase() : 'period'
}

const { defineField, handleSubmit, isSubmitting } = useForm<LoanCalculatorFormValues>({
  initialValues: {
    loanAmount: '',
    loanPurpose: '',
    repaymentFrequency: '',
    loanTermMonths: '',
  },
})

const [loanAmount] = defineField('loanAmount')
const [loanPurpose] = defineField('loanPurpose')
const [repaymentFrequency] = defineField('repaymentFrequency')
const [loanTermMonths] = defineField('loanTermMonths')

const repaymentPerPeriod = ref(0)
const totalRepayment = ref(0)
const resultsFrequencyLabel = ref('')
const hasResults = ref(false)

const onSubmit = handleSubmit((values: LoanCalculatorFormValues) => {
  const purposes = loanPurposeOptions.value
  const freqOptions = repaymentFrequencyOptions.value

  const principal = parsePrincipal(values.loanAmount)
  const annualRate = purposeAnnualRate(values.loanPurpose, purposes)
  const paymentsPerYear = values.repaymentFrequency
  const termMonths = values.loanTermMonths

  if (
    principal === null ||
    annualRate === null ||
    paymentsPerYear === '' ||
    termMonths === ''
  ) {
    hasResults.value = false
    return
  }

  const result = computeLoanRepayment({
    principal,
    annualRate,
    paymentsPerYear,
    termMonths,
  })

  if (!result) {
    hasResults.value = false
    return
  }

  const repaymentRounded = ceilToDollars(result.repaymentPerPeriod)
  repaymentPerPeriod.value = repaymentRounded
  totalRepayment.value = ceilToDollars(repaymentRounded * result.numberOfPayments)
  resultsFrequencyLabel.value = frequencyLabel(paymentsPerYear, freqOptions)
  hasResults.value = true
})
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

      <form
        class="flex flex-col gap-4"
        :class="{ 'pointer-events-none opacity-50': isOptionsLoading }"
        @submit="onSubmit"
      >
        <label class="flex flex-col gap-1">
          <span class="text-sm font-medium">Loan amount</span>
          <input
            v-model="loanAmount"
            name="loanAmount"
            type="text"
            inputmode="decimal"
            autocomplete="off"
            class="rounded border border-slate-300 px-3 py-2"
          >
        </label>

        <label class="flex flex-col gap-1">
          <span class="text-sm font-medium">Loan purpose</span>
          <select
            v-model="loanPurpose"
            name="loanPurpose"
            class="rounded border border-slate-300 px-3 py-2"
          >
            <option
              disabled
              value=""
            >
              Select a purpose
            </option>
            <option
              v-for="option in loanPurposeOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </option>
          </select>
        </label>

        <label class="flex flex-col gap-1">
          <span class="text-sm font-medium">Repayment frequency</span>
          <select
            v-model.number="repaymentFrequency"
            name="repaymentFrequency"
            class="rounded border border-slate-300 px-3 py-2"
          >
            <option
              disabled
              value=""
            >
              Select a frequency
            </option>
            <option
              v-for="option in repaymentFrequencyOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </option>
          </select>
        </label>

        <label class="flex flex-col gap-1">
          <span class="text-sm font-medium">Loan term</span>
          <select
            v-model.number="loanTermMonths"
            name="loanTermMonths"
            class="rounded border border-slate-300 px-3 py-2"
          >
            <option
              disabled
              value=""
            >
              Select a term
            </option>
            <option
              v-for="option in loanTermOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </option>
          </select>
        </label>

        <div class="pt-2">
          <button
            type="submit"
            class="rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-50"
            :disabled="isSubmitting || isOptionsLoading"
          >
            Calculate
          </button>
        </div>
      </form>
    </div>

    <div class="min-w-0">
      <LoanRepaymentResults
        v-if="hasResults"
        :frequency-label="resultsFrequencyLabel"
        :repayment-per-period="repaymentPerPeriod"
        :total-repayment="totalRepayment"
      />
      <div
        v-else
        class="flex h-full min-h-[12rem] items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/80 p-6 text-center text-sm text-slate-500"
      >
        Enter details and press Calculate to see repayments.
      </div>
    </div>
  </div>
</template>

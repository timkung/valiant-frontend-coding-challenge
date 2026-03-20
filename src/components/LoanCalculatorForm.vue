<script setup lang="ts">
import { ref } from 'vue'
import { useForm } from 'vee-validate'

import LoanRepaymentResults from '@/components/LoanRepaymentResults.vue'
import { computeLoanRepayment } from '@/utils/computeLoanRepayment'
import { ceilToDollars } from '@/utils/money'

type SelectOption<TValue extends string | number> = {
  label: string
  value: TValue
}

type LoanPurposeOption = SelectOption<string> & {
  annualRate: number
}

type LoanCalculatorFormValues = {
  loanAmount: string
  loanPurpose: string
  repaymentFrequency: number | ''
  loanTermMonths: number | ''
}

const loanPurposeOptions: LoanPurposeOption[] = [
  { label: 'Day-to-day capital', value: 'general', annualRate: 0.1 },
  { label: 'Vehicle or transport', value: 'vehicle', annualRate: 0.045 },
  { label: 'Financing a property', value: 'property', annualRate: 0.029 },
]

const repaymentFrequencyOptions: Array<SelectOption<number>> = [
  { label: 'Weekly', value: 52 },
  { label: 'Fortnightly', value: 26 },
  { label: 'Monthly', value: 12 },
]

const loanTermOptions: Array<SelectOption<number>> = [
  { label: '6 months', value: 6 },
  { label: '12 months', value: 12 },
  { label: '2 years', value: 24 },
  { label: '3 years', value: 36 },
  { label: '5 years', value: 60 },
  { label: '10 years', value: 120 },
  { label: '20 years', value: 240 },
]

function parsePrincipal (raw: string): number | null {
  const normalized = raw.replace(/[\s,]/g, '')
  const n = Number.parseFloat(normalized)
  return Number.isFinite(n) ? n : null
}

function purposeAnnualRate (purposeValue: string): number | null {
  const opt = loanPurposeOptions.find((o) => o.value === purposeValue)
  return opt ? opt.annualRate : null
}

function frequencyLabel (paymentsPerYear: number): string {
  const opt = repaymentFrequencyOptions.find((o) => o.value === paymentsPerYear)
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
  const principal = parsePrincipal(values.loanAmount)
  const annualRate = purposeAnnualRate(values.loanPurpose)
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
  resultsFrequencyLabel.value = frequencyLabel(paymentsPerYear)
  hasResults.value = true
})
</script>

<template>
  <div class="grid gap-8 md:grid-cols-2 md:gap-10">
    <form
      class="min-w-0"
      @submit="onSubmit"
    >
      <div class="flex flex-col gap-4">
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
            :disabled="isSubmitting"
          >
            Calculate
          </button>
        </div>
      </div>
    </form>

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

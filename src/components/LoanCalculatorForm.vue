<script setup lang="ts">
import { ErrorMessage, useForm } from 'vee-validate'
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

const { defineField, errors } = useForm<LoanCalculatorFormValues>({
  initialValues: {
    loanAmount: '',
    loanPurpose: '',
    repaymentFrequency: '',
    loanTermMonths: '',
  },
})

const MIN_LOAN_AMOUNT = 1000
const MAX_LOAN_AMOUNT = 20000000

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
  <div
    class="grid min-h-dvh w-full grid-cols-1 grid-rows-[auto_1fr] items-stretch md:grid-cols-[3fr_2fr] md:grid-rows-1"
  >
    <!-- Calculator: full-width stripe -->
    <section
      class="calculator-panel relative flex min-w-0 flex-col bg-calculator-bg px-6 py-10 text-calculator-fg sm:px-10 md:min-h-dvh md:py-12 lg:px-14"
    >
      <h1
        class="mb-8 text-balance font-heading text-h1 font-normal tracking-tight text-calculator-fg"
      >
        Loan repayment calculator
      </h1>
      <div class="relative min-w-0 md:min-h-[20rem] md:flex-1">
        <Transition
          enter-active-class="transition-opacity duration-200"
          leave-active-class="transition-opacity duration-200"
          enter-from-class="opacity-0"
          leave-to-class="opacity-0"
        >
          <div
            v-if="isOptionsLoading"
            key="loading"
            class="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-[#262c2d]/[0.92] backdrop-blur-[2px]"
          >
            <AppLoadingSpinner
              label="Loading loan options…"
              variant="on-dark"
            />
          </div>
        </Transition>

        <fieldset
          class="sentence-fields m-0 min-w-0 border-0 p-0"
          :class="{ 'pointer-events-none opacity-50': isOptionsLoading }"
        >
          <legend class="sr-only">
            Loan amount, purpose, repayment frequency, and loan term
          </legend>
          <div
            class="sentence m-0 min-w-0 max-w-4xl text-pretty text-3xl leading-relaxed text-calculator-fg md:text-4xl md:leading-relaxed"
            role="paragraph"
          >
            <span class="sentence-line">
              <span class="sentence-chunk">
                <span class="whitespace-nowrap">I need</span>
                <NumberInput
                  v-model="loanAmount"
                  name="loanAmount"
                  class="sentence-control sentence-control--amount"
                  placeholder="amount"
                  aria-label="Loan amount"
                  autocomplete="off"
                  :min="MIN_LOAN_AMOUNT"
                  :max="MAX_LOAN_AMOUNT"
                  @blur="runCalculation"
                />
              </span>
              <span class="sentence-chunk">
                <span>for</span>
                <SelectInput
                  v-model="loanPurpose"
                  name="loanPurpose"
                  class="sentence-control sentence-control--purpose"
                  :options="loanPurposeOptions"
                  placeholder="…"
                  aria-label="Loan purpose"
                  @change="runCalculation"
                />
              </span>
            </span>
            <span class="sentence-line">
              <span class="sentence-chunk">
                <span class="whitespace-nowrap">repaid</span>
                <SelectInput
                  v-model="repaymentFrequency"
                  name="repaymentFrequency"
                  class="sentence-control sentence-control--frequency"
                  :options="repaymentFrequencyOptions"
                  placeholder="…"
                  value-as-number
                  aria-label="Repayment frequency"
                  @change="runCalculation"
                />
              </span>
              <span class="sentence-chunk">
                <span>over</span>
                <SelectInput
                  v-model="loanTermMonths"
                  name="loanTermMonths"
                  class="sentence-control sentence-control--term"
                  :options="loanTermOptions"
                  placeholder="…"
                  value-as-number
                  aria-label="Loan term"
                  @change="runCalculation"
                />
              </span>
            </span>
          </div>
        </fieldset>
      </div>
    </section>

    <!-- Results: full-width stripe -->
    <section
      class="flex min-h-0 flex-1 flex-col bg-results-bg px-6 py-10 text-results-fg sm:px-10 md:min-h-dvh md:flex-none md:py-12 lg:px-14"
    >
      <div
        class="flex min-h-0 flex-1 flex-col justify-start md:min-h-0 md:flex-1"
      >
        <LoanRepaymentResults
          v-if="repaymentResults.hasResults && !errors.loanAmount"
          :frequency-label="repaymentResults.frequencyLabel"
          :repayment-per-period="repaymentResults.repaymentPerPeriod"
          :total-repayment="repaymentResults.totalRepayment"
        />
        <div
          v-else
          class="flex min-h-[12rem] flex-1 flex-col items-start justify-start rounded-xl border border-dashed border-results-fg/25 bg-results-fg/[0.04] p-8 text-left text-sm leading-relaxed text-results-fg/75 md:items-center md:justify-center md:text-center"
        >
          <div v-if="errors.loanAmount">
            <ErrorMessage name="loanAmount" />
          </div>
          <p v-else>
            Complete the sentence on the left, then tab out or change a field to see repayments.
          </p>
        </div>
      </div>
    </section>
  </div>
</template>

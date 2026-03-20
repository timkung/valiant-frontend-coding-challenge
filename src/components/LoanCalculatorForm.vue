<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useForm } from 'vee-validate'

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

// util to clean up non-digits from the input
function digitsOnly (raw: string): string {
  return raw.replace(/\D/g, '')
}

/**
 * Inserts only digits from the incoming edit; non-digits are dropped.
 * If `insert` is empty, we bail after preventDefault: applying `''` would delete the
 * current selection without adding digits (e.g. typing only letters over a range).
 * Non-empty `ev.data` with `insert === ''` means there were no 0–9 characters to keep.
 */
function onLoanAmountBeforeInput (event: Event) {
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
  const v = loanAmount.value
  loanAmount.value = v.slice(0, start) + insert + v.slice(end)

  // uses nextTick + setSelectionRange so the caret ends after the inserted digits.
  nextTick(() => {
    const pos = start + insert.length
    el.setSelectionRange(pos, pos)
  })
}

/** Paste only digit characters; cursor position is preserved after insert. */
function onLoanAmountPaste (event: ClipboardEvent) {
  event.preventDefault()
  const el = event.target as HTMLInputElement

  // extract the digits from the clipboard data
  const paste = digitsOnly(event.clipboardData?.getData('text/plain') ?? '')

  // get selection range to preserve the cursor position
  const start = el.selectionStart ?? 0
  const end = el.selectionEnd ?? 0
  const v = loanAmount.value
  loanAmount.value = v.slice(0, start) + paste + v.slice(end)

  // uses nextTick + setSelectionRange so the caret ends after the inserted digits.
  nextTick(() => {
    const pos = start + paste.length
    el.setSelectionRange(pos, pos)
  })
}

/** Syncs model after allowed input (also covers drag-drop, autofill, etc.). */
function onLoanAmountInput (event: Event) {
  const el = event.target as HTMLInputElement
  loanAmount.value = digitsOnly(el.value)
}

function parsePrincipal (raw: string): number | null {
  const n = Number.parseFloat(raw)
  return Number.isFinite(n) && raw !== '' ? n : null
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
  const annualRate = purposeAnnualRateByValue.value[values.loanPurpose]
  const paymentsPerYear = values.repaymentFrequency
  const termMonths = values.loanTermMonths

  if (
    principal === null ||
    annualRate === undefined ||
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
  resultsFrequencyLabel.value =
    frequencyLabelByPaymentsPerYear.value[paymentsPerYear] ?? 'period'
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
            :value="loanAmount"
            name="loanAmount"
            type="text"
            inputmode="numeric"
            pattern="[0-9]*"
            autocomplete="off"
            class="rounded border border-slate-300 px-3 py-2"
            @beforeinput="onLoanAmountBeforeInput"
            @paste="onLoanAmountPaste"
            @input="onLoanAmountInput"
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

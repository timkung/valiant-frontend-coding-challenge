<script setup lang="ts">
import { useForm } from 'vee-validate'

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

const onSubmit = handleSubmit((values: LoanCalculatorFormValues) => {
  // Intentionally minimal for now: this is just form-state wiring.
  // We'll wire calculations + integration in later iterations.
  // eslint-disable-next-line no-console
  console.log('LoanCalculatorForm submit', values)
})
</script>

<template>
  <form @submit="onSubmit">
    <div class="flex flex-col gap-4">
      <label class="flex flex-col gap-1">
        <span class="text-sm font-medium">Loan amount</span>
        <input
          v-model="loanAmount"
          name="loanAmount"
          type="text"
          inputmode="decimal"
          autocomplete="off"
          class="rounded border px-3 py-2"
        />
      </label>

      <label class="flex flex-col gap-1">
        <span class="text-sm font-medium">Loan purpose</span>
        <select
          v-model="loanPurpose"
          name="loanPurpose"
          class="rounded border px-3 py-2"
        >
          <option disabled value="">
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
          class="rounded border px-3 py-2"
        >
          <option disabled value="">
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
          class="rounded border px-3 py-2"
        >
          <option disabled value="">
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
</template>

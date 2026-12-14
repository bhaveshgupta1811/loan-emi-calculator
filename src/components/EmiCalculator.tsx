import { useMemo, useState } from 'react'
import { AmortizationTable } from './AmortizationTable'
import { NumberField } from './NumberField'
import { ResultSummary } from './ResultSummary'
import { buildSchedule, calculateEmi } from '../lib/emi'
import {
  clampToField,
  describeRange,
  describeValue,
  fieldBounds,
  hasErrors,
  tenureFieldFor,
  toNumber,
  toTenureMonths,
  validateLoanForm,
  type FieldName,
  type TenureUnit,
} from '../lib/validation'

export type LoanFormValues = {
  amount: string
  rate: string
  tenure: string
  tenureUnit: TenureUnit
}

type NumericField = 'amount' | 'rate' | 'tenure'

const DEFAULT_VALUES: LoanFormValues = {
  amount: '1000000',
  rate: '8.5',
  tenure: '20',
  tenureUnit: 'years',
}

const UNTOUCHED: Record<NumericField, boolean> = {
  amount: false,
  rate: false,
  tenure: false,
}

type EmiCalculatorProps = {
  defaultValues?: Partial<LoanFormValues>
  className?: string
}

export function EmiCalculator({ defaultValues, className }: EmiCalculatorProps) {
  const [values, setValues] = useState<LoanFormValues>({ ...DEFAULT_VALUES, ...defaultValues })
  const [touched, setTouched] = useState<Record<NumericField, boolean>>(UNTOUCHED)

  const errors = validateLoanForm(values)

  const isValid = !hasErrors(errors)
  const principal = toNumber(values.amount)
  const annualRatePct = toNumber(values.rate)
  const tenureMonths = toTenureMonths(values.tenure, values.tenureUnit)

  const result = isValid ? calculateEmi({ principal, annualRatePct, tenureMonths }) : null

  const schedule = useMemo(
    () => (isValid ? buildSchedule({ principal, annualRatePct, tenureMonths }) : []),
    [isValid, principal, annualRatePct, tenureMonths],
  )

  const setField = (field: NumericField) => (value: string) => {
    setValues((previous) => ({ ...previous, [field]: value }))
  }

  const markTouched = (field: NumericField) => () => {
    setTouched((previous) => ({ ...previous, [field]: true }))
  }

  const setTenureUnit = (tenureUnit: TenureUnit) => {
    setValues((previous) => {
      if (previous.tenureUnit === tenureUnit) return previous

      const current = toNumber(previous.tenure)
      if (!Number.isFinite(current)) {
        return { ...previous, tenureUnit }
      }

      const converted = tenureUnit === 'months' ? current * 12 : current / 12
      return { ...previous, tenureUnit, tenure: String(Math.round(converted * 100) / 100) }
    })
  }

  const errorFor = (field: NumericField) => (touched[field] ? errors[field] : null)

  const rangeFor = (field: FieldName, rawValue: string) => {
    const sliderValue = clampToField(field, toNumber(rawValue))
    return {
      ...fieldBounds(field),
      sliderValue,
      valueText: describeValue(field, sliderValue),
    }
  }

  return (
    <section className={['calculator', className].filter(Boolean).join(' ')}>
      <form className="calculator__form" onSubmit={(event) => event.preventDefault()} noValidate>
        <NumberField
          id="loan-amount"
          label="Loan amount"
          prefix="₹"
          placeholder="10,00,000"
          hint={describeRange('amount')}
          value={values.amount}
          error={errorFor('amount')}
          range={rangeFor('amount', values.amount)}
          onChange={setField('amount')}
          onBlur={markTouched('amount')}
        />

        <NumberField
          id="interest-rate"
          label="Interest rate"
          suffix="% p.a."
          placeholder="8.5"
          hint={describeRange('rate')}
          value={values.rate}
          error={errorFor('rate')}
          range={rangeFor('rate', values.rate)}
          onChange={setField('rate')}
          onBlur={markTouched('rate')}
        />

        <div className="calculator__tenure">
          <NumberField
            id="loan-tenure"
            label="Loan tenure"
            suffix={values.tenureUnit === 'years' ? 'yrs' : 'mo'}
            placeholder="20"
            hint={describeRange(tenureFieldFor(values.tenureUnit))}
            value={values.tenure}
            error={errorFor('tenure')}
            range={rangeFor(tenureFieldFor(values.tenureUnit), values.tenure)}
            onChange={setField('tenure')}
            onBlur={markTouched('tenure')}
          />
          <TenureUnitToggle value={values.tenureUnit} onChange={setTenureUnit} />
        </div>
      </form>

      <div className="calculator__results">
        <div aria-live="polite">
          {result ? (
            <ResultSummary result={result} principal={principal} tenureMonths={tenureMonths} />
          ) : (
            <p className="results__empty">
              Fill in all three fields to see your monthly EMI and total interest.
            </p>
          )}
        </div>

        {result ? <AmortizationTable rows={schedule} /> : null}
      </div>
    </section>
  )
}

const TENURE_UNITS: { value: TenureUnit; label: string }[] = [
  { value: 'years', label: 'Years' },
  { value: 'months', label: 'Months' },
]

function TenureUnitToggle({
  value,
  onChange,
}: {
  value: TenureUnit
  onChange: (unit: TenureUnit) => void
}) {
  return (
    <fieldset className="toggle">
      <legend className="toggle__legend">Measured in</legend>
      <div className="toggle__options">
        {TENURE_UNITS.map((unit) => (
          <label
            key={unit.value}
            className={`toggle__option${value === unit.value ? ' toggle__option--active' : ''}`}
          >
            <input
              className="toggle__radio"
              type="radio"
              name="tenure-unit"
              value={unit.value}
              checked={value === unit.value}
              onChange={() => onChange(unit.value)}
            />
            {unit.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

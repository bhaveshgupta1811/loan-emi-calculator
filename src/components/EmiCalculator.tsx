import { useState } from 'react'
import { NumberField } from './NumberField'

export type TenureUnit = 'months' | 'years'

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

type EmiCalculatorProps = {
  defaultValues?: Partial<LoanFormValues>
  className?: string
}

export function EmiCalculator({ defaultValues, className }: EmiCalculatorProps) {
  const [values, setValues] = useState<LoanFormValues>({ ...DEFAULT_VALUES, ...defaultValues })

  const setField = (field: NumericField) => (value: string) => {
    setValues((previous) => ({ ...previous, [field]: value }))
  }

  const setTenureUnit = (tenureUnit: TenureUnit) => {
    setValues((previous) => ({ ...previous, tenureUnit }))
  }

  return (
    <section className={['calculator', className].filter(Boolean).join(' ')}>
      <form className="calculator__form" onSubmit={(event) => event.preventDefault()} noValidate>
        <NumberField
          id="loan-amount"
          label="Loan amount"
          prefix="₹"
          placeholder="10,00,000"
          value={values.amount}
          onChange={setField('amount')}
        />

        <NumberField
          id="interest-rate"
          label="Interest rate"
          suffix="% p.a."
          placeholder="8.5"
          value={values.rate}
          onChange={setField('rate')}
        />

        <div className="calculator__tenure">
          <NumberField
            id="loan-tenure"
            label="Loan tenure"
            suffix={values.tenureUnit === 'years' ? 'yrs' : 'mo'}
            placeholder="20"
            value={values.tenure}
            onChange={setField('tenure')}
          />
          <TenureUnitToggle value={values.tenureUnit} onChange={setTenureUnit} />
        </div>
      </form>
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

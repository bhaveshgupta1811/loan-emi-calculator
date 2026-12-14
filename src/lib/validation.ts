import { formatCurrencyWhole } from './format'

export type TenureUnit = 'months' | 'years'

export type FieldName = 'amount' | 'rate' | 'tenureYears' | 'tenureMonths'

export type LoanFieldErrors = {
  amount: string | null
  rate: string | null
  tenure: string | null
}

type FieldRule = {
  label: string
  min: number
  max: number
  step: number
  integer: boolean
  describe: (value: number) => string
}

const FIELD_RULES: Record<FieldName, FieldRule> = {
  amount: {
    label: 'Loan amount',
    min: 1_000,
    max: 100_000_000,
    step: 1_000,
    integer: false,
    describe: (value) => formatCurrencyWhole(value),
  },
  rate: {
    label: 'Interest rate',
    min: 0,
    max: 50,
    step: 0.1,
    integer: false,
    describe: (value) => `${value}%`,
  },
  tenureYears: {
    label: 'Loan tenure',
    min: 1,
    max: 30,
    step: 0.5,
    integer: false,
    describe: (value) => `${value} ${value === 1 ? 'year' : 'years'}`,
  },
  tenureMonths: {
    label: 'Loan tenure',
    min: 1,
    max: 360,
    step: 1,
    integer: true,
    describe: (value) => `${value} ${value === 1 ? 'month' : 'months'}`,
  },
}

const NUMERIC = /^-?(\d+\.?\d*|\.\d+)$/

export function toNumber(rawValue: string): number {
  const cleaned = rawValue.replace(/,/g, '').trim()
  return NUMERIC.test(cleaned) ? Number(cleaned) : Number.NaN
}

export function tenureFieldFor(unit: TenureUnit): FieldName {
  return unit === 'years' ? 'tenureYears' : 'tenureMonths'
}

export function describeRange(field: FieldName): string {
  const rule = FIELD_RULES[field]
  return `${rule.describe(rule.min)} to ${rule.describe(rule.max)}`
}

export function describeValue(field: FieldName, value: number): string {
  return FIELD_RULES[field].describe(value)
}

export function fieldBounds(field: FieldName): { min: number; max: number; step: number } {
  const { min, max, step } = FIELD_RULES[field]
  return { min, max, step }
}

export function clampToField(field: FieldName, value: number): number {
  const { min, max } = FIELD_RULES[field]
  if (!Number.isFinite(value)) return min
  return Math.min(Math.max(value, min), max)
}

export function validateField(field: FieldName, rawValue: string): string | null {
  const rule = FIELD_RULES[field]
  const cleaned = rawValue.replace(/,/g, '').trim()

  if (cleaned === '') {
    return `${rule.label} is required`
  }

  if (!NUMERIC.test(cleaned)) {
    return `${rule.label} must be a number`
  }

  const value = Number(cleaned)

  if (rule.integer && !Number.isInteger(value)) {
    return `${rule.label} must be a whole number of months`
  }

  if (value < rule.min) {
    return `${rule.label} must be at least ${rule.describe(rule.min)}`
  }

  if (value > rule.max) {
    return `${rule.label} cannot exceed ${rule.describe(rule.max)}`
  }

  return null
}

export function validateLoanForm(values: {
  amount: string
  rate: string
  tenure: string
  tenureUnit: TenureUnit
}): LoanFieldErrors {
  return {
    amount: validateField('amount', values.amount),
    rate: validateField('rate', values.rate),
    tenure: validateField(tenureFieldFor(values.tenureUnit), values.tenure),
  }
}

export function hasErrors(errors: LoanFieldErrors): boolean {
  return Object.values(errors).some((message) => message !== null)
}

export function toTenureMonths(tenure: string, unit: TenureUnit): number {
  const value = toNumber(tenure)
  return unit === 'years' ? Math.round(value * 12) : value
}

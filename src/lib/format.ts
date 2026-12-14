const RUPEES = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const RUPEES_WHOLE = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const LAKH = 100_000
const CRORE = 10_000_000

export function formatCurrency(value: number): string {
  return RUPEES.format(value)
}

export function formatCurrencyWhole(value: number): string {
  return RUPEES_WHOLE.format(value)
}

export function formatCompact(value: number): string {
  if (value >= CRORE) return `₹${trimZeros(value / CRORE)} Cr`
  if (value >= LAKH) return `₹${trimZeros(value / LAKH)} L`
  return RUPEES_WHOLE.format(value)
}

function trimZeros(value: number): string {
  return String(Math.round(value * 100) / 100)
}

export type LoanInput = {
  principal: number
  annualRatePct: number
  tenureMonths: number
}

export type EmiResult = {
  emi: number
  totalPayable: number
  totalInterest: number
}

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function monthlyRate(annualRatePct: number): number {
  return annualRatePct / 12 / 100
}

export function calculateEmi({ principal, annualRatePct, tenureMonths }: LoanInput): EmiResult {
  if (!Number.isFinite(principal) || principal <= 0) {
    throw new RangeError('principal must be a positive, finite number')
  }
  if (!Number.isInteger(tenureMonths) || tenureMonths <= 0) {
    throw new RangeError('tenureMonths must be a positive whole number')
  }
  if (!Number.isFinite(annualRatePct) || annualRatePct < 0) {
    throw new RangeError('annualRatePct must be zero or a positive, finite number')
  }

  const r = monthlyRate(annualRatePct)

  const isInterestFree = r === 0
  const growth = Math.pow(1 + r, tenureMonths)

  const emi = isInterestFree
    ? principal / tenureMonths
    : (principal * r * growth) / (growth - 1)

  const totalPayable = emi * tenureMonths

  return {
    emi: round2(emi),
    totalPayable: round2(totalPayable),
    totalInterest: round2(totalPayable - principal),
  }
}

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

export type ScheduleRow = {
  month: number
  openingBalance: number
  payment: number
  interestPaid: number
  principalPaid: number
  closingBalance: number
}

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function monthlyRate(annualRatePct: number): number {
  return annualRatePct / 12 / 100
}

function assertValidLoan({ principal, annualRatePct, tenureMonths }: LoanInput): void {
  if (!Number.isFinite(principal) || principal <= 0) {
    throw new RangeError('principal must be a positive, finite number')
  }
  if (!Number.isInteger(tenureMonths) || tenureMonths <= 0) {
    throw new RangeError('tenureMonths must be a positive whole number')
  }
  if (!Number.isFinite(annualRatePct) || annualRatePct < 0) {
    throw new RangeError('annualRatePct must be zero or a positive, finite number')
  }
}

function exactEmi({ principal, annualRatePct, tenureMonths }: LoanInput): number {
  const r = monthlyRate(annualRatePct)

  if (r === 0) {
    return principal / tenureMonths
  }

  const growth = Math.pow(1 + r, tenureMonths)
  return (principal * r * growth) / (growth - 1)
}

export function calculateEmi(input: LoanInput): EmiResult {
  assertValidLoan(input)

  const emi = exactEmi(input)
  const totalPayable = emi * input.tenureMonths

  return {
    emi: round2(emi),
    totalPayable: round2(totalPayable),
    totalInterest: round2(totalPayable - input.principal),
  }
}

export function buildSchedule(input: LoanInput): ScheduleRow[] {
  assertValidLoan(input)

  const emi = exactEmi(input)
  const rate = monthlyRate(input.annualRatePct)
  const rows: ScheduleRow[] = []

  let balance = input.principal

  for (let month = 1; month <= input.tenureMonths; month++) {
    const interest = balance * rate
    const isFinalMonth = month === input.tenureMonths

    const payment = isFinalMonth ? balance + interest : emi
    const principalPaid = payment - interest
    const closingBalance = balance - principalPaid

    rows.push({
      month,
      openingBalance: round2(balance),
      payment: round2(payment),
      interestPaid: round2(interest),
      principalPaid: round2(principalPaid),
      closingBalance: round2(closingBalance),
    })

    balance = closingBalance
  }

  return rows
}

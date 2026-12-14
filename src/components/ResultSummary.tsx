import type { EmiResult } from '../lib/emi'
import { formatCompact, formatCurrency, formatCurrencyWhole } from '../lib/format'

type ResultSummaryProps = {
  result: EmiResult
  principal: number
  tenureMonths: number
}

export function ResultSummary({ result, principal, tenureMonths }: ResultSummaryProps) {
  return (
    <div className="results">
      <div className="results__headline">
        <p className="results__label">Monthly EMI</p>
        <p className="results__emi">{formatCurrency(result.emi)}</p>
        <p className="results__caption">
          payable every month for {tenureMonths} {tenureMonths === 1 ? 'month' : 'months'}
        </p>
      </div>

      <dl className="results__grid">
        <div className="stat">
          <dt className="stat__label">Principal</dt>
          <dd className="stat__value">{formatCurrencyWhole(principal)}</dd>
        </div>

        <div className="stat">
          <dt className="stat__label">Total interest</dt>
          <dd className="stat__value stat__value--interest">
            {formatCurrencyWhole(result.totalInterest)}
            <span className="stat__aside">{formatCompact(result.totalInterest)}</span>
          </dd>
        </div>

        <div className="stat">
          <dt className="stat__label">Total payable</dt>
          <dd className="stat__value">{formatCurrencyWhole(result.totalPayable)}</dd>
        </div>
      </dl>
    </div>
  )
}

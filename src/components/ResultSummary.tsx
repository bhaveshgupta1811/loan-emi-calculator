import type { EmiResult } from '../lib/emi'
import { formatCompact, formatCurrency, formatCurrencyWhole } from '../lib/format'

type ResultSummaryProps = {
  result: EmiResult
  principal: number
  tenureMonths: number
}

export function ResultSummary({ result, principal, tenureMonths }: ResultSummaryProps) {
  const interestShare = (result.totalInterest / result.totalPayable) * 100
  const principalShare = 100 - interestShare

  const splitLabel =
    `Of the ${formatCurrencyWhole(result.totalPayable)} you repay, ` +
    `${formatCurrencyWhole(principal)} is principal (${Math.round(principalShare)}%) and ` +
    `${formatCurrencyWhole(result.totalInterest)} is interest (${Math.round(interestShare)}%).`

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
          <dt className="stat__label">
            <span className="stat__swatch stat__swatch--principal" aria-hidden="true" />
            Principal
          </dt>
          <dd className="stat__value">{formatCurrencyWhole(principal)}</dd>
        </div>

        <div className="stat">
          <dt className="stat__label">
            <span className="stat__swatch stat__swatch--interest" aria-hidden="true" />
            Total interest
          </dt>
          <dd className="stat__value">
            {formatCurrencyWhole(result.totalInterest)}
            <span className="stat__aside">{formatCompact(result.totalInterest)}</span>
          </dd>
        </div>

        <div className="stat">
          <dt className="stat__label">Total payable</dt>
          <dd className="stat__value">{formatCurrencyWhole(result.totalPayable)}</dd>
        </div>
      </dl>

      <figure className="split">
        <figcaption className="split__caption">
          Interest is {Math.round(interestShare)}% of everything you repay
        </figcaption>

        <div className="split__bar" role="img" aria-label={splitLabel}>
          <div
            className="split__segment split__segment--principal"
            style={{ width: `${principalShare}%` }}
          />
          {interestShare > 0 ? (
            <div
              className="split__segment split__segment--interest"
              style={{ width: `${interestShare}%` }}
            />
          ) : null}
        </div>
      </figure>
    </div>
  )
}

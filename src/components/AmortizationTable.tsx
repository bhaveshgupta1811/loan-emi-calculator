import { useState } from 'react'
import type { ScheduleRow } from '../lib/emi'
import { formatCurrency } from '../lib/format'

type AmortizationTableProps = {
  rows: ScheduleRow[]
}

export function AmortizationTable({ rows }: AmortizationTableProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <details className="schedule" onToggle={(event) => setIsOpen(event.currentTarget.open)}>
      <summary className="schedule__summary">
        <span className="schedule__title">Repayment schedule</span>
        <span className="schedule__count">{rows.length} instalments</span>
      </summary>

      <p className="schedule__note">
        Interest is charged on the reducing balance, so the interest share of each instalment
        falls as the loan is repaid. The final instalment settles whatever balance remains, so
        the loan closes at exactly zero.
      </p>

      <div className="schedule__scroll">
        <table className="schedule__table">
          <caption className="sr-only">Month-by-month loan repayment schedule</caption>

          <thead>
            <tr>
              <th scope="col">Month</th>
              <th scope="col">Opening</th>
              <th scope="col">Instalment</th>
              <th scope="col">Interest</th>
              <th scope="col">Principal</th>
              <th scope="col">Closing</th>
            </tr>
          </thead>

          <tbody>
            {isOpen
              ? rows.map((row) => (
                  <tr key={row.month}>
                    <th scope="row">{row.month}</th>
                    <td>{formatCurrency(row.openingBalance)}</td>
                    <td>{formatCurrency(row.payment)}</td>
                    <td>{formatCurrency(row.interestPaid)}</td>
                    <td>{formatCurrency(row.principalPaid)}</td>
                    <td>{formatCurrency(row.closingBalance)}</td>
                  </tr>
                ))
              : null}
          </tbody>
        </table>
      </div>
    </details>
  )
}

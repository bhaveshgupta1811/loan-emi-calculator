import { EmiCalculator } from './components/EmiCalculator'

export default function App() {
  return (
    <main className="page">
      <header className="page__header">
        <h1 className="page__title">Loan EMI Calculator</h1>
        <p className="page__subtitle">
          Work out your monthly instalment and the total interest you&rsquo;ll pay.
        </p>
      </header>

      <EmiCalculator />
    </main>
  )
}

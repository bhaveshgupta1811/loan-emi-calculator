# Loan EMI Calculator

A small loan EMI calculator built as a reusable React component. Enter an amount, an interest rate and a tenure to get the monthly instalment, the total interest, and a full repayment schedule.

Vite + React + TypeScript. Only `react` and `react-dom` at runtime — no UI kit, no chart library, no form library.

![The calculator showing a ₹10,00,000 loan at 8.5% over 20 years](docs/screenshot.png)

## Features

- **Monthly EMI, total interest and total payable**, recalculated live as you type
- **Slider and text input for every field** — drag for a ballpark, type for precision
- **Years / months tenure toggle** that converts the value instead of reinterpreting it
- **Per-field validation** with specific messages, shown after you leave a field
- **Indian number formatting** — `₹12,34,567` lakh/crore grouping, plus compact forms like `₹10.83 L`
- **Principal vs interest bar** showing what share of your repayment is interest
- **Month-by-month schedule** — opening balance, instalment, interest, principal, closing balance
- **Handles 0% interest**, where the standard formula divides by zero
- Responsive, keyboard-operable, and screen-reader labelled

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
```

```bash
npm run build      # type-checks, then builds to dist/
npm run typecheck  # types only
npm run preview    # serve the production build
```

Needs Node 20.19+ (see `.nvmrc`).

## Formula

Reducing-balance method, as used by Indian lenders:

```
          P × r × (1 + r)ⁿ
  EMI = ────────────────────
            (1 + r)ⁿ − 1
```

`P` = principal · `r` = monthly rate (`annual ÷ 12 ÷ 100`) · `n` = tenure in months.

Total payable is `EMI × n`; total interest is `total payable − P`.

## Validation

| Field | Rule |
| --- | --- |
| Loan amount | ₹1,000 to ₹10,00,00,000 |
| Interest rate | 0% to 50% per annum |
| Tenure | 1–30 years, or 1–360 whole months |

Commas (`10,00,000`) and partial decimals (`8.`) are accepted. Results stay hidden until all three fields are valid.

## Structure

```
src/
├── lib/
│   ├── emi.ts           calculateEmi, buildSchedule — pure, imports nothing
│   ├── validation.ts    one rule table driving every limit
│   └── format.ts        en-IN currency formatting
├── components/
│   ├── EmiCalculator.tsx     owns form state; the reusable entry point
│   ├── NumberField.tsx       label + input + slider + inline error
│   ├── ResultSummary.tsx     EMI, totals, principal-vs-interest bar
│   └── AmortizationTable.tsx collapsible schedule
├── App.tsx              page shell
└── styles.css           design tokens and component styles
```

## Reuse

`EmiCalculator` is self-contained and needs no props:

```tsx
import { EmiCalculator } from './components/EmiCalculator'

<EmiCalculator defaultValues={{ amount: '2500000', rate: '9.25', tenure: '15', tenureUnit: 'years' }} />
```

## Not covered

Monthly compounding only; no prepayment, processing fees or floating-rate resets. No automated tests.

# Loan EMI Calculator

A small loan EMI calculator built as a reusable React component. Enter a loan amount, an interest rate and a tenure, and it returns the monthly instalment, the total interest, and a full month-by-month repayment schedule.

Built with Vite, React and TypeScript. No UI kit, no chart library, no form library — the only runtime dependencies are `react` and `react-dom`.

![The calculator showing a ₹10,00,000 loan at 8.5% over 20 years](docs/screenshot.png)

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

Requires Node 20.19 or newer (see `.nvmrc`).

## The formula

Indian lenders use the **reducing-balance** method: interest each month is charged on the balance still outstanding, so the interest share of each instalment falls as the loan is repaid, while the instalment itself stays constant.

```
            P × r × (1 + r)ⁿ
   EMI =  ────────────────────
             (1 + r)ⁿ − 1
```

| Symbol | Meaning |
| --- | --- |
| `P` | Principal — the amount borrowed |
| `r` | Monthly interest rate — `annual rate ÷ 12 ÷ 100` |
| `n` | Tenure in months |

Total payable is `EMI × n`, and total interest is `total payable − P`.

## Validation rules

| Field | Rule |
| --- | --- |
| Loan amount | Required, numeric, ₹1,000 to ₹10,00,00,000 |
| Interest rate | Required, numeric, 0% to 50% per annum |
| Tenure | Required, 1 to 30 years, or 1 to 360 whole months |

Errors are specific rather than generic — `"Loan amount must be at least ₹1,000"`, not `"Invalid input"` — and appear only after a field has been blurred, so nothing turns red while you are still typing the first character. Results are hidden until all three fields are valid.

Commas are accepted (`10,00,000` is fine) and so are partial decimals (`8.` on the way to `8.5`). Negative numbers parse and then fail the minimum, so you get the useful message rather than "must be a number".

## Design notes

These are the judgement calls in the code that aren't obvious from reading it.

**Interest-free loans need their own branch.** At `r = 0` the denominator `(1 + r)ⁿ − 1` is also zero, so the standard formula returns `NaN`. `exactEmi` short-circuits to `principal ÷ n`. This is the most common bug in EMI calculators and costs three lines to avoid.

**Rounding never feeds back into the model.** `buildSchedule` carries the running balance at full precision and rounds only when writing each row for display. An earlier version rounded the balance on every iteration, which looked harmless — it was off by two paise on a normal loan. On a ₹10 crore loan at 50% over 360 months it was off by **₹2.44 lakh**. At that rate the instalment exceeds the monthly interest by only ₹1.72, so the balance barely amortises and a half-paisa error compounds at 4.17% a month for 360 months, amplifying roughly two-million-fold. Both the summary and the schedule now derive from one private `exactEmi`, so the table always describes the same loan as the headline.

**The inputs are `type="text"`, not `type="number"`.** Number inputs report `value` as an empty string whenever their content is momentarily invalid, so typing `8.5` passes through `"8."` and the field gets wiped. They also let the scroll wheel silently change the value while the page scrolls. `inputMode="decimal"` still gives mobile users the numeric keypad.

**Form state is three strings, not three numbers.** Parsing is deferred to the validation boundary so a half-typed `"12."` or a leading zero survives until the user is done.

**Every limit is declared exactly once.** The `FIELD_RULES` table in `src/lib/validation.ts` drives the error messages, the hint text under each field, the slider bounds, and the slider's screen-reader announcements. Each rule carries a `describe()` that renders a value in its own units, which is why a screen reader announces "₹10,00,000" rather than "1000000", and why the hints and the error copy can't drift apart.

**The calculation module is framework-free.** `src/lib/emi.ts` imports nothing — no React, no DOM, no formatting. It takes numbers and returns numbers, which keeps the part that must be *correct* separate from the part that must look good. Its guards throw rather than returning `NaN`, though in practice they never fire: validation is the single gate, and the component only calls `calculateEmi` once every field is valid.

**The colour pair was validated, not eyeballed.** Principal and interest use `#1b5e9c` and `#eb6834`, checked for colour-blind separation (ΔE 22.3 protan, 34.6 normal vision) and ≥3:1 contrast against the card. Percentage labels inside the bar were dropped because white on the orange measures 3.2:1, which fails for small text — the caption and the swatched stat tiles carry the numbers instead.

**The amount slider is deliberately coarse.** It spans the full validated ₹1,000–₹10,00,00,000 range, so dragging moves it in large jumps and the text input stays the precise control (arrow keys step by ₹1,000). The alternative — a slider covering a narrower "practical" range — would give one field two different maximums, which is worse than coarse dragging.

## Project structure

```
src/
├── lib/
│   ├── emi.ts           calculateEmi, buildSchedule — pure, no imports
│   ├── validation.ts    FIELD_RULES and the single validateField
│   └── format.ts        en-IN currency formatting (₹12,34,567 grouping)
├── components/
│   ├── EmiCalculator.tsx     owns form state; the reusable entry point
│   ├── NumberField.tsx       label + input + slider + inline error
│   ├── ResultSummary.tsx     EMI, totals, principal-vs-interest bar
│   └── AmortizationTable.tsx collapsible month-by-month schedule
├── App.tsx              thin page shell
└── styles.css           design tokens and component styles
```

## Using the component elsewhere

`EmiCalculator` is self-contained and takes no required props. `App.tsx` is deliberately thin to make that clear:

```tsx
import { EmiCalculator } from './components/EmiCalculator'

<EmiCalculator
  defaultValues={{ amount: '2500000', rate: '9.25', tenure: '15', tenureUnit: 'years' }}
  className="my-wrapper"
/>
```

## Accessibility

Every field has a real `<label>`; errors are linked with `aria-describedby`, marked `aria-invalid` and announced via `role="alert"`. The results panel is an `aria-live="polite"` region — scoped to the summary only, so expanding the 360-row schedule doesn't queue the whole table for announcement. The tenure toggle is a `<fieldset>`/`<legend>` radio group, visually restyled but still keyboard-operable. The schedule is a semantic table with a caption and scoped headers. Motion is disabled under `prefers-reduced-motion`.

## Limitations

- Monthly compounding only — no daily-rest or quarterly-rest variants
- No prepayment, part-payment or moratorium modelling
- No processing fees, insurance or GST, so this is the loan cost, not the deal cost
- Fixed interest rate for the whole tenure; no floating-rate reset schedule
- No automated test suite — the maths was verified against reference values and schedule invariants during development, but that verification isn't checked in

Given more time, the first thing I'd add is a test file covering `emi.ts`: the zero-rate branch, the schedule closing at exactly zero, and the boundary values.

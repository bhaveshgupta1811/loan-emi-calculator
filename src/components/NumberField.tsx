type FieldRange = {
  min: number
  max: number
  step: number
  sliderValue: number
  valueText: string
}

type NumberFieldProps = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  prefix?: string
  suffix?: string
  placeholder?: string
  hint?: string
  error?: string | null
  range?: FieldRange
}

export function NumberField({
  id,
  label,
  value,
  onChange,
  onBlur,
  prefix,
  suffix,
  placeholder,
  hint,
  error,
  range,
}: NumberFieldProps) {
  const labelId = `${id}-label`
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = error ? errorId : hintId

  return (
    <div className="field">
      <label className="field__label" id={labelId} htmlFor={id}>
        {label}
      </label>

      <div className={`field__control${error ? ' field__control--invalid' : ''}`}>
        {prefix ? (
          <span className="field__affix field__affix--prefix" aria-hidden="true">
            {prefix}
          </span>
        ) : null}

        <input
          id={id}
          className="field__input"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          value={value}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
        />

        {suffix ? (
          <span className="field__affix field__affix--suffix" aria-hidden="true">
            {suffix}
          </span>
        ) : null}
      </div>

      {range ? (
        <input
          className="field__slider"
          type="range"
          min={range.min}
          max={range.max}
          step={range.step}
          value={range.sliderValue}
          aria-labelledby={labelId}
          aria-valuetext={range.valueText}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : null}

      {error ? (
        <p className="field__error" id={errorId} role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="field__hint" id={hintId}>
          {hint}
        </p>
      ) : null}
    </div>
  )
}

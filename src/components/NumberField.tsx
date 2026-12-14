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
}: NumberFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined

  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>

      <div className="field__control">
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
          aria-describedby={hintId}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
        />

        {suffix ? (
          <span className="field__affix field__affix--suffix" aria-hidden="true">
            {suffix}
          </span>
        ) : null}
      </div>

      {hint ? (
        <p className="field__hint" id={hintId}>
          {hint}
        </p>
      ) : null}
    </div>
  )
}

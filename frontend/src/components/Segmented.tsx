interface Option<T extends string> {
  value: T
  label: string
}

interface Props<T extends string> {
  name: string
  value: T
  options: Option<T>[]
  onChange: (value: T) => void
}

export function Segmented<T extends string>({ name, value, options, onChange }: Props<T>) {
  return (
    <div className="segmented" role="radiogroup" aria-label={name}>
      {options.map((opt) => (
        <label key={opt.value} className={opt.value === value ? 'active' : ''}>
          <input
            type="radio"
            name={name}
            value={opt.value}
            checked={opt.value === value}
            onChange={() => onChange(opt.value)}
          />
          {opt.label}
        </label>
      ))}
    </div>
  )
}

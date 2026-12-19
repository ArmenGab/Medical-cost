interface Option<T extends string> {
  value: T
  label: string
}

interface Props<T extends string> {
  name: string
  label: string
  value: T
  options: Option<T>[]
  onChange: (value: T) => void
}

export function Segmented<T extends string>({ name, label, value, options, onChange }: Props<T>) {
  return (
    <div className={`segmented ${name}`}
      style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}
      role="radiogroup" aria-label={label}>
      <span className="indicator" style={{
        width: `calc((100% - 8px) / ${options.length})`,
        transform: `translateX(${options.findIndex(opt => opt.value === value) * 100}%)`,
      }} />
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

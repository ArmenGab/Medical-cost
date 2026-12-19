interface Props {
  label: string
  hint: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (value: number) => void
}

export function Field({ label, hint, value, min, max, step = 1, onChange }: Props) {
  const progress = (value - min) / (max - min) * 100
  return (
    <label className="field">
      <span className="line">{label}<strong>{hint}</strong></span>
      <input
        type="range" aria-label={label} aria-valuetext={hint}
        min={min} max={max} step={step} value={value}
        style={{ backgroundImage: `linear-gradient(to right, var(--slider) ${progress}%, var(--track) ${progress}%)` }}
        onChange={e => onChange(e.target.valueAsNumber)}
      />
    </label>
  )
}

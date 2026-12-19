import { useState, type FormEvent } from 'react'
import { predict } from './api/predict'
import { Field } from './components/Field'
import { Segmented } from './components/Segmented'
import type { PatientFeatures, Region } from './types'

const initial: PatientFeatures = {
  age: 30,
  sex: 'female',
  bmi: 25,
  children: 0,
  smoker: 'no',
  region: 'northeast',
}

const regions: { value: Region; label: string }[] = [
  { value: 'northeast', label: 'Северо-восток' },
  { value: 'northwest', label: 'Северо-запад' },
  { value: 'southeast', label: 'Юго-восток' },
  { value: 'southwest', label: 'Юго-запад' },
]

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

function bmiCategory(bmi: number): string {
  if (bmi < 18.5) return 'недовес'
  if (bmi < 25) return 'норма'
  if (bmi < 30) return 'избыточный вес'
  return 'ожирение'
}

type Status =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'done'; charges: number }
  | { kind: 'error'; message: string }

export default function App() {
  const [form, setForm] = useState<PatientFeatures>(initial)
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  const set = <K extends keyof PatientFeatures>(key: K, value: PatientFeatures[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setStatus({ kind: 'loading' })
    try {
      const { charges } = await predict(form)
      setStatus({ kind: 'done', charges })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Неизвестная ошибка'
      setStatus({ kind: 'error', message })
    }
  }

  return (
    <main className="page">
      <header className="header">
        <h1>Медицинские расходы</h1>
        <p>Оценка годовой стоимости страховки по данным пациента</p>
      </header>

      <form className="card" onSubmit={onSubmit}>
        <Field label="Возраст" hint={`${form.age} лет`}>
          <input
            type="range"
            min={18}
            max={64}
            value={form.age}
            onChange={(e) => set('age', Number(e.target.value))}
          />
        </Field>

        <Field label="Индекс массы тела" hint={`${form.bmi.toFixed(1)} · ${bmiCategory(form.bmi)}`}>
          <input
            type="range"
            min={15}
            max={55}
            step={0.1}
            value={form.bmi}
            onChange={(e) => set('bmi', Number(e.target.value))}
          />
        </Field>

        <Field label="Дети" hint={String(form.children)}>
          <input
            type="range"
            min={0}
            max={5}
            value={form.children}
            onChange={(e) => set('children', Number(e.target.value))}
          />
        </Field>

        <div className="row">
          <Field label="Пол">
            <Segmented
              name="sex"
              value={form.sex}
              onChange={(v) => set('sex', v)}
              options={[
                { value: 'female', label: 'Женский' },
                { value: 'male', label: 'Мужской' },
              ]}
            />
          </Field>

          <Field label="Курение">
            <Segmented
              name="smoker"
              value={form.smoker}
              onChange={(v) => set('smoker', v)}
              options={[
                { value: 'no', label: 'Нет' },
                { value: 'yes', label: 'Да' },
              ]}
            />
          </Field>
        </div>

        <Field label="Регион">
          <select value={form.region} onChange={(e) => set('region', e.target.value as Region)}>
            {regions.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </Field>

        <button type="submit" disabled={status.kind === 'loading'}>
          {status.kind === 'loading' ? 'Считаем…' : 'Рассчитать'}
        </button>

        <div className="result" aria-live="polite">
          {status.kind === 'done' && (
            <>
              <span className="result-label">Прогноз расходов в год</span>
              <span className="result-value">{usd.format(status.charges)}</span>
            </>
          )}
          {status.kind === 'error' && (
            <span className="result-error">
              Не удалось получить прогноз: {status.message}. Запущен ли бэкенд на :8000?
            </span>
          )}
        </div>
      </form>

      <footer className="footer">Модель обучена на датасете insurance.csv · 1338 записей</footer>
    </main>
  )
}

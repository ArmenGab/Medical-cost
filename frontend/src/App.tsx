import { useEffect, useRef, useState } from 'react'
import { Activity, ArrowRight, ChevronDown, CircleHelp, Cpu, Database, Info,
  LoaderCircle, MapPin, Moon, Sun, Minus, Plus, RotateCcw, UserRound, X } from 'lucide-react'
import { useRates, type Currency } from './api/rates'
import { predict } from './api/predict'
import { Field } from './components/Field'
import { Segmented } from './components/Segmented'
import { Halo } from './components/Halo'
import { Metrics } from './components/Metrics'
import type { ModelName, PatientFeatures, Region } from './types'

const initial: PatientFeatures = {
  age: 30, sex: 'female', bmi: 25, children: 0, smoker: 'no', region: 'northeast',
  model: 'Linear_regression',
}
const regions: Region[] = ['northeast', 'northwest', 'southeast', 'southwest']
type Language = 'ru' | 'en' | 'hy'
const symbols = { USD: '$', AMD: '֏', RUB: '₽' }
const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

function Amount({ value, currency }: { value: number; currency: Currency }) {
  const [amount, setAmount] = useState(0)
  const current = useRef(0)
  useEffect(() => {
    const from = current.current
    const start = performance.now()
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame: number
    const tick = (now: number) => {
      const p = reduce ? 1 : Math.max(0, Math.min(1, (now - start) / 650))
      current.current = value + (from - value) * (1 - p) ** 4
      setAmount(current.current)
      if (p < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value])
  return <b aria-hidden="true">{symbols[currency]}{whole.format(amount)}</b>
}

type Status = 'idle' | 'loading' | 'error' | number

export default function App() {
  const [lang, setLang] = useState<Language>('ru')
  const [dark, setDark] = useState(false)
  const [view, setView] = useState<'estimate' | 'metrics'>('estimate')
  const [currency, setCurrency] = useState<Currency>('USD')
  const rates = useRates()
  const [form, setForm] = useState(initial)
  const [status, setStatus] = useState<Status>('loading')
  const [monthly, setMonthly] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const result = useRef<HTMLElement>(null)
  const request = useRef(0)
  const t = (ru: string, en: string, hy: string) => ({ ru, en, hy })[lang]
  const theme = t('Тёмная тема', 'Dark mode', 'Մուգ թեմա')
  const title = t('Медицинские расходы', 'Medical expenses', 'Բժշկական ծախսեր')
  const help = t('Как это работает', 'How it works', 'Ինչպես է աշխատում')
  const sex = t('Пол', 'Sex', 'Սեռ')
  const smoking = t('Курение', 'Smoking', 'Ծխում է')
  const model = t('Модель', 'Model', 'Մոդել')
  const modelNames: Record<ModelName, string> = {
    Linear_regression: t('Линейная регрессия', 'Linear regression', 'Գծային ռեգրեսիա'),
    Polynomial_regression: t('Полиномиальная регрессия', 'Polynomial regression', 'Բազմանդամային ռեգրեսիա'),
    Random_forest: t('Случайный лес', 'Random forest', 'Պատահական անտառ'),
  }
  const modelOptions: { value: ModelName; label: string }[] = [
    { value: 'Linear_regression', label: t('Линейная', 'Linear', 'Գծային') },
    { value: 'Polynomial_regression', label: t('Полиномиальная', 'Polynomial', 'Բազմանդամային') },
    { value: 'Random_forest', label: t('Случайный лес', 'Random forest', 'Պատահական անտառ') },
  ]
  const period = monthly ? t('в месяц', 'per month', 'ամսական') : t('в год', 'per year', 'տարեկան')
  const amount = typeof status === 'number' ? status * rates[currency] / (monthly ? 12 : 1) : null
  const bmiGroup = form.bmi < 18.5 ? t('недовес', 'underweight', 'թերքաշ')
    : form.bmi < 25 ? t('норма', 'normal', 'նորմալ')
    : form.bmi < 30 ? t('избыточный вес', 'overweight', 'ավելորդ քաշ') : t('ожирение', 'obesity', 'ճարպակալում')

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    document.title = title
  }, [lang, dark, title])

  async function calculate(profile: PatientFeatures) {
    const id = ++request.current
    setStatus('loading')
    try {
      const { charges } = await predict(profile)
      if (!Number.isFinite(charges)) throw new Error()
      if (id === request.current) setStatus(charges)
    } catch {
      if (id === request.current) setStatus('error')
    }
  }

  useEffect(() => {
    // Defer the default estimate so a discarded Strict Mode mount sends no request.
    const timer = window.setTimeout(() => {
      if (request.current === 0) void calculate(initial)
    }, 0)
    return () => window.clearTimeout(timer)
  }, [])

  function set<K extends keyof PatientFeatures>(key: K, value: PatientFeatures[K]) {
    request.current++
    setForm({ ...form, [key]: value })
    setStatus('idle')
  }

  return (
    <>
      <main className="wrap">
        <div className="intro line">
          <h1>{title}</h1>
          <nav>
            <button className="icon" aria-label={help} title={help} onClick={() => dialog.current?.showModal()}>
              <CircleHelp size={20} />
            </button>
            <Segmented name="language" label={t('Язык', 'Language', 'Լեզու')} value={lang}
              onChange={setLang} options={[
                { value: 'ru', label: 'RU' }, { value: 'en', label: 'EN' }, { value: 'hy', label: 'ՀԱՅ' },
              ]} />
            <button className="icon theme" aria-label={theme} title={theme}
              aria-pressed={dark} onClick={() => setDark(!dark)}>
              <Sun size={20} /><Moon size={20} />
            </button>
          </nav>
        </div>
        <div className="line subtitle">
          <p>{t('Оцените годовые расходы по данным пациента', 'Estimate annual medical costs from a patient profile', 'Գնահատեք տարեկան ծախսերը՝ ըստ պացիենտի տվյալների')}</p>
          <Segmented name="view" label={t('Раздел', 'Section', 'Բաժին')} value={view} onChange={setView}
            options={[{ value: 'estimate', label: t('Расчёт', 'Estimate', 'Հաշվարկ') }, { value: 'metrics', label: t('Метрики', 'Metrics', 'Չափանիշներ') }]} />
        </div>

        {view === 'metrics' ? <Metrics initial={form.model} names={modelNames} options={modelOptions} t={t} /> : <div className="panels">
          <form onSubmit={e => {
            e.preventDefault()
            void calculate(form)
            if (matchMedia('(max-width: 860px)').matches) result.current?.scrollIntoView({ block: 'center' })
          }}>
            <div className="line">
              <h2><UserRound />{t('Данные пациента', 'Patient profile', 'Պացիենտի տվյալներ')}</h2>
              <button type="button" onClick={() => {
                setForm(initial)
                void calculate(initial)
              }}><RotateCcw size={15} />{t('Сбросить', 'Reset', 'Վերակայել')}</button>
            </div>
            <div className="fields">
              <Field label={t('Возраст', 'Age', 'Տարիք')} hint={String(form.age)} value={form.age}
                min={18} max={64} onChange={v => set('age', v)} />
              <Field label={t('Индекс массы тела', 'Body mass index', 'Մարմնի զանգվածի ինդեքս')} hint={form.bmi.toFixed(1)}
                min={15} max={55} step={0.1} value={form.bmi} onChange={v => set('bmi', v)} />
              <div className="field">{sex}
                <Segmented name="sex" label={sex} value={form.sex} onChange={v => set('sex', v)}
                  options={[{ value: 'female', label: t('Женский', 'Female', 'Իգական') }, { value: 'male', label: t('Мужской', 'Male', 'Արական') }]} />
              </div>
              <div className="field">{smoking}
                <Segmented name="smoker" label={smoking} value={form.smoker} onChange={v => set('smoker', v)}
                  options={[{ value: 'no', label: t('Нет', 'No', 'Ոչ') }, { value: 'yes', label: t('Да', 'Yes', 'Այո') }]} />
              </div>
              <div className="field">{t('Количество детей', 'Children', 'Երեխաների թիվը')}
                <div className="stepper line">
                  <button type="button" aria-label={t('Уменьшить', 'Decrease', 'Նվազեցնել')} disabled={!form.children}
                    onClick={() => set('children', form.children - 1)}><Minus /></button>
                  <output>{form.children}</output>
                  <button type="button" aria-label={t('Увеличить', 'Increase', 'Ավելացնել')} disabled={form.children === 5}
                    onClick={() => set('children', form.children + 1)}><Plus /></button>
                </div>
              </div>
              <label className="field">{t('Регион США', 'US region', 'ԱՄՆ տարածաշրջան')}
                <span className="region">
                  <MapPin /><select value={form.region} onChange={e => set('region', e.target.value as Region)}>
                    {regions.map((region, i) => <option key={region} value={region}>
                      {t(['Северо-восток', 'Северо-запад', 'Юго-восток', 'Юго-запад'][i],
                        region[0].toUpperCase() + region.slice(1),
                        ['Հյուսիս-արևելք', 'Հյուսիս-արևմուտք', 'Հարավ-արևելք', 'Հարավ-արևմուտք'][i])}
                    </option>)}
                  </select><ChevronDown />
                </span>
              </label>
              <div className="field wide">{model}
                <Segmented name="model" label={model} value={form.model} onChange={v => set('model', v)}
                  options={modelOptions} />
              </div>
            </div>
            <button className="submit" disabled={status === 'loading'}>
              {status === 'loading' ? <LoaderCircle className="spin" /> :
                <>{t('Рассчитать расходы', 'Calculate expenses', 'Հաշվել ծախսերը')}<ArrowRight /></>}
            </button>
          </form>

          <section ref={result}>
            <div className="line">
              <h2><Activity />{t('Прогноз расходов', 'Cost estimate', 'Ծախսերի կանխատեսում')}</h2>
              <Segmented name="period" label={t('Период', 'Period', 'Ժամանակահատված')} value={monthly ? 'month' : 'year'}
                onChange={v => setMonthly(v === 'month')}
                options={[{ value: 'year', label: t('Год', 'Year', 'Տարի') }, { value: 'month', label: t('Месяц', 'Month', 'Ամիս') }]} />
            </div>
            <div className="visual">
              <Halo />
              <div className={`estimate ${currency}`} role="status">
                {amount !== null ? <>
                  <span className="sr-only">{whole.format(amount)}</span>
                  <Amount key={currency} value={amount} currency={currency} />
                  <span>{currency} {period}</span>
                </> : status === 'loading' ? <LoaderCircle className="spin" aria-label={t('Расчёт', 'Calculating', 'Հաշվարկ')} />
                  : status === 'error' ? <>
                    <span className="error">{t('Ошибка расчёта', 'Estimate failed', 'Հաշվարկը ձախողվեց')}</span>
                    <button onClick={() => void calculate(form)}><RotateCcw size={15} />{t('Повторить', 'Retry', 'Կրկնել')}</button>
                  </>
                  : <><b>{symbols[currency]} —</b><span>{t('Нужен расчёт', 'Ready to calculate', 'Պատրաստ է հաշվարկի')}</span></>}
              </div>
            </div>
            <Segmented name="currency" label={t('Валюта', 'Currency', 'Արժույթ')}
              value={currency} onChange={setCurrency} options={[
                { value: 'USD', label: '$ USD' }, { value: 'AMD', label: '֏ AMD' }, { value: 'RUB', label: '₽ RUB' },
              ]} />
            <div className="note"><Info size={16} />{t('Расчёт носит ознакомительный характер', 'For informational purposes only', 'Հաշվարկը միայն տեղեկատվական նպատակ ունի')}</div>
          </section>
        </div>}
        <footer className="line">
          <span><Database />insurance.csv · {t('1 338 записей', '1,338 records', '1 338 գրառում')}</span>
          <span className="source">
            <a href="https://www.exchangerate-api.com/" target="_blank" rel="noreferrer">
              {t('Курсы', 'Rates', 'Փոխարժեքներ')} · ExchangeRate-API
            </a>
            {new Date(rates.date).toLocaleDateString(lang, { timeZone: 'UTC', dateStyle: 'medium' })}
          </span>
          {view === 'estimate' && <span><Cpu />{modelNames[form.model]}</span>}
        </footer>
      </main>

      <dialog ref={dialog} aria-label={help}>
        <div className="line"><h2>{help}</h2>
          <button aria-label={t('Закрыть', 'Close', 'Փակել')} onClick={() => dialog.current?.close()}><X /></button>
        </div>
        <p>{t('Измените параметры пациента, выберите модель и нажмите «Рассчитать расходы». Модель оценивает годовые расходы на основе данных insurance.csv.',
          'Edit the profile, choose a model and select Calculate expenses. The model estimates annual charges using insurance.csv.', 'Փոխեք տվյալները, ընտրեք մոդելը և սեղմեք «Հաշվել ծախսերը»։ Մոդելը տարեկան ծախսերը գնահատում է insurance.csv ֆայլի տվյալների հիման վրա։')}</p>
        <p>{t('Сумма за месяц равна годовому прогнозу, делённому на 12. Фактические расходы могут отличаться.',
          'Monthly costs are the annual estimate divided by 12. Actual costs may vary.', 'Ամսական գումարը տարեկան կանխատեսման մեկ տասներկուերորդն է։ Փաստացի ծախսերը կարող են տարբերվել։')}</p>
        <p>{t('Текущий ИМТ', 'Current BMI', 'Ընթացիկ ՄԶԻ')} · {form.bmi.toFixed(1)} ({bmiGroup})</p>
      </dialog>
    </>
  )
}

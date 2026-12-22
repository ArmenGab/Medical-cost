import { useEffect, useState } from 'react'
import { ChartColumn, Gauge, Info, LoaderCircle, RotateCcw } from 'lucide-react'
import { getAllMetrics, getMetrics } from '../api/metrics'
import { Segmented } from './Segmented'
import { models, type ModelMetrics, type ModelName } from '../types'

type Translate = (ru: string, en: string, hy: string) => string

interface Props {
  initial: ModelName
  names: Record<ModelName, string>
  options: { value: ModelName; label: string }[]
  t: Translate
}

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
const titles = { MAE: 'MAE', RMSE: 'RMSE', R2: 'R²' }
const format = (metric: keyof ModelMetrics, value: number) =>
  metric === 'R2' ? value.toFixed(3) : dollars.format(value)

/** Loads data for a key and keeps the previous data on screen while the next one loads. */
function useLoad<K, T>(load: (key: K) => Promise<T>, key: K) {
  const [state, setState] = useState<{ key?: K; data?: T; failed?: boolean }>({})
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    load(key).then(
      data => { if (active) setState({ key, data }) },
      () => { if (active) setState({ key, failed: true }) },
    )
    return () => { active = false }
  }, [load, key, attempt])
  return {
    data: state.data,
    failed: state.failed,
    stale: state.key !== key,
    retry: () => { setState({}); setAttempt(attempt + 1) },
  }
}

function Pending({ failed, retry, t }: { failed?: boolean; retry: () => void; t: Translate }) {
  return (
    <div className="pending" role="status">
      {failed ? <>
        <span className="error">{t('Не удалось загрузить метрики', 'Could not load metrics', 'Չհաջողվեց բեռնել չափանիշները')}</span>
        <button onClick={retry}><RotateCcw size={15} />{t('Повторить', 'Retry', 'Կրկնել')}</button>
      </> : <LoaderCircle className="spin" aria-label={t('Загрузка', 'Loading', 'Բեռնում')} />}
    </div>
  )
}

export function Metrics({ initial, names, options, t }: Props) {
  const [model, setModel] = useState(initial)
  const all = useLoad(getAllMetrics, 'all')
  const one = useLoad(getMetrics, model)
  const rows = all.data ? models.map(name => ({ name, ...all.data![name] })) : []
  const lower = t('меньше — лучше', 'lower is better', 'որքան փոքր, այնքան լավ')
  const higher = t('больше — лучше', 'higher is better', 'որքան մեծ, այնքան լավ')

  // Dollars and shares have different scales, so each gets its own plot.
  const plots: { title: string; note: string; metrics: (keyof ModelMetrics)[]; max: number }[] = [
    { title: t('Ошибка, $', 'Error, $', 'Սխալ, $'), note: lower, metrics: ['MAE', 'RMSE'],
      max: Math.max(...rows.flatMap(row => [row.MAE, row.RMSE])) },
    { title: t('Доля, 0–1', 'Share, 0–1', 'Մաս, 0–1'), note: higher, metrics: ['R2'], max: 1 },
  ]
  const details: { metric: keyof ModelMetrics; about: string }[] = [
    { metric: 'MAE', about: t('На сколько долларов прогноз в среднем отличается от реальных расходов',
      'How many dollars the estimate is off by on average',
      'Միջինում քանի դոլարով է կանխատեսումը տարբերվում իրական ծախսերից') },
    { metric: 'RMSE', about: t('Тоже ошибка в долларах, но крупные промахи весят сильнее',
      'Also an error in dollars, but large misses weigh more',
      'Նույնպես սխալ՝ դոլարով, բայց մեծ շեղումներն ավելի մեծ կշիռ ունեն') },
    { metric: 'R2', about: t('Какую долю различий в расходах объясняет модель, максимум 1',
      'The share of cost variation the model explains, 1 at most',
      'Ծախսերի տարբերությունների որ մասն է բացատրում մոդելը, առավելագույնը՝ 1') },
  ]

  return (
    <>
      <div className="panels metrics">
        <section>
          <h2><ChartColumn />{t('Сравнение моделей', 'Model comparison', 'Մոդելների համեմատություն')}</h2>
          {!all.data ? <Pending {...all} t={t} /> : <>
            <div className="legend">
              {rows.map(({ name }, i) => (
                <span key={name}><i style={{ background: `var(--series-${i + 1})` }} />{names[name]}</span>
              ))}
            </div>
            <div className="plots">
              {plots.map(plot => (
                <figure key={plot.title} style={{ flexGrow: plot.metrics.length }}>
                  <figcaption>{plot.title}<small>{plot.note}</small></figcaption>
                  <div className="bands">
                    {plot.metrics.map(metric => (
                      <div className="band" key={metric}>
                        <div className="columns">
                          {rows.map((row, i) => {
                            const height = `${Math.max(0, row[metric] / plot.max) * 100}%`
                            const value = format(metric, row[metric])
                            return (
                              <div className="column" key={row.name} tabIndex={0} role="img"
                                aria-label={`${names[row.name]}, ${titles[metric]}: ${value}`}>
                                <span className="mark" style={{ height, background: `var(--series-${i + 1})` }} />
                                <span className="value" style={{ bottom: height }}>{value}</span>
                                <span className="tip" style={{ bottom: height }}><b>{value}</b>{titles[metric]} · {names[row.name]}</span>
                              </div>
                            )
                          })}
                        </div>
                        {titles[metric]}
                      </div>
                    ))}
                  </div>
                </figure>
              ))}
            </div>
          </>}
        </section>

        <section>
          <h2><Gauge />{t('Метрики модели', 'Model metrics', 'Մոդելի չափանիշներ')}</h2>
          <Segmented name="metrics-model" label={t('Модель', 'Model', 'Մոդել')} value={model} onChange={setModel} options={options} />
          {!one.data ? <Pending {...one} t={t} /> : (
            <dl className={one.stale ? 'stale' : ''}>
              {details.map(({ metric, about }) => (
                <div key={metric}>
                  <dt>{titles[metric]}<small>{about}</small></dt>
                  <dd>{format(metric, one.data![metric])}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      </div>
      <div className="note"><Info size={16} />{t('Посчитано на 20% данных, которые модели не видели при обучении',
        'Measured on the 20% of data the models did not see in training',
        'Հաշվարկված է տվյալների 20%-ի վրա, որոնք մոդելները չեն տեսել ուսուցման ժամանակ')}</div>
    </>
  )
}

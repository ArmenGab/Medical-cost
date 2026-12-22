import { API_URL } from './predict'
import { models, type ModelMetrics, type ModelName } from '../types'

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`)
  if (!res.ok) {
    throw new Error(`Сервер ответил ${res.status}`)
  }
  return res.json() as Promise<T>
}

/** Метрики одной модели */
export function getMetrics(model: ModelName) {
  return get<ModelMetrics>(`/model/info?model=${model}`)
}

/** Метрики всех моделей сразу. Бэкенд пока требует model, хотя на ответ он не влияет. */
export function getAllMetrics() {
  return get<Record<ModelName, ModelMetrics>>(`/model?model=${models[0]}`)
}

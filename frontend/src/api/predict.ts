import type { PatientFeatures, PredictionResponse } from '../types'

export const API_URL = import.meta.env.VITE_API_URL ?? '/api'

export async function predict(features: PatientFeatures): Promise<PredictionResponse> {
  const res = await fetch(`${API_URL}/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(features),
  })
  if (!res.ok) {
    throw new Error(`Сервер ответил ${res.status}`)
  }
  return res.json() as Promise<PredictionResponse>
}

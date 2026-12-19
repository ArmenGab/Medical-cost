import { useEffect, useState } from 'react'

export type Currency = 'USD' | 'AMD' | 'RUB'

// USD snapshot from https://open.er-api.com/v6/latest/USD for offline use.
const fallback = { USD: 1, AMD: 358.400562, RUB: 83.271046, date: 1797638551000 }
const cacheKey = 'usd-rates'

function valid(rates: typeof fallback) {
  return rates?.USD === 1 && [rates.AMD, rates.RUB, rates.date].every(n => Number.isFinite(n) && n > 0)
}

function cachedRates() {
  try {
    const saved = JSON.parse(localStorage.getItem(cacheKey) ?? 'null')
    if (valid(saved) && saved.date > fallback.date) return saved as typeof fallback
  } catch { /* Storage can be disabled. */ }
  return fallback
}

export function useRates() {
  const [rates, setRates] = useState(cachedRates)
  useEffect(() => {
    const controller = new AbortController()
    async function refresh() {
      try {
        const res = await fetch('https://open.er-api.com/v6/latest/USD', {
          signal: controller.signal, referrerPolicy: 'no-referrer',
        })
        if (!res.ok) return
        const { rates, time_last_update_unix } = await res.json()
        const next = { USD: 1, AMD: rates.AMD, RUB: rates.RUB, date: time_last_update_unix * 1000 }
        if (!valid(next) || next.date < cachedRates().date) return
        setRates(next)
        localStorage.setItem(cacheKey, JSON.stringify(next))
      } catch { /* Keep the dated snapshot on network or storage failure. */ }
    }
    const timer = window.setTimeout(refresh, 0)
    const daily = window.setInterval(refresh, 86400000)
    return () => {
      controller.abort()
      clearTimeout(timer)
      clearInterval(daily)
    }
  }, [])
  return rates
}

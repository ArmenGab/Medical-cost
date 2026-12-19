import { useEffect, useRef } from 'react'

export function Halo() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const el = canvas.current!
    const ctx = el.getContext('2d')
    if (!ctx) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const tau = Math.PI * 2
    const points = Array.from({ length: 320 }, (_, i) => {
      const angle = tau * i / 320
      return { angle, x: Math.cos(angle), y: Math.sin(angle) }
    })
    let frame = 0
    let last = -100

    // Draw thin, phase-shifted contours around a clear space for the estimate.
    const draw = (now: number) => {
      if (!reduced.matches) frame = requestAnimationFrame(draw)
      if (now - last < 30) return
      last = now
      const t = reduced.matches ? 0 : now * 0.00026
      ctx.clearRect(-200, -200, 400, 400)
      const gradient = ctx.createLinearGradient(-90, -144, 90, 144)
      gradient.addColorStop(0, '#939adb')
      gradient.addColorStop(0.38, '#ae91d7')
      gradient.addColorStop(0.72, '#7caad6')
      gradient.addColorStop(1, '#77c2b9')
      ctx.strokeStyle = gradient
      ctx.fillStyle = gradient
      ctx.lineWidth = 0.75
      for (let j = 0; j < 56; j++) {
        const f = j / 55
        ctx.globalAlpha = 0.14 + 0.48 * Math.sin(f * Math.PI)
        ctx.beginPath()
        for (const { angle: a, x, y } of points) {
          const r = 117 + 42 * f + 14 * Math.sin(3*a + 4*f + t)
            + 8 * Math.cos(5*a - 3*f - t) + 6 * Math.sin(2*a + 6*f + t*2)
          ctx.lineTo(x*r, y*r)
        }
        ctx.closePath()
        ctx.stroke()
      }
      for (let i = 0; i < 420; i++) {
        const angle = i * 2.4 + t * 0.2
        const r = 143 + 51 * Math.sin(i * 41 + t)
        ctx.globalAlpha = 0.4 + 0.36 * Math.sin(i + t * 3)
        ctx.fillRect(r * Math.cos(angle), r * Math.sin(angle), 1.45, 1.45)
      }
    }

    const refresh = () => {
      cancelAnimationFrame(frame)
      el.width = el.height = Math.round(el.clientWidth * Math.min(devicePixelRatio, 2))
      const scale = el.width / 400
      ctx.setTransform(scale, 0, 0, scale, el.width / 2, el.height / 2)
      last = -100
      draw(performance.now())
    }
    const observer = new ResizeObserver(refresh)
    observer.observe(el)
    reduced.addEventListener('change', refresh)
    return () => {
      observer.disconnect()
      reduced.removeEventListener('change', refresh)
      cancelAnimationFrame(frame)
    }
  }, [])

  return <canvas ref={canvas} aria-hidden="true" />
}

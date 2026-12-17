import { useEffect, useRef } from 'react'

export const skies = ['day', 'sunset', 'night'] as const
export type Sky = (typeof skies)[number]

const colors = {
  day: ['#77bafb', '#9bd5ff', '#c5ebff', '#dbf4fa'],
  sunset: ['#a697e1', '#f59fb4', '#ffb28e', '#ffe3a9'],
  night: ['#0a1033', '#1b2e6d', '#484d9f', '#a284bf'],
}

const points = Array.from({ length: 145 }, (_, i) => {
  const seed = Math.sin(i * 349.33) * 11213.7
  return { x: Math.abs(seed % 1), y: Math.abs((seed * 77.13) % 1), offset: seed % 6 }
})

function paint(ctx: CanvasRenderingContext2D, sheet: HTMLImageElement, sky: Sky, t: number) {
  const { width: w, height: h } = ctx.canvas
  const { sin, cos, round, floor } = Math
  const u = h / 270
  const pixel = Math.max(1, round(u))
  const horizon = round(182 * u)
  const night = sky === 'night'

  function sprite(sx: number, sy: number, sw: number, sh: number, x: number, y: number, width: number, height: number) {
    ctx.drawImage(sheet, sx, sy, sw, sh, round(x), round(y), round(width), round(height))
  }

  function glow(x: number, y: number, radius: number, color: string) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, radius)
    light.addColorStop(0, color)
    light.addColorStop(1, color.slice(0, 7) + '00')
    ctx.fillStyle = light
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  }

  function sparkle(x: number, y: number, size: number) {
    ctx.fillRect(x - size, y, size * 3, size)
    ctx.fillRect(x, y - size, size, size * 3)
  }

  ctx.imageSmoothingEnabled = false
  const gradient = ctx.createLinearGradient(0, 0, 0, horizon)
  colors[sky].forEach((color, i) => gradient.addColorStop([0, 0.43, 0.84, 1][i], color))
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, w, h)

  if (night) {
    ctx.fillStyle = '#ffffef'
    points.forEach(({ x, y, offset }, i) => {
      const size = i % 4 ? Math.max(1, pixel - 1) : pixel
      const overText = Math.abs(x - 0.5) < (w < h ? 0.44 : 0.29) && y > 0.244 && y < 0.615
      const overMenu = (x > (w < h ? 0.38 : 0.71) || x < 0.13) && y < 0.16
      ctx.globalAlpha = (overMenu || overText ? 0.1 : 1) * (0.64 + 0.33 * sin(t * 1.75 + offset)) * (1 - y * 0.8)
      const left = round(x * w), top = round(y * horizon)
      if (i % 11 === 0) sparkle(left, top, size)
      else ctx.fillRect(left, top, size, size)
    })
    ctx.globalAlpha = 1
  }

  if (sky !== 'day') {
    const cx = round(w * (night ? (w < h ? 0.795 : 0.69) : 0.51))
    const cy = round(h * (night ? 0.135 : 0.635))
    const radius = night ? 10 : 17
    const unit = Math.min(u, w / (night ? 190 : 159))
    glow(cx, cy, (night ? 49 : 66) * unit, night ? '#90acf066' : '#ffe869c0')
    ctx.fillStyle = night ? '#fcf7dc' : '#fffce3'
    for (let y = -radius; y <= radius; y++) {
      const span = Math.sqrt(radius ** 2 - y ** 2)
      const end = night && y < 6 ? Math.min(span, 5 - Math.sqrt(100 - (y + 4) ** 2)) : span
      const len = (round(end) + round(span)) * unit
      if (len > 0) ctx.fillRect(cx - round(span) * unit, cy + floor(y * unit), len, Math.ceil(unit))
    }
  }

  const narrow = w < h && w <= 700
  const cw = narrow ? w * 0.56 : Math.min(w * 0.66, Math.max(w * 0.53, h * 0.81))
  const ch = narrow ? h * 0.221 : Math.min(178 * u, cw * 0.91)
  const cloudY = horizon - ch - 4 * u
  sprite(0, 0, 240, 178, w * (0.463 + 0.011 * sin(t / 13)) - cw, cloudY, cw, ch)
  sprite(240, 0, 240, 178, w * (0.504 + 0.012 * cos(t / 16)), cloudY, cw, ch)

  if (!night) {
    const wing = [[-2, -2, -1, -1, 0], [-1, -1, -1, 0, 1], [1, 0, 0, 0, 1], [0, -1, -1, 0, 1]]
    const flock = [[0, 0, 0.8], [16, 7, 0.64], [-12, 7, 0.45], [28, -2, 0.41]]
    const center = w * (1.15 - ((0.335 + t / 116) % 1.3))
    const gap = Math.min(w / 470, u)
    ctx.fillStyle = sky === 'day' ? '#335575' : '#58375f'
    const base = (h > w ? 0.13 : 0.145) * h
    flock.forEach(([dx, dy, size], i) => {
      const p = Math.max(1, round(Math.min(u, w / 200) * size))
      const x = round(center + gap * dx * 1.55)
      const y = round(base + gap * dy + sin(t * 0.56 + i * 0.6) * 2.5 * gap)
      wing[floor((t * 2.4 + i * 1.7) % 4)].forEach((offset, j) => {
        ctx.fillRect(x + j * p, y + offset * p, p, p)
        ctx.fillRect(x + (8 - j) * p, y + offset * p, p, p)
      })
    })
  }

  const portrait = w / h < 0.72
  const coastWidth = portrait ? w : Math.max(w, 1.18 * h)
  const coastX = (w - coastWidth) / 2
  const coastY = round(160 * u)
  sprite(0, portrait ? 400 : 180, portrait ? 180 : 480, 110, coastX, coastY, coastWidth, h - coastY)

  points.forEach(({ x, y, offset }, i) => {
    const intensity = sin(t * 1.8 + offset * 12)
    if (intensity < 0.44) return
    const spread = portrait ? (i % 3 ? 0.34 : 0.68) : (i % 3 ? 0.32 : 0.44)
    const left = round((0.5 + (x - 0.5) * spread) * coastWidth + coastX)
    const top = round((184 + (i % 4 ? 14 : 43) * y) * u)
    if (portrait && top < 204 * u && (left < 0.29 * w || left > 0.81 * w)) return
    ctx.fillStyle = night ? '#b9efff' : '#fffddf'
    ctx.globalAlpha = (intensity - 0.44) * 1.28
    if (i % 9 === 0 && intensity > 0.84) sparkle(left, top, pixel)
    else ctx.fillRect(left, top, (1 + i % 3) * pixel, pixel)
  })
  ctx.globalAlpha = 1

  const boatScale = portrait ? u * 0.8 : u
  const sail = (position: number) => coastX + position * coastWidth - 8 * boatScale
  const near = (portrait ? 0.35 : 0.375) + 0.023 * sin(t / 19)
  const far = (portrait ? 0.72 : 0.639) + 0.026 * cos(t / 24)
  sprite(0, 370, 16, 22, sail(near), u * (181 + 0.32 * sin(t * 1.6)), 16 * boatScale, 22 * boatScale)
  sprite(16, 370, 14, 19, sail(far), u * (177 + 0.32 * cos(t * 1.5)), 14 * boatScale, 19 * boatScale)

  const left = round(w / 2 - 60 * u), right = round(w / 2 + 60 * u)
  const frontY = round(190 * u)
  if (left > 0) {
    const edgeWidth = Math.max(left, round(180 * u))
    sprite(0, 290, 180, 80, left - edgeWidth, frontY, edgeWidth, h - frontY)
    sprite(300, 290, 180, 80, right, frontY, edgeWidth, h - frontY)
  }
  sprite(180, 290, 120, 80, left, frontY, right - left, h - frontY)
  const scarf = floor(t * 9) % 12
  const tail = t % 8 < 2 ? floor((t % 8) * 4) : 0
  sprite(32 + scarf * 16, 370, 16, 17, w / 2 - 24 * u, 208 * u, 16 * u, 17 * u)
  sprite(242 + tail * 16, 370, 16, 18, w / 2 + 23 * u, 234 * u, 16 * u, 18 * u)

  if (night) {
    points.slice(0, portrait ? 16 : 28).forEach(({ x, y, offset }) => {
      const px = round(x * w + 7 * u * sin(t * 0.5 + offset))
      const py = round((224 + 43 * y + 4 * cos(t * 0.7 + offset)) * u)
      ctx.globalAlpha = 0.48 + 0.46 * cos(t * 1.65 + offset)
      glow(px, py, u * 5, '#ffed65a3')
      ctx.fillStyle = '#fffca3'
      ctx.fillRect(px, py, pixel, pixel)
    })
    ctx.globalAlpha = 1
  }
}

export default function Coast({ sky, still }: { sky: Sky, still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d', { alpha: false })!
    const sheet = new Image()
    let previous: HTMLCanvasElement | undefined
    let start = 0, last = 0, frame = 0

    const render = (time: number) => {
      paint(ctx, sheet, sky, still ? 0 : time / 1000)
      if (previous) {
        const progress = Math.min(1, (time - start) / 650)
        ctx.globalAlpha = (1 + Math.cos(progress * Math.PI)) / 2
        ctx.drawImage(previous, 0, 0, canvas.width, canvas.height)
        ctx.globalAlpha = 1
        if (progress === 1) previous = undefined
      }
    }

    const loop = (time: number) => {
      if (time - last >= (previous ? 15 : 46)) {
        render(time)
        last = time
      }
      frame = requestAnimationFrame(loop)
    }

    const resize = () => {
      const scale = Math.min(1, 2100 / canvas.clientWidth, 1400 / canvas.clientHeight)
      canvas.width = Math.round(canvas.clientWidth * scale)
      canvas.height = Math.round(canvas.clientHeight * scale)
      render(performance.now())
    }
    const observer = new ResizeObserver(resize)
    sheet.onload = () => {
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colors[sky][0])
      if (!still && canvas.dataset.painted) {
        previous = document.createElement('canvas')
        previous.width = canvas.width
        previous.height = canvas.height
        previous.getContext('2d')!.drawImage(canvas, 0, 0)
      }
      start = performance.now()
      resize()
      canvas.dataset.painted = 'true'
      observer.observe(canvas)
      if (!still) frame = requestAnimationFrame(loop)
    }
    sheet.src = `/scene/${sky}.webp`
    return () => {
      sheet.onload = null
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [sky, still])

  return (
    <canvas
      ref={ref}
      className="coast pointer-events-none absolute inset-0 size-full"
      role="img"
      aria-label="A pixel-art view of the Tunisian coast. A boy in a red scarf and his cat look out over the Mediterranean."
    />
  )
}
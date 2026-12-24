import type { Point } from './motion'
import type { Overload } from './overload'

type Context = CanvasRenderingContext2D

export function flare(ctx: Context, x: number, y: number, radius: number, power: number) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
  gradient.addColorStop(0, '#ffecbd')
  gradient.addColorStop(0.08, '#ff6037')
  gradient.addColorStop(0.28, '#ff251577')
  gradient.addColorStop(1, '#fa001000')
  ctx.globalAlpha = power
  ctx.fillStyle = gradient
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  ctx.globalAlpha = 1
}

// Work in screen pixels so the shock front stays circular on every layout.
export function discharge(
  ctx: Context,
  center: Point,
  reach: number,
  { heat, contraction, burst, elapsed }: Overload,
) {
  const [x, y] = center
  ctx.save()
  ctx.translate(x, y)
  ctx.globalCompositeOperation = 'lighter'
  // The reflected light originates at the same junction as the shock front.
  const radius = reach * 0.62
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, radius)
  halo.addColorStop(0, '#ff2a125e')
  halo.addColorStop(1, '#f4080000')
  ctx.globalAlpha = heat * (0.55 + 0.45 * Math.sin(burst * Math.PI))
  ctx.fillStyle = halo
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2)
  const core = contraction + heat * (0.2 + 0.06 * Math.sin(elapsed * 3))
  flare(ctx, 0, 0, reach * (0.17 + core * 0.29), Math.min(1, core))
  if (burst > 0 && burst < 1) {
    const fade = (1 - burst) ** 2
    const radius = reach * burst
    const front = ctx.createRadialGradient(0, 0, radius * 0.64, 0, 0, radius * 1.05)
    front.addColorStop(0, '#fe170000')
    front.addColorStop(0.82, '#f33a1a55')
    front.addColorStop(0.88, '#ffb87ccc')
    front.addColorStop(1, '#fa001000')
    ctx.fillStyle = front
    ctx.globalAlpha = fade
    ctx.fillRect(-radius * 1.1, -radius * 1.1, radius * 2.2, radius * 2.2)
    // A fixed angular step keeps each ember on its own path between frames.
    for (let i = 1; i <= 84; i++) {
      const angle = i * 2.39996
      const distance = (0.12 + ((i * 0.731) % 0.94)) * reach * (1 - fade)
      const dx = Math.cos(angle)
      const dy = Math.sin(angle)
      ctx.beginPath()
      ctx.moveTo(dx * distance, dy * distance)
      const tail = distance - (3 + (i % 14)) * fade
      ctx.lineTo(dx * tail, dy * tail)
      ctx.strokeStyle = i % 4 ? '#ff5939' : '#ffdfad'
      ctx.lineWidth = 0.8 + (i % 3) * 0.5
      ctx.stroke()
    }
  }
  ctx.restore()
}

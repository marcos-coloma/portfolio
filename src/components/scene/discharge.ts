import { radialLight } from './lights'
import type { Point } from './motion'
import type { Overload } from './overload'

type Context = CanvasRenderingContext2D

const halo = radialLight(256, [
  [0, '#9db4e85e'],
  [1, '#6f86bb00'],
])
const front = radialLight(
  840,
  [
    [0, '#6f86bb00'],
    [0.82, '#a9bbe355'],
    [0.88, '#ffffffcc'],
    [1, '#6f86bb00'],
  ],
  0.64 / 1.05,
)
export const flare = radialLight(512, [
  [0, '#ffffff'],
  [0.08, '#cfdcff'],
  [0.28, '#8fa6d877'],
  [1, '#6f86bb00'],
])

const embers = Array.from({ length: 84 }, (_, index) => {
  const i = index + 1
  const angle = i * 2.39996
  return {
    dx: Math.cos(angle),
    dy: Math.sin(angle),
    travel: 0.12 + ((i * 0.731) % 0.94),
    length: 3 + (i % 14),
    color: i % 4 ? '#b4c6f0' : '#ffffff',
    width: 0.8 + (i % 3) * 0.5,
  }
})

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
  halo(ctx, 0, 0, reach * 0.62, heat * (0.55 + 0.45 * Math.sin(burst * Math.PI)))
  const core = contraction + heat * (0.2 + 0.06 * Math.sin(elapsed * 3))
  flare(ctx, 0, 0, reach * (0.17 + core * 0.29), Math.min(1, core))
  if (burst > 0 && burst < 1) {
    const fade = (1 - burst) ** 2
    front(ctx, 0, 0, reach * burst * 1.05, fade)
    ctx.globalAlpha = fade
    for (const { dx, dy, travel, length, color, width } of embers) {
      const distance = travel * reach * (1 - fade)
      ctx.beginPath()
      ctx.moveTo(dx * distance, dy * distance)
      const tail = distance - length * fade
      ctx.lineTo(dx * tail, dy * tail)
      ctx.strokeStyle = color
      ctx.lineWidth = width
      ctx.stroke()
    }
  }
  ctx.restore()
}

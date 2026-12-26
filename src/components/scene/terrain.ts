import { dot, dotRatio, drawTerrain, glow, height, interpolate, ridges, width } from './landscape'
import type { Frame, View } from './motion'
import { flare } from './discharge'

export type Light = { x: number; power: number }

// Move a single strip of light along all three crests. The solid ends extend
// beyond the landscape even when the highlight travels slightly off screen.
function crestLight(ctx: CanvasRenderingContext2D) {
  const strip = document.createElement('canvas')
  const center = width + 400
  strip.width = 2 * center
  strip.height = 2
  const layer = strip.getContext('2d', { willReadFrequently: true })!
  const ramp = layer.createLinearGradient(center - 290, 0, center + 290, 0)
  ramp.addColorStop(0, '#8fa6d899')
  ramp.addColorStop(0.46, '#c3d1f2')
  ramp.addColorStop(0.5, '#ffffff')
  ramp.addColorStop(0.54, '#c3d1f2')
  ramp.addColorStop(1, '#8fa6d899')
  layer.fillStyle = ramp
  layer.fillRect(0, 0, strip.width, strip.height)
  const pattern = ctx.createPattern(strip, 'repeat')!
  return (head: number) => {
    pattern.setTransform({ e: head - center })
    return pattern
  }
}

// Cache the expensive procedural mesh once per size. Only the sky needs the full height.
export function prepareTerrain(ctx: CanvasRenderingContext2D, view: View, closing = false) {
  const { w, h, mobile } = view
  const transform = ctx.getTransform()
  const sx = Math.abs(transform.a),
    sy = transform.d
  function cache() {
    const layers = [0, 390, 410].map((top) => {
      const canvas = document.createElement('canvas')
      canvas.width = Math.ceil(width * sx)
      canvas.height = Math.ceil((height - top) * sy)
      const layer = canvas.getContext('2d')!
      layer.scale(canvas.width / width, canvas.height / (height - top))
      layer.translate(0, -top)
      return { canvas, layer, top }
    })
    const crests = drawTerrain(layers.map(({ layer }) => layer))
    return layers.map((layer, i) => {
      const crest = new Path2D()
      for (const [x, y] of crests[i === 0 ? 0 : i + 1]) crest.lineTo(x, y)
      return { ...layer, crest }
    })
  }
  let layers: ReturnType<typeof cache> | undefined
  let current: ReturnType<typeof crestLight> | undefined
  const toScreen = w / ctx.canvas.width
  const logicalX = (x: number) => (x / toScreen - transform.e) / transform.a
  let arrival: number | undefined
  return ({ time, moving, scroll, pointer, strength, wave, overload }: Frame, light?: Light) => {
    if (!moving) {
      layers = undefined
      ctx.clearRect(0, 0, width, height)
      drawTerrain([ctx, ctx, ctx])
      return
    }
    layers ??= cache()
    if (closing && arrival === undefined && scroll >= (h / (innerHeight + h)) * 0.85) arrival = time
    const intensity = closing ? 0.35 : 0.75
    const pan = (pointer[0] / w - 0.5) * strength * intensity
    const tilt = (pointer[1] / h - 0.5) * strength * intensity
    const travel = closing ? scroll - 0.25 : Math.max(0, scroll - innerHeight / (innerHeight + h))
    const cursor = logicalX(pointer[0])
    const impact = wave && logicalX(wave.origin[0])
    const shock = overload ? Math.sin(Math.PI * overload.burst) ** 2 : 0
    const sweep = arrival === undefined ? -1 : (time - arrival) / 4.8
    ctx.clearRect(-30, -20, width + 60, height + 40)
    layers.forEach(({ canvas, top, crest }, i) => {
      const depth = (i + 1) / 3
      const phase = time * 0.43 + i * 1.7
      const dx = depth * (pan * 22 + Math.sin(phase) * 2)
      const dy =
        depth * (tilt * 9 + travel * (mobile ? 26 : 36) + Math.cos(phase) * 1.4 - shock * 9)
      ctx.save()
      // A small overscan keeps the moving silhouette flush with both sides.
      ctx.translate(width / 2 + dx, height + dy)
      ctx.transform(
        1.018,
        0.0016 * Math.sin(phase) * intensity,
        0,
        1.01 + 0.006 * Math.sin(phase),
        0,
        0,
      )
      ctx.translate(-width / 2, -height)
      ctx.drawImage(canvas, 0, top, width, height - top)
      const ridge = ridges[i === 0 ? 1 : i + 1]
      if (overload) {
        const { heat, elapsed, burst } = overload
        const position = burst < 1 ? burst : 0.5 + 0.54 * Math.sin(elapsed * 1.9 + i * 0.6)
        const head = logicalX((1 - position) * w)
        current ??= crestLight(ctx)
        ctx.save()
        ctx.globalCompositeOperation = 'lighter'
        ctx.strokeStyle = current(head)
        for (const size of [48, 15, 2]) {
          ctx.lineWidth = size
          ctx.globalAlpha = heat * (size === 2 ? 0.92 : 1.3 / size)
          ctx.stroke(crest)
        }
        if (burst > 0) {
          ctx.globalAlpha = 1
          flare(ctx, head, interpolate(ridge, head, false), 80 + 60 * shock, heat * 0.85)
        }
        ctx.restore()
      }
      const ratio = dotRatio(ctx.getTransform())
      for (let j = 1; j < ridge.length - 1; j++) {
        const [x, y] = ridge[j]
        const near = strength * intensity * Math.max(0, 1 - Math.abs(cursor - x) / 170)
        const flash = light
          ? light.power * Math.max(0, 1 - Math.abs(logicalX(light.x) - x) / 240)
          : 0
        const ripple =
          wave && impact !== undefined
            ? Math.max(0, 1 - Math.abs(Math.abs(x - impact) - wave.age * 520) / 150) *
              (1 - wave.age / 2)
            : 0
        const end = 0.65 * Math.max(0, 1 - Math.abs((width - x) / width - sweep) / 0.18)
        const energy =
          0.25 * (1 + Math.sin(time * 1.2 - j * 1.6 + i)) + near * 0.62 + flash + ripple + end
        glow(ctx, [x, y], 26, energy * 0.56)
        if (overload) flare(ctx, x, y, 90, overload.heat * (0.52 + shock * 0.4))
        dot(ctx, ridge[j], 1.5 + energy, Math.min(1, energy * 0.9), ratio)
      }
      if (i === 0 && light) {
        const x = logicalX(light.x)
        glow(ctx, [x, interpolate(ridge, x, false)], 85, 0.48 * light.power)
      }
      ctx.restore()
    })
  }
}

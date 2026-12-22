import { dot, drawTerrain, glow, height, interpolate, ridges, width } from './landscape'
import type { Frame, View } from './motion'

export type Light = { x: number; power: number }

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
    drawTerrain(layers.map(({ layer }) => layer))
    return layers
  }
  let layers: ReturnType<typeof cache> | undefined
  const toScreen = w / ctx.canvas.width
  const logicalX = (x: number) => (x / toScreen - transform.e) / transform.a
  let arrival: number | undefined
  let previous = -1
  return ({ time, moving, scroll, pointer, strength, wave }: Frame, light?: Light) => {
    if (!moving) {
      layers = undefined
      ctx.clearRect(0, 0, width, height)
      drawTerrain([ctx, ctx, ctx])
      previous = -1
      return
    }
    if (time - previous < 0.031 && strength < 0.01 && !wave && !light) return
    layers ??= cache()
    previous = time
    if (closing && arrival === undefined && scroll >= (h / (innerHeight + h)) * 0.85) arrival = time
    const intensity = closing ? 0.48 : 1
    const pan = (pointer[0] / w - 0.5) * strength * intensity
    const tilt = (pointer[1] / h - 0.5) * strength * intensity
    const travel = closing ? scroll - 0.25 : Math.max(0, scroll - innerHeight / (innerHeight + h))
    const cursor = logicalX(pointer[0])
    const impact = wave && logicalX(wave.origin[0])
    ctx.clearRect(-30, -20, width + 60, height + 40)
    layers.forEach(({ canvas, top }, i) => {
      const depth = (i + 1) / 3
      const phase = time * 0.43 + i * 1.7
      const dx = depth * (pan * 22 + Math.sin(phase) * 2)
      const dy = depth * (tilt * 9 + travel * (mobile ? 26 : 36) + Math.cos(phase) * 1.4)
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
      const sweep = arrival === undefined ? -1 : (time - arrival) / 3.8
      for (let j = 1; j < ridge.length - 1; j++) {
        const [x, y] = ridge[j]
        const near = strength * Math.max(0, 1 - Math.abs(cursor - x) / 170)
        const flash = light
          ? light.power * Math.max(0, 1 - Math.abs(logicalX(light.x) - x) / 240)
          : 0
        const ripple =
          wave && impact !== undefined
            ? Math.max(0, 1 - Math.abs(Math.abs(x - impact) - wave.age * 520) / 150) *
              (1 - wave.age / 2)
            : 0
        const end = Math.max(0, 1 - Math.abs((width - x) / width - sweep) / 0.15)
        const energy =
          0.25 * (1 + Math.sin(time * 1.2 - j * 1.6 + i)) + near * 0.62 + flash + ripple + end
        glow(ctx, [x, y], 26, energy * 0.56)
        dot(ctx, [x, y], 1.5 + energy, Math.min(1, energy * 0.9))
      }
      if (i === 0 && light) {
        const x = logicalX(light.x)
        glow(ctx, [x, interpolate(ridge, x, false)], 85, 0.48 * light.power)
      }
      ctx.restore()
    })
  }
}

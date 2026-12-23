import { useEffect, useRef } from 'react'
import { animate, fit, type Frame, type Point, type View } from './motion'
import { dot, glow, line } from './landscape'
import styles from '../Shared.module.css'

const bands = [
  [0, 0, 1, 1, 1],
  [65, 79, 0.97, 0.85, 0.72],
  [110, 190, 0.94, 0.64, 0.48],
  [-74, 12, 1.03, 1.26, 0.52],
  [-125, 65, 1.04, 1.23, 0.3],
]
function contours(ctx: CanvasRenderingContext2D, view: View, frame: Frame, about: boolean) {
  const { w, h, mobile } = view
  const { time, scroll } = frame
  const span = mobile ? Math.max(570, w) : w
  ctx.save()
  ctx.translate(w - span + (scroll - 0.5) * 16, 0)
  ctx.scale(span / 1600, h / 540)
  const bend = 7 * Math.sin(time * 0.42)
  const curve = new Path2D(
    `M-80 164 C98 168 119 ${397 + bend} 345 324 S487 ${198 - bend} 678 241 S912 403 1117 ${260 + bend} S1333 176 1433 123 S1538 ${13 - bend} 1680 40`,
  )
  ctx.strokeStyle = '#d9dcea'
  for (const [x, y, sx, sy, alpha] of bands) {
    ctx.save()
    ctx.translate(x, y + 4 * Math.sin(time * 0.36 + x))
    ctx.scale(sx, sy)
    ctx.lineWidth = 0.9
    for (const [offset, opacity] of [
      [0, 0.32],
      [6, 0.16],
      [14, 0.13],
      [24, 0.11],
      [36, 0.09],
    ]) {
      ctx.save()
      ctx.translate(0, offset)
      ctx.globalAlpha = opacity * alpha
      ctx.stroke(curve)
      ctx.restore()
    }
    if (x === 0) {
      const head = (time % 18) * 154
      ctx.setLineDash([38, 3000])
      ctx.lineDashOffset = -head
      ctx.lineWidth = 1.8
      ctx.globalAlpha = about ? 0.18 : 0.34
      ctx.stroke(curve)
    }
    ctx.restore()
  }
  ctx.restore()
}

const vertices: Point[] = [
  [-20, 77],
  [88, 144],
  [238, 69],
  [302, 186],
  [158, 255],
  [34, 272],
  [-20, 228],
  [-20, 310],
  [103, 392],
  [232, 389],
  [-22, 475],
  [-30, 540],
  [55, 615],
  [194, 526],
  [218, 690],
  [341, 472],
]
const edges = [
  [0, 1, 2, 3, 4, 1, 5, 6],
  [7, 5, 4, 2],
  [5, 8, 4, 9, 8, 10],
  [11, 12, 8, 13, 12, 14, 13, 9, 15, 14],
  [6, 1, 3, 9, 5, 12],
  [10, 13, 4, 15, 8],
]
function connections(ctx: CanvasRenderingContext2D, view: View, frame: Frame, about: boolean) {
  const { w, h, mobile } = view
  const { time, pointer, strength } = frame
  const span = mobile ? 720 : w
  const tile = mobile ? 430 : h
  const edgeDistance = Math.min(pointer[0], w - pointer[0]) / w
  const edgeStrength = strength * Math.max(0, Math.min(1, (0.21 - edgeDistance) / 0.13))
  for (let top = 0; top < h; top += tile) {
    for (const right of mobile ? [true] : [true, false]) {
      const sx = ((right ? -1 : 1) * span) / 1600,
        sy = ((right ? -1 : 1) * tile) / 740
      const ox = right ? w + (mobile ? 10 : 0) : 0,
        oy = top + (right ? tile : 0)
      const points = vertices.map(([x, y], i): Point => {
        const phase = i * 1.8 + time * 0.48 + top
        const px = ox + (x + Math.sin(phase) * 6) * sx,
          py = oy + (y + Math.cos(phase * 0.7) * 5) * sy
        return [px, py]
      })
      const energy = points.map(([x, y], i) => {
        const d = Math.hypot(pointer[0] - (about ? w - x : x), pointer[1] - y)
        const near = edgeStrength * Math.max(0, 1 - d / 115)
        return 0.5 + 0.38 * Math.sin(time * 0.82 - i + top) + near * 1.15
      })
      for (const [index, edge] of edges.entries()) {
        for (let j = 1; j < edge.length; j++) {
          const a = edge[j - 1],
            b = edge[j]
          line(
            ctx,
            [points[a], points[b]],
            (index < 4 ? 0.14 : 0.07) + 0.065 * (energy[a] + energy[b]),
            mobile ? 0.6 : 0.94,
          )
        }
      }
      for (const i of [1, 5, 8, 12, 2, 3, 4, 13, 9, 14]) {
        const radius = mobile ? 1.25 : 2.2
        glow(ctx, points[i], radius * 7, 0.26 + energy[i] * 0.38)
        dot(ctx, points[i], radius, Math.min(1, 0.56 + energy[i] * 0.34))
      }
    }
  }
}
export function Ambient({ id }: { id: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    return animate(
      canvas,
      (view) => {
        fit(ctx, { ...view, density: Math.min(view.density, 1.25) })
        const { w, h } = view
        const about = id === 'sobre-mi'
        return (frame) => {
          ctx.clearRect(0, 0, w, h)
          if (!frame.moving) return
          ctx.save()
          ctx.translate(0, (frame.scroll - 0.5) * 26)
          if (id !== 'conocimientos') contours(ctx, view, frame, about)
          if (id !== 'proyectos') {
            if (about) ctx.globalAlpha = 0.45
            connections(ctx, view, frame, about)
          }
          ctx.restore()
        }
      },
      20,
    )
  }, [id])
  if (!['proyectos', 'conocimientos', 'sobre-mi'].includes(id)) return null
  return <canvas className={styles.ambient} ref={ref} aria-hidden="true" />
}

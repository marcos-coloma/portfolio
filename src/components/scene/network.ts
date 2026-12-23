import { desktopStrands, mobileStrands, randomSource, sample, line, glow, dot } from './landscape'
import type { Frame, Point, View } from './motion'
import type { Light } from './terrain'

type Node = {
  base: Point
  point: Point
  count: number
  radius: number
  energy: number
  offset: Point
  highlight: number
}
const steps = 22
export function prepareNetwork(ctx: CanvasRenderingContext2D, { w, h, mobile }: View) {
  const random = randomSource(4921)
  const strands = mobile ? mobileStrands : desktopStrands
  const unique = new Map<string, Node>()
  const paths = strands.map((strand) =>
    strand.map((base) => {
      const key = base.join(',')
      const node: Node = unique.get(key) ?? {
        base,
        point: [...base],
        count: 0,
        radius: 0,
        energy: 0,
        offset: [0, 0],
        highlight: 0,
      }
      node.count++
      unique.set(key, node)
      return node
    }),
  )
  const nodes = [...unique.values()]
  const links: { a: Node; b: Node; opacity: number }[] = []
  for (const [i, a] of nodes.entries()) {
    for (const b of nodes.slice(i + 1)) {
      if (Math.hypot(a.base[0] - b.base[0], a.base[1] - b.base[1]) < 146 && random() < 0.58)
        links.push({ a, b, opacity: random() * 0.25 + 0.045 })
    }
  }
  // Share the spline between filaments. Keep all random details stable across frames.
  const bands = paths.map((path, layer) => {
    const bright = [0, 2, 3].includes(layer)
    const points = path.map((node) => node.point)
    const size = (path.length - 1) * steps
    const curve = Array.from({ length: size }, (_, j) =>
      sample(points, Math.floor(j / steps), (j % steps) / steps),
    )
    const threads = Array.from({ length: bright ? 16 : 7 }, (_, thread) => {
      const spread = (random() - 0.5) * 46,
        frequency = random() * 1.4 + 1
      const dust: { index: number; radius: number; alpha: number }[] = []
      const offsets = new Float32Array(size)
      for (let j = 0; j < size; j++) {
        const [x] = curve[j]
        if (thread)
          offsets[j] = spread * Math.sin((x / 90) * frequency + layer) * Math.sin((j / steps) * 1.4)
        if (random() < 0.013)
          dust.push({ index: j, radius: random() * 0.95, alpha: random() * 0.8 })
      }
      return {
        offsets,
        dust,
        alpha: thread === 0 ? (bright ? 0.68 : 0.32) : random() * (bright ? 0.145 : 0.085),
        weight: thread === 0 ? 1.35 : 0.76,
      }
    })
    return { path, points, threads, curve }
  })
  for (const node of nodes)
    node.radius = node.count > 1 ? Math.min(5.6, node.count + random() * 2) : random() * 1.65 + 0.65
  const matrix = ctx.getTransform()
  const sx = (matrix.a * w) / ctx.canvas.width,
    sy = (matrix.d * h) / ctx.canvas.height
  const ox = (matrix.e * w) / ctx.canvas.width,
    oy = (matrix.f * h) / ctx.canvas.height
  const reach = mobile ? 96 : 175
  const routes = mobile ? [1, 0, 11, 3] : [5, 2, 3, 1]
  return ({ time, dt, moving, pointer, strength, wave }: Frame): Light | undefined => {
    ctx.clearRect(-ox / sx, -oy / sy, w / sx, h / sy)
    // A fast pass should not flash each node or snap its filaments across the cursor.
    const response = moving && dt > 0 ? 1 - Math.exp(-dt * 15) : 1
    for (const [index, node] of nodes.entries()) {
      const [x, y] = node.base
      const dx = pointer[0] - (x * sx + ox),
        dy = pointer[1] - (y * sy + oy)
      const pull =
        strength > 0.001 ? strength * Math.max(0, 1 - Math.hypot(dx, dy) / reach) ** 2 : 0
      node.offset[0] += (dx * pull * 0.42 - node.offset[0]) * response
      node.offset[1] += (dy * pull * 0.42 - node.offset[1]) * response
      node.highlight += (Math.min(0.78, 1.5 * pull) - node.highlight) * response
      const drift = moving ? (mobile ? 7 : 5) : 0
      const phase = index * 2.4 + time * (0.53 + 0.08 * (index % 5))
      let energy = 0
      if (wave) {
        const rx = x * sx + ox - wave.origin[0],
          ry = y * sy + oy - wave.origin[1]
        const distance = Math.hypot(rx, ry)
        energy =
          Math.max(0, 1 - Math.abs(distance - wave.age * reach * 2.4) / (reach * 0.63)) *
          (1 - wave.age / 2)
      }
      node.energy = Math.min(1, node.highlight + energy)
      node.point[0] = x + drift * Math.sin(phase) + node.offset[0] / sx
      node.point[1] = y + drift * 1.32 * Math.cos(phase * 0.71) + node.offset[1] / sy - energy * 5
    }
    for (const { a, b, opacity } of links)
      line(ctx, [a.point, b.point], opacity + (a.energy + b.energy) * 0.24, 0.85)
    if (wave && wave.age < 0.45) {
      const [x, y] = wave.origin
      const fade = (1 - wave.age / 0.45) ** 2
      glow(ctx, [(x - ox) / sx, (y - oy) / sy], (24 + wave.age * 80) / sx, 0.58 * fade)
    }
    let light: Light | undefined
    const cycle = Math.floor(time / 5)
    const travel = (time % 5) / 4.35
    for (const [layer, { points, path, threads, curve }] of bands.entries()) {
      for (let j = 0; j < curve.length; j++)
        curve[j] = sample(points, Math.floor(j / steps), (j % steps) / steps)
      for (const { offsets, dust, alpha, weight } of threads) {
        ctx.beginPath()
        for (let j = 0; j < curve.length; j++) {
          const [x, y] = curve[j]
          ctx.lineTo(x, y + offsets[j])
        }
        ctx.lineWidth = weight
        ctx.strokeStyle = 'rgba(221,224,238,' + alpha + ')'
        ctx.stroke()
        for (const mote of dust) {
          const [x, y] = curve[mote.index]
          dot(ctx, [x, y + offsets[mote.index]], mote.radius, mote.alpha)
        }
      }
      for (let j = 1; j < path.length; j++) {
        const power = (path[j - 1].energy + path[j].energy) * 0.35
        if (power > 0.02) line(ctx, curve.slice((j - 1) * steps, j * steps + 1), power, 1.75)
      }
      if (!moving || layer !== routes[cycle % routes.length] || travel >= 1) continue
      const reverse = cycle % 2 === 0
      const position = (reverse ? 1 - travel : travel) * (curve.length - 1)
      const head = Math.floor(position)
      const segment = Math.floor(position / steps)
      const power = Math.min(1, travel * 9, (1 - travel) * 9)
      const point = sample(points, segment, position / steps - segment)
      for (let j = 1; j < steps; j++) {
        const k = head + (reverse ? j : -j)
        if (k <= 0 || k >= curve.length - 1) break
        line(ctx, [curve[k], curve[k + (reverse ? -1 : 1)]], power * (1 - j / steps), 2.2)
      }
      glow(ctx, point, 29, power * 0.9)
      dot(ctx, point, 2.8, power)
      const x = point[0] * sx + ox
      const y = point[1] * sy + oy
      const proximity = Math.max(0, Math.min(1, (y / h - (mobile ? 0.67 : 0.53)) * 9))
      if (proximity > 0 && x > 0 && x < w) light = { x, power: proximity * power }
    }
    for (const [index, { point, radius: r, energy }] of nodes.entries()) {
      const breath = moving ? 0.5 + 0.5 * Math.sin(time * 1.1 + index * 2) : 1
      glow(ctx, point, r * 8, 0.28 + energy * 0.52)
      glow(ctx, point, r * 3, 0.46)
      dot(ctx, point, r, 0.94)
      glow(ctx, point, r * 7, 0.4 * breath)
      dot(ctx, point, r * (1.08 + 0.48 * energy), Math.max(breath, energy))
    }
    return light
  }
}

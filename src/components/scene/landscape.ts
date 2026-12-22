// Logical coordinates keep the horizon and mesh aligned across display densities.
export const width = 1600
export const height = 620
type Point = [number, number]
type Context = CanvasRenderingContext2D
function randomSource(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
function line(ctx: Context, points: Point[], alpha: number, weight = 1) {
  ctx.beginPath()
  for (const [x, y] of points) ctx.lineTo(x, y)
  ctx.lineWidth = weight
  ctx.strokeStyle = 'rgba(221,224,238,' + alpha + ')'
  ctx.stroke()
}
function glow(ctx: Context, [x, y]: Point, radius: number, alpha: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius)
  g.addColorStop(0, 'rgba(248,249,255,' + alpha + ')')
  g.addColorStop(0.21, 'rgba(226,229,250,' + alpha * 0.32 + ')')
  g.addColorStop(0.54, 'rgba(214,217,235,' + alpha * 0.083 + ')')
  g.addColorStop(1, 'rgba(204,208,234,0)')
  ctx.fillStyle = g
  ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius)
}
function dot(ctx: Context, [x, y]: Point, r: number, opacity: number) {
  ctx.fillStyle = 'rgba(249,250,255,' + opacity + ')'
  ctx.beginPath()
  // Keep the nodes circular when the scene scales differently along each axis.
  const { a, d } = ctx.getTransform()
  const ratio = Math.sqrt(d / a)
  ctx.ellipse(x, y, r * ratio, r / ratio, 0, 0, Math.PI * 2)
  ctx.fill()
}
function interpolate(points: Point[], x: number, smooth: boolean) {
  let i = 1
  while (i < points.length - 1 && x > points[i][0]) i++
  const [start, y0] = points[i - 1]
  const [end, y1] = points[i]
  const u = (x - start) / (end - start)
  return y0 + (y1 - y0) * (smooth ? u * u * (3 - 2 * u) : u)
}

const ridges: Point[][] = [
  [
    [0, 421],
    [60, 444],
    [144, 510],
    [320, 575],
    [610, 560],
    [795, 517],
    [902, 480],
    [945, 488],
    [1005, 469],
    [1040, 474],
    [1100, 449],
    [1150, 460],
    [1225, 430],
    [1267, 435],
    [1347, 380],
    [1395, 403],
    [1480, 365],
    [1528, 352],
    [1600, 370],
  ],
  [
    [0, 508],
    [95, 532],
    [193, 565],
    [440, 554],
    [685, 549],
    [811, 521],
    [906, 480],
    [1044, 501],
    [1210, 470],
    [1384, 422],
    [1460, 390],
    [1530, 351],
    [1600, 377],
  ],
  [
    [0, 519],
    [157, 554],
    [315, 571],
    [428, 550],
    [595, 578],
    [733, 550],
    [830, 530],
    [981, 506],
    [1102, 521],
    [1225, 499],
    [1384, 539],
    [1519, 506],
    [1600, 491],
  ],
  [
    [0, 564],
    [164, 534],
    [348, 573],
    [503, 578],
    [684, 534],
    [881, 576],
    [1019, 547],
    [1150, 496],
    [1320, 534],
    [1440, 541],
    [1600, 507],
  ],
  [
    [0, 565],
    [260, 605],
    [510, 586],
    [710, 570],
    [913, 604],
    [1135, 584],
    [1280, 599],
    [1492, 562],
    [1600, 574],
  ],
]
export function drawTerrain(ctx: Context) {
  const random = randomSource(772)
  for (let i = 0; i < 340; i++) {
    const x = random() * width,
      y = random() * height
    dot(ctx, [x, y], random() * 0.95, random() * 0.35)
  }
  // Haze is drawn behind each silhouette. Layers further away have sharper peaks.
  ridges.forEach((anchors, layer) => {
    const rough = layer < 2
    const ridge: Point[] = []
    const segment = (a: Point, b: Point, amplitude: number) => {
      if (b[0] - a[0] < 4) {
        ridge.push(a)
        return
      }
      const mid: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (random() - 0.5) * amplitude]
      segment(a, mid, amplitude * 0.62)
      segment(mid, b, amplitude * 0.62)
    }
    for (let x = 0; x < width; x += 32) {
      segment(
        [x, interpolate(anchors, x, !rough)],
        [x + 32, interpolate(anchors, x + 32, !rough)],
        rough ? 6 : 1.5,
      )
    }
    ridge.push(anchors[anchors.length - 1])
    for (let x = 0; x < width + 24; x += 24) {
      const y = interpolate(ridge, x, false)
      glow(ctx, [x, y + 9], rough ? 130 : 74, layer === 0 ? 0.117 : layer === 1 ? 0.047 : 0.066)
      glow(ctx, [x, y], 36, 0.072)
    }
    ctx.beginPath()
    for (const [x, y] of ridge) ctx.lineTo(x, y)
    ctx.lineTo(width, height + 10)
    ctx.lineTo(0, height + 10)
    const shade = ctx.createLinearGradient(0, 350, 0, height)
    shade.addColorStop(0, '#16171b')
    shade.addColorStop(1, '#08080b')
    ctx.fillStyle = shade
    ctx.fill()
    const vertices: Point[][] = []
    for (let i = 0; i < ridge.length; i += rough ? 6 : 12) {
      const [x, y] = ridge[i]
      const column: Point[] = [[x, y]]
      const slope =
        interpolate(anchors, x + 10, !rough) - interpolate(anchors, Math.max(x - 10, 0), !rough)
      const drift = -slope * 0.077 + Math.sin(x * 0.023 + layer) * 0.4
      for (let row = 1; row <= 7; row++) {
        const depth = row ** 1.6 * (rough ? 5 : 4) * (random() * 0.43 + 0.8)
        const px = x + drift * depth
        const py = Math.max(
          y + depth,
          interpolate(anchors, Math.min(width, Math.max(0, px)), !rough) + depth * 0.17,
        )
        const point: Point[] = [column[row - 1], [px, py]]
        line(ctx, point, random() * 0.16, 0.72)
        column.push([px, py])
        const previous = vertices.at(-1)
        if (previous) {
          line(ctx, [previous[row], [px, py]], random() * 0.11, 0.7)
          if (random() > 0.32) line(ctx, [previous[row - 1], [px, py]], random() * 0.1, 0.6)
        }
        dot(ctx, [px, py], random() * 1.1, random() * 0.5)
      }
      vertices.push(column)
    }
    line(ctx, ridge, rough ? 0.38 : 0.61, rough ? 0.95 : 1.25)
    // Fine contours follow the front ridges.
    for (let i = 1; i < 9; i++) {
      const contour: Point[] = ridge.map(([x, y]) => [
        x,
        y + i * (2.6 + Math.sin(x / 62 + i * 0.23) * 2),
      ])
      line(ctx, contour, random() * 0.14, 0.65)
    }
    for (let i = 0; i < ridge.length; i += 2) {
      if (random() > 0.52) continue
      dot(ctx, ridge[i], random() * 1.18, random() * 0.91)
    }
    if (layer === 3) {
      for (const [x, y] of anchors.slice(1, -1)) {
        const r = random() * 1.8 + 1
        glow(ctx, [x, y], r * 10, 0.68)
        dot(ctx, [x, y], r, 1)
      }
    }
  })
}

// The portrait composition follows the right margin before crossing the horizon.
export const mobileView = { width: 800, height: 1400 }
// prettier-ignore
const mobileStrands: Point[][] = [
  [[-40,1080],[100,1016],[202,1040],[334,988],[488,1004],[620,937],[730,950],[850,860]],
  [[-40,953],[98,968],[202,1040],[310,1104],[440,1057],[620,937],[689,733],[820,642]],
  [[-30,1120],[100,1016],[220,964],[334,988],[485,953],[629,923],[738,789],[849,722]],
  [[-30,1002],[98,968],[220,964],[374,1056],[488,1004],[629,923],[689,733],[800,615]],
  [[-40,1066],[95,1096],[202,1040],[334,988],[440,1057],[571,1050],[730,950],[830,912]],
  [[528,948],[682,805],[777,621],[709,447],[650,334],[731,191],[848,118]],
  [[861,891],[738,789],[777,621],[838,487],[742,321],[731,191],[660,74],[690,-40]],
  [[818,723],[689,733],[661,558],[709,447],[742,321],[858,247]],
  [[519,471],[650,334],[617,228],[731,191],[811,18]],
  [[891,485],[742,321],[650,334],[602,165],[491,104],[429,-45]],
  [[837,16],[731,191],[618,276],[650,334],[709,447],[831,508]],
  [[-35,1196],[95,1096],[234,1091],[334,988],[485,953],[620,937],[847,879]],
]
const desktopStrands: Point[][] = [
  [
    [595, 304],
    [706, 254],
    [808, 248],
    [884, 267],
    [970, 215],
    [1025, 187],
    [1114, 210],
    [1165, 247],
    [1288, 233],
    [1391, 143],
    [1434, 123],
    [1554, 149],
    [1640, 135],
  ],
  [
    [713, 349],
    [807, 303],
    [882, 236],
    [961, 201],
    [1028, 114],
    [1102, 122],
    [1190, 134],
    [1250, 88],
    [1348, 71],
    [1434, 123],
    [1528, 53],
    [1630, -18],
  ],
  [
    [650, 282],
    [738, 242],
    [808, 248],
    [846, 274],
    [962, 343],
    [1059, 341],
    [1168, 283],
    [1256, 340],
    [1326, 330],
    [1383, 287],
    [1425, 294],
    [1554, 149],
    [1640, 93],
  ],
  [
    [634, 510],
    [737, 448],
    [850, 378],
    [939, 416],
    [1059, 341],
    [1168, 283],
    [1224, 173],
    [1250, 88],
    [1348, 71],
    [1434, 123],
    [1554, 149],
    [1640, 119],
  ],
  [
    [639, 248],
    [760, 205],
    [830, 178],
    [912, 190],
    [970, 215],
    [1056, 306],
    [1168, 283],
    [1288, 233],
    [1383, 287],
    [1494, 191],
    [1554, 149],
    [1630, 44],
  ],
  [
    [666, 479],
    [820, 440],
    [939, 416],
    [994, 452],
    [1059, 341],
    [1165, 247],
    [1250, 88],
    [1348, 98],
    [1434, 123],
    [1560, 79],
    [1640, 12],
  ],
  [
    [665, 310],
    [808, 248],
    [884, 267],
    [967, 274],
    [1059, 341],
    [1168, 283],
    [1288, 233],
    [1391, 202],
    [1494, 191],
    [1554, 149],
    [1640, 164],
  ],
]
// Sample a Catmull-Rom spline between adjacent nodes.
function sample(nodes: Point[], index: number, u: number): Point {
  const a = nodes[Math.max(0, index - 1)],
    b = nodes[index],
    c = nodes[index + 1],
    d = nodes[Math.min(nodes.length - 1, index + 2)]
  function axis(k: number) {
    return (
      b[k] +
      0.5 *
        u *
        (c[k] -
          a[k] +
          u * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + u * (3 * (b[k] - c[k]) + d[k] - a[k])))
    )
  }
  return [axis(0), axis(1)]
}

export function drawNetwork(ctx: Context, light: Context, mobile: boolean) {
  const strands = mobile ? mobileStrands : desktopStrands
  const random = randomSource(4921)
  const seen = new Set<string>()
  const nodes = strands.flat().filter((p) => {
    const key = p.join(',')
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
  for (const [i, node] of nodes.entries()) {
    for (const other of nodes.slice(i + 1)) {
      const dist = Math.hypot(node[0] - other[0], node[1] - other[1])
      if (dist < 146 && random() < 0.58) line(ctx, [node, other], random() * 0.25 + 0.045, 0.85)
    }
  }
  strands.forEach((strand, layer) => {
    const bright = [0, 2, 3].includes(layer)
    for (let thread = 0; thread < (bright ? 16 : 7); thread++) {
      const path: Point[] = []
      const spread = (random() - 0.5) * 46
      const frequency = random() * 1.4 + 1
      for (let i = 0; i < strand.length - 1; i++) {
        for (let j = 0; j < 22; j++) {
          const [x, y] = sample(strand, i, j / 22)
          const offset =
            thread === 0
              ? 0
              : spread * Math.sin((x / 90) * frequency + layer) * Math.sin((i + j / 22) * 1.4)
          const point: Point = [x, y + offset]
          path.push(point)
          if (random() < 0.013) dot(ctx, point, random() * 0.95, random() * 0.8)
        }
      }
      line(
        ctx,
        path,
        thread === 0 ? (bright ? 0.68 : 0.32) : random() * (bright ? 0.145 : 0.085),
        thread === 0 ? 1.35 : 0.76,
      )
    }
  })
  nodes.forEach((point) => {
    const [x, y] = point
    const common = strands.filter((strand) => strand.some((p) => p[0] === x && p[1] === y)).length
    const r = common > 1 ? Math.min(5.6, common + random() * 2) : random() * 1.65 + 0.65
    glow(ctx, point, r * 8, 0.28)
    glow(ctx, point, r * 3, 0.46)
    dot(ctx, point, r, 0.94)
    glow(light, point, r * 7, 0.4)
    dot(light, point, r * 1.08, 1)
  })
}

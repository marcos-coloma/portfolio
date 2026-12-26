type Context = CanvasRenderingContext2D

// Rasterize each light profile once, on first use. Its radius and intensity can
// then animate independently without building a new gradient on every frame.
export function radialLight(size: number, stops: [number, string][], inner = 0) {
  let image: HTMLCanvasElement | undefined
  return (ctx: Context, x: number, y: number, radius: number, power: number) => {
    if (!image) {
      image = document.createElement('canvas')
      image.width = image.height = size
      const layer = image.getContext('2d', { willReadFrequently: true })!
      const r = size / 2
      const gradient = layer.createRadialGradient(r, r, r * inner, r, r, r)
      for (const [position, color] of stops) gradient.addColorStop(position, color)
      layer.fillStyle = gradient
      layer.fillRect(0, 0, size, size)
    }
    const alpha = ctx.globalAlpha
    ctx.globalAlpha = alpha * Math.min(1, power)
    ctx.drawImage(image, x - radius, y - radius, radius * 2, radius * 2)
    ctx.globalAlpha = alpha
  }
}

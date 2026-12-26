import { afterEach, expect, it, vi } from 'vitest'
import { radialLight } from './lights'

afterEach(() => vi.unstubAllGlobals())

it('rasterizes a light only on first use and preserves the surrounding layer opacity', () => {
  const gradient = { addColorStop: vi.fn() }
  const layer = { createRadialGradient: vi.fn(() => gradient), fillRect: vi.fn() }
  const image = { getContext: () => layer }
  const createElement = vi.fn(() => image)
  vi.stubGlobal('document', { createElement })
  const drawImage = vi.fn(function (this: CanvasRenderingContext2D) {
    return this.globalAlpha
  })
  const ctx = { globalAlpha: 0.5, drawImage } as unknown as CanvasRenderingContext2D
  const paint = radialLight(
    128,
    [
      [0, '#fff'],
      [1, '#fff0'],
    ],
    0.25,
  )
  expect(createElement).not.toHaveBeenCalled()
  paint(ctx, 20, 30, 10, 0.8)
  paint(ctx, 80, 70, 20, 0.2)
  expect(createElement).toHaveBeenCalledTimes(1)
  expect(layer.createRadialGradient).toHaveBeenCalledWith(64, 64, 16, 64, 64, 64)
  expect(layer.fillRect).toHaveBeenCalledTimes(1)
  expect(drawImage).toHaveBeenNthCalledWith(1, image, 10, 20, 20, 20)
  expect(drawImage).toHaveBeenNthCalledWith(2, image, 60, 50, 40, 40)
  expect(drawImage).toHaveNthReturnedWith(1, 0.4)
  expect(drawImage).toHaveNthReturnedWith(2, 0.1)
  expect(ctx.globalAlpha).toBe(0.5)
})

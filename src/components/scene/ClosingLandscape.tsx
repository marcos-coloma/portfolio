import { useEffect, useRef } from 'react'
import { height, width } from './landscape'
import { animate, fit } from './motion'
import { prepareTerrain } from './terrain'
import styles from './ClosingLandscape.module.css'

export function ClosingLandscape() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const element = canvas.current!
    const ctx = element.getContext('2d')
    if (!ctx) return
    return animate(
      element,
      (view) => {
        const { w, h } = view
        fit(ctx, view)
        const scale = Math.max(w / width, h / 395)
        ctx.translate(width * scale, h)
        ctx.scale(-scale, scale)
        ctx.translate(0, -height)
        return prepareTerrain(ctx, view, true)
      },
      30,
    )
  }, [])
  return <canvas className={styles.landscape} ref={canvas} aria-hidden="true" />
}

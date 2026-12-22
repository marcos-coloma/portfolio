import { useEffect, useRef } from 'react'
import { drawTerrain, height, width } from './landscape'
import styles from './ClosingLandscape.module.css'

export function ClosingLandscape() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const element = canvas.current!
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        const ctx = element.getContext('2d')
        if (!ctx) return
        ctx.setTransform(-1, 0, 0, 1, width, element.height - height)
        drawTerrain(ctx)
      },
      { rootMargin: '360px' },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return (
    <canvas
      className={styles.landscape}
      ref={canvas}
      width={width}
      height={395}
      aria-hidden="true"
    />
  )
}

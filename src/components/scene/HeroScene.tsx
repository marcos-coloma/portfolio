import { useEffect, useRef } from 'react'
import { drawNetwork, drawTerrain, height, width, mobileView } from './landscape'
import styles from './HeroScene.module.css'

export function HeroScene() {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const scene = root.current!
    const canvases = Array.from(scene.querySelectorAll('canvas'))
    const contexts = canvases.map((canvas) => canvas.getContext('2d'))
    if (contexts.some((ctx) => !ctx)) return
    let frame = 0
    function draw() {
      const w = scene.clientWidth,
        h = scene.clientHeight
      if (!w || !h) return
      const density = Math.min(window.devicePixelRatio, 1.75, 2800 / w)
      const mobile = window.matchMedia('(max-width: 760px)').matches
      const inlineScene = getComputedStyle(scene).position === 'relative'
      const offset = inlineScene ? 735 : 0
      canvases.forEach((canvas, index) => {
        canvas.width = Math.round(w * density)
        canvas.height = Math.round(h * density)
        const ctx = contexts[index]!
        if (mobile) {
          if (index === 0) {
            // Frame the right-hand peaks and leave room for the mobile introduction.
            ctx.translate(canvas.width, canvas.height)
            ctx.scale(canvas.width / 930, (canvas.height * 0.56) / height)
            ctx.translate(-width, -height)
          } else {
            ctx.scale(canvas.width / mobileView.width, canvas.height / mobileView.height)
          }
          return
        }
        ctx.scale(canvas.width / (width - offset), canvas.height / height)
        ctx.translate(-offset, 0)
      })
      drawTerrain(contexts[0]!)
      if (!mobile && !inlineScene && w < 1200) {
        for (const ctx of contexts.slice(1)) {
          ctx!.translate(290, 48)
          ctx!.scale(0.82, 0.86)
        }
      }
      drawNetwork(contexts[1]!, contexts[2]!, mobile)
      scene.dataset.ready = 'true'
    }
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(draw)
    })
    observer.observe(scene)
    const visibility = new IntersectionObserver(([entry]) => {
      scene.dataset.visible = String(entry.isIntersecting)
    })
    visibility.observe(scene)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      visibility.disconnect()
    }
  }, [])
  return (
    <div className={styles.scene} ref={root} aria-hidden="true">
      <canvas />
      <div className={styles.network}>
        <canvas />
        <canvas />
      </div>
    </div>
  )
}

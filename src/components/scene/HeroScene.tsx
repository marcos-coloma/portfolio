import { useEffect, useRef } from 'react'
import { width, height, mobileView } from './landscape'
import { animate, fit } from './motion'
import { prepareNetwork } from './network'
import { prepareTerrain } from './terrain'
import styles from './HeroScene.module.css'

export function HeroScene() {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const scene = root.current!
    const [land, net] = Array.from(scene.querySelectorAll('canvas'), (canvas) =>
      canvas.getContext('2d'),
    )
    if (!land || !net) return
    return animate(
      scene,
      (viewport) => {
        const layout = getComputedStyle(scene)
        const view = { ...viewport, mobile: Boolean(layout.getPropertyValue('--portrait-scene')) }
        const { w, h, mobile } = view
        fit(land, view)
        fit(net, view)
        if (mobile) {
          land.translate(w, h)
          land.scale(w / 930, (h * 0.56) / height)
          land.translate(-width, -height)
          net.scale(w / mobileView.width, h / mobileView.height)
        } else {
          const inline = layout.position === 'relative'
          const offset = inline ? 735 : 0
          for (const ctx of [land, net]) {
            ctx.scale(w / (width - offset), h / height)
            ctx.translate(-offset, 0)
          }
          if (!inline && w < 1200) {
            net.translate(290, 48)
            net.scale(0.82, 0.86)
          }
        }
        const terrain = prepareTerrain(land, view)
        const network = prepareNetwork(net, view)
        scene.dataset.ready = 'true'
        return (frame) => terrain(frame, network(frame))
      },
      60,
      true,
    )
  }, [])
  return (
    <div className={styles.scene} ref={root} aria-hidden="true">
      <span className={styles.visibilityTarget} data-visibility-target />
      <canvas />
      <canvas className={styles.network} />
    </div>
  )
}

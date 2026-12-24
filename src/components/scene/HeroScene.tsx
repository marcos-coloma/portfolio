import { useEffect, useRef } from 'react'
import { width, height, mobileView } from './landscape'
import { animate, fit } from './motion'
import { prepareNetwork } from './network'
import { prepareTerrain } from './terrain'
import type { Overload, Phase } from './overload'
import styles from './HeroScene.module.css'

let discovered = false

// Keep the CSS and canvas in sync without rendering React on each frame.
function lighting(hero: HTMLElement) {
  let heat = 0
  let flash = 0
  return (effect?: Overload) => {
    if (!effect && !heat && !flash) return
    const nextHeat = Math.round((effect?.heat ?? 0) * 100)
    const burst = effect?.burst ?? 0
    const nextFlash = Math.round(100 * Math.sin(Math.PI * burst) ** 2)
    if (heat !== nextHeat) {
      heat = nextHeat
      hero.style.setProperty('--heat', heat ? String(heat / 100) : '')
      hero.toggleAttribute('data-charged', heat > 0)
    }
    if (flash !== nextFlash) {
      flash = nextFlash
      hero.style.setProperty('--flash', flash ? String(flash / 100) : '')
    }
  }
}

export function HeroScene({ onPhase }: { onPhase: (phase?: Phase) => void }) {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const scene = root.current!
    const [land, net] = Array.from(scene.querySelectorAll('canvas'), (canvas) =>
      canvas.getContext('2d'),
    )
    if (!land || !net) return
    let network: ReturnType<typeof prepareNetwork> | undefined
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
        network = prepareNetwork(net, view)
        const { draw } = network
        scene.dataset.ready = 'true'
        return (frame) => terrain(frame, draw(frame))
      },
      60,
      {
        light: lighting(scene.closest('section')!),
        hitsNode: (x, y, touch) => network?.hitsNode(x, y, touch) ?? false,
        onPhase(phase) {
          if (phase === 'collapse' && !discovered) {
            discovered = true
            const background = 'background:#151a28;'
            console.info(
              '%c[MC-01] Neural Overload%c\nCritical energy threshold exceeded.%c\nHidden interaction unlocked.',
              background +
                'color:#dce5fa;font:bold 14px monospace;padding:5px 9px;text-transform:uppercase',
              background + 'color:#b4c6f0;font:bold 12px monospace',
              background + 'color:#a6a6af;font:12px monospace',
            )
          }
          onPhase(phase)
        },
      },
    )
  }, [onPhase])
  return (
    <div className={styles.scene} ref={root} aria-hidden="true">
      <span className={styles.visibilityTarget} data-visibility-target />
      <canvas />
      <canvas className={styles.network} />
    </div>
  )
}

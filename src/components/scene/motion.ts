import { createFollower } from './pointer'
import { createOverload, type Overload, type Phase } from './overload'

export type Point = [number, number]
export type Frame = {
  time: number
  dt: number
  moving: boolean
  scroll: number
  pointer: Point
  strength: number
  wave?: { origin: Point; age: number }
  overload?: Overload
}
export type View = { w: number; h: number; mobile: boolean; density: number }
type Prepare = (view: View) => (frame: Frame) => void
const settleMs = 700

export function fit(ctx: CanvasRenderingContext2D, { w, h, density }: View) {
  ctx.canvas.width = Math.round(w * density)
  ctx.canvas.height = Math.round(h * density)
  ctx.scale(ctx.canvas.width / w, ctx.canvas.height / h)
}

// Input stays in CSS pixels, independently of the canvas density and art direction.
export function animate(
  element: HTMLElement,
  prepare: Prepare,
  fps = 60,
  hero?: {
    onPhase: (phase: Phase | undefined) => void
    light: (effect?: Overload) => void
    hitsNode: (x: number, y: number, touch: boolean) => boolean
  },
) {
  const overload = hero && createOverload(hero.onPhase)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const small = matchMedia('(max-width: 760px)')
  let draw: ReturnType<Prepare> | undefined
  let visible = false,
    raf = 0,
    last = 0,
    next = 0,
    time = 0
  let pointer: Point | undefined, down: Point | undefined
  let pulse: { origin: Point; start: number } | undefined
  const followX = createFollower()
  const followY = createFollower()
  const fade = createFollower()
  let point: Point = [0, 0]
  let strength = 0
  let activeUntil = 0
  const events = new AbortController()
  const options = { passive: true, signal: events.signal }
  function move(e: PointerEvent) {
    if (!e.isPrimary || !visible || reduced.matches) return
    if (pointer && pointer[0] === e.clientX && pointer[1] === e.clientY) return
    if (overload) activeUntil = performance.now() + settleMs
    pointer = [e.clientX, e.clientY]
  }
  function leave() {
    if (overload && pointer) activeUntil = performance.now() + settleMs
    pointer = down = undefined
  }
  window.addEventListener('pointermove', move, options)
  window.addEventListener('pointercancel', leave, options)
  document.documentElement.addEventListener('pointerleave', leave, options)
  window.addEventListener('blur', leave, options)
  if (overload) {
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.key !== 'Escape') return
        overload.reset()
        pulse = down = undefined
      },
      options,
    )
    window.addEventListener(
      'pointerdown',
      (e) => {
        down = undefined
        if (
          !visible ||
          document.hidden ||
          reduced.matches ||
          !e.isPrimary ||
          e.button !== 0 ||
          (e.target instanceof Element && e.target.closest('a,button,input,select,textarea'))
        )
          return
        move(e)
        down = pointer
      },
      options,
    )
    window.addEventListener(
      'pointerup',
      (e) => {
        if (!e.isPrimary) return
        if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 10) {
          const box = element.getBoundingClientRect()
          const px = e.clientX - box.left,
            py = e.clientY - box.top
          if (px >= 0 && px <= box.width && py >= 0 && py <= box.height) {
            // Keep the visible ripple during cooldown, but skip testing every node.
            const now = performance.now() / 1000
            if (overload.canCharge(now)) {
              const onText = e.target instanceof Element && e.target.closest('h1 span, p span')
              if (!onText && hero?.hitsNode(px, py, e.pointerType === 'touch')) overload.tap(now)
            }
            pulse = { origin: [px, py], start: time }
          }
        }
        down = undefined
      },
      options,
    )
  }
  window.addEventListener(
    'pointerup',
    (e) => {
      if (e.pointerType !== 'mouse') leave()
    },
    options,
  )
  function tick(now: number) {
    raf = 0
    if (!visible || document.hidden) return
    const moving = !reduced.matches
    if (moving) raf = requestAnimationFrame(tick)
    // The frame can observe reduced motion before the media query change event.
    else overload?.reset()
    const mobile = small.matches
    // The initial ripple already covers the collapse and burst. The sustained glow can idle.
    const active = now < activeUntil || pulse !== undefined
    const interval = 1000 / Math.min(fps, active && !mobile ? 60 : 30)
    if (draw && moving && now < next - 1) return
    next = now - next > interval ? now + interval : next + interval
    const dt = last ? Math.min(0.08, (now - last) / 1000) : 0
    last = now
    const box = element.getBoundingClientRect()
    const w = box.width,
      h = box.height
    if (!w || !h) return
    draw ??= prepare({
      w,
      h,
      mobile,
      density: Math.min(window.devicePixelRatio, 1.75, 2800 / w, 2400 / h),
    })
    time += dt
    const px = pointer ? pointer[0] - box.left : -1
    const py = pointer ? pointer[1] - box.top : -1
    const inside = px >= 0 && py >= 0 && px <= w && py <= h
    // Fade out at the last position instead of pulling the mesh toward a corner.
    const step = strength < 0.001 ? 0 : dt
    if (inside) point = [followX(px, step), followY(py, step)]
    if (dt > 0) strength = fade(inside ? 1 : 0, dt)
    if (pulse && time - pulse.start > 2) pulse = undefined
    const effect = moving ? overload?.sample(now / 1000) : undefined
    hero?.light(effect)
    draw({
      moving,
      dt,
      time: moving ? time : 0,
      scroll: moving ? Math.max(0, Math.min(1, (innerHeight - box.top) / (innerHeight + h))) : 0,
      pointer: point,
      strength: moving ? strength : 0,
      wave: pulse && { origin: pulse.origin, age: time - pulse.start },
      overload: effect,
    })
  }
  function restart() {
    cancelAnimationFrame(raf)
    if (!visible || document.hidden || reduced.matches) {
      overload?.reset()
      hero?.light()
    }
    next = last = 0
    leave()
    pulse = undefined
    activeUntil = 0
    strength = fade(0, 0)
    if (visible && !document.hidden) raf = requestAnimationFrame(tick)
  }
  function resize() {
    draw = undefined
    restart()
  }
  // Edge contact has zero area but can still be reported as intersecting.
  const visibility = new IntersectionObserver(
    (entries) => {
      visible = entries[entries.length - 1].intersectionRatio > 0
      element.dataset.visible = String(visible)
      restart()
    },
    { threshold: Number.EPSILON },
  )
  const size = new ResizeObserver(resize)
  size.observe(element)
  visibility.observe(element.querySelector('[data-visibility-target]') ?? element)
  reduced.addEventListener('change', restart, options)
  small.addEventListener('change', resize, options)
  document.addEventListener('visibilitychange', restart, options)
  return () => {
    hero?.light()
    events.abort()
    cancelAnimationFrame(raf)
    size.disconnect()
    visibility.disconnect()
  }
}

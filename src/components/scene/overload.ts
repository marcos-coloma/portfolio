export type Phase = 'collapse' | 'burst' | 'critical' | 'recovery'

export interface Overload {
  // All times are in seconds, measured from the start of the collapse.
  elapsed: number
  heat: number
  contraction: number
  burst: number
}

const capacity = 10
const collapse = 0.6
const burst = 0.8
const recoveryAt = collapse + burst + 3.75
const duration = recoveryAt + 1.5
const cooldown = 10

function smooth(value: number) {
  const t = Math.max(0, Math.min(1, value))
  return t * t * (3 - 2 * t)
}

export function createOverload(onPhase: (phase: Phase | undefined) => void) {
  let charge = 0
  let lastTap = 0
  let start: number | undefined
  let readyAt = 0
  let phase: Phase | undefined

  function change(next?: Phase) {
    if (next === phase) return
    phase = next
    onPhase(phase)
  }
  function reset() {
    charge = 0
    start = undefined
    change()
  }
  function remaining(now: number) {
    // Charge leaks slowly between rapid taps, then dissipates faster during a pause.
    const gap = Math.max(0, now - lastTap)
    return Math.max(0, charge - 0.85 * gap - 3 * Math.max(0, gap - 0.5))
  }
  function canCharge(now: number) {
    return now >= readyAt
  }
  function tap(now: number) {
    if (!canCharge(now)) return
    charge = remaining(now) + 1
    lastTap = now
    if (charge >= capacity) {
      start = now
      readyAt = now + duration + cooldown
      charge = 0
      change('collapse')
    }
  }
  function sample(now: number): Overload | undefined {
    if (start === undefined) {
      // Ordinary single and double clicks keep the original silver ripple.
      if (charge <= 2) return
      const residual = remaining(now)
      if (residual <= 2) {
        if (!residual) charge = 0
        return
      }
      const level = smooth((residual - 2) / (capacity - 2))
      return { elapsed: 0, heat: level * 0.55, contraction: level ** 3 * 0.075, burst: 0 }
    }
    const elapsed = Math.max(0, now - start)
    if (elapsed >= duration) {
      reset()
      return
    }
    if (elapsed < collapse) {
      const t = elapsed / collapse
      change('collapse')
      return {
        elapsed,
        heat: 0.55 + 0.45 * smooth(t),
        contraction: 0.075 + 0.77 * t ** 2,
        burst: 0,
      }
    }
    const progress = Math.min(1, (elapsed - collapse) / burst)
    change(progress < 1 ? 'burst' : elapsed < recoveryAt ? 'critical' : 'recovery')
    return {
      elapsed,
      heat: 1 - smooth((elapsed - recoveryAt) / (duration - recoveryAt)),
      contraction: 0.845 * (1 - smooth(progress * 2.8)),
      burst: progress,
    }
  }
  return { canCharge, tap, sample, reset }
}

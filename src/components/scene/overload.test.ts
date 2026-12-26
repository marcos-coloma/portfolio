import { describe, expect, it, vi } from 'vitest'
import { createOverload } from './overload'

describe('Neural Overload', () => {
  it('keeps normal clicks silver and discharges between bursts', () => {
    const notify = vi.fn()
    const effect = createOverload(notify)
    for (let i = 0; i < 60; i++) effect.tap(i)
    effect.tap(59.1)
    expect(effect.sample(59.1)).toBeUndefined()
    for (let i = 0; i < 7; i++) effect.tap(60 + i * 0.2)
    const warm = effect.sample(61.2)!
    expect(warm.heat).toBeGreaterThan(0)
    expect(effect.sample(61.8)!.heat).toBeLessThan(warm.heat)
    expect(effect.sample(65)).toBeUndefined()
    for (let i = 0; i < 9; i++) effect.tap(65 + i * 0.1)
    expect(notify).not.toHaveBeenCalled()
  })

  it('runs one sequence for 14 taps in four seconds and ignores retriggers until cool', () => {
    const notify = vi.fn()
    const effect = createOverload(notify)
    const start = 4
    for (let i = 0; i < 14; i++) effect.tap((i * start) / 13)
    const at = (elapsed: number) => effect.sample(start + elapsed)
    expect(effect.canCharge(start)).toBe(false)
    expect(at(0.55)!.contraction).toBeGreaterThan(0.6)
    expect(at(1)!.burst).toBeCloseTo(0.5)
    expect(at(2)!.heat).toBe(1)
    expect(at(5.14)!.heat).toBe(1)
    expect(at(5.9)!.heat).toBeCloseTo(0.5)
    expect(at(6.65)).toBeUndefined()
    expect(effect.canCharge(start + 16.64)).toBe(false)
    expect(effect.canCharge(start + 16.65)).toBe(true)
    for (let i = 0; i < 20; i++) effect.tap(13 + i * 0.1)
    expect(effect.sample(15)).toBeUndefined()
    expect(notify.mock.calls.flat()).toEqual([
      'collapse',
      'burst',
      'critical',
      'recovery',
      undefined,
    ])
    for (let i = 0; i < 12; i++) effect.tap(23 + i * 0.1)
    expect(notify).toHaveBeenLastCalledWith('collapse')
  })

  it('clears both partial and active effects on interruption', () => {
    const notify = vi.fn()
    const effect = createOverload(notify)
    for (let i = 0; i < 8; i++) effect.tap(i * 0.1)
    effect.reset()
    expect(effect.sample(1)).toBeUndefined()
    for (let i = 0; i < 12; i++) effect.tap(1 + i * 0.1)
    expect(notify).toHaveBeenCalledWith('collapse')
    effect.reset()
    expect(notify).toHaveBeenLastCalledWith(undefined)
    expect(effect.sample(3)).toBeUndefined()
  })
})

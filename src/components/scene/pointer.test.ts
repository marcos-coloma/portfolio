import { describe, expect, it } from 'vitest'
import { createFollower } from './pointer'

describe('pointer response', () => {
  it('eases in and reaches 90 percent of a jump in about 350 ms', () => {
    const follow = createFollower()
    const steps = Array.from({ length: 60 }, () => follow(1, 1 / 60))
    expect(steps[0]).toBeGreaterThan(0)
    expect(steps[0]).toBeLessThan(0.025)
    expect(steps[19]).toBeLessThan(0.9)
    expect(steps[22]).toBeGreaterThan(0.9)
    expect(steps.at(-1)).toBeCloseTo(1, 3)
    expect(steps).toEqual([...steps].sort((a, b) => a - b))
  })
  it('keeps the same path at different draw rates, even on a reversal', () => {
    function sweep(hz: number) {
      const follow = createFollower()
      return [800, 0, 500, 0].map((target) => {
        let position = 0
        for (let i = 0; i < hz / 10; i++) position = follow(target, 1 / hz)
        return position
      })
    }
    const desktop = sweep(60)
    for (const hz of [20, 30]) {
      sweep(hz).forEach((position, i) => expect(position).toBeCloseTo(desktop[i], 8))
    }
  })
  it('brakes before changing direction and forgets velocity on reset', () => {
    const follow = createFollower()
    const start = follow(100, 0.05)
    expect(follow(0, 1 / 60)).toBeGreaterThan(start)
    expect(follow(24, 0)).toBe(24)
    expect(follow(24, 1 / 60)).toBe(24)
  })
})

// Two exponential filters in series give a critically damped response. The exact
// time step keeps the same easing at 20, 30 and 60 Hz, including direction changes.
// A zero step sets the starting point without carrying velocity across a restart.
export function createFollower() {
  let lead = 0
  let value = 0
  return (target: number, seconds: number) => {
    if (seconds === 0) {
      lead = value = target
    } else {
      const step = seconds * 11
      const decay = Math.exp(-step)
      value = target + (value - target + (lead - target) * step) * decay
      lead = target + (lead - target) * decay
    }
    return value
  }
}

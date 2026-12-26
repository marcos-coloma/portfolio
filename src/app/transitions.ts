import { useSyncExternalStore } from 'react'
import type { Project } from '../content/types'

const motion = window.matchMedia('(prefers-reduced-motion: no-preference)')

function subscribe(notify: () => void) {
  motion.addEventListener('change', notify)
  return () => motion.removeEventListener('change', notify)
}

export function usePageTransitions() {
  const enabled = useSyncExternalStore(subscribe, () => motion.matches)
  return enabled && typeof document.startViewTransition === 'function'
}

// Share only one element. The title and screenshot swap vertical order in a preview.
export function sharedElement(project: Project, origin: string) {
  return origin === 'home' && project.details === 'preview' && project.highlight?.screenshot
    ? 'cover'
    : 'title'
}

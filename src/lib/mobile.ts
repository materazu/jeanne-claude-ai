import { useSyncExternalStore } from 'react'

const QUERY = '(max-width: 767px)'
const mq = () => window.matchMedia(QUERY)

/** A "portable terminal" within the meaning of Reg. (EU) 2026/0412 (fictional) */
export const isMobileNow = () => mq().matches

const subscribe = (cb: () => void) => {
  const m = mq()
  m.addEventListener('change', cb)
  return () => m.removeEventListener('change', cb)
}

export const useIsMobile = () => useSyncExternalStore(subscribe, isMobileNow)

/** Rough viewport diagonal in inches (phones render ~155 CSS px per inch) */
export const diagonalInches = () => Math.hypot(innerWidth, innerHeight) / 155

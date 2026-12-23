import { useSyncExternalStore } from 'react'
import { scrollToId } from './utils'

/** Tiny hash router ("#/menu", "#/designs"): works on GitHub Pages with no server rewrites. */
const read = () => window.location.hash.replace(/^#\/?/, '')

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}

export type Page = 'home' | 'menu' | 'designs'

export const useRoute = () => {
  const [first, second] = useSyncExternalStore(subscribe, read).split('/')
  const page: Page = first === 'menu' || first === 'designs' ? first : 'home'
  return { page, id: second as string | undefined }
}

const toTop = () => {
  const lenis = (window as unknown as { __lenis?: { scrollTo: (t: number, o?: object) => void } }).__lenis
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
  window.scrollTo(0, 0)
}

export const goTo = (path: '' | 'menu' | 'designs' | `designs/${string}`) => {
  if (read() !== path) window.location.hash = `/${path}`
  toTop()
}

/** Scrolls to a home-page section, switching back to the home page first if needed. */
export const goSection = (id: string) => {
  if (document.getElementById(id)) return scrollToId(id)
  goTo('')
  setTimeout(() => scrollToId(id), 120)
}

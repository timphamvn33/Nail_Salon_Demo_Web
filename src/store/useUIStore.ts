import { create } from 'zustand'

export type Toast = { id: number; title: string; body?: string; tone?: 'default' | 'success' | 'gold' }

type UIState = {
  toasts: Toast[]
  toast: (t: Omit<Toast, 'id'>) => void
  dismiss: (id: number) => void
  lightboxId: string | null
  setLightbox: (id: string | null) => void
  articleId: string | null
  setArticle: (id: string | null) => void
  mobileMenu: boolean
  setMobileMenu: (o: boolean) => void
}

let seq = 0
export const useUIStore = create<UIState>()((set, get) => ({
  toasts: [],
  toast: (t) => {
    const id = ++seq
    set({ toasts: [...get().toasts.slice(-3), { id, ...t }] })
    setTimeout(() => get().dismiss(id), 3800)
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
  lightboxId: null,
  setLightbox: (lightboxId) => set({ lightboxId }),
  articleId: null,
  setArticle: (articleId) => set({ articleId }),
  mobileMenu: false,
  setMobileMenu: (mobileMenu) => set({ mobileMenu }),
}))

export const toast = (t: Omit<Toast, 'id'>) => useUIStore.getState().toast(t)

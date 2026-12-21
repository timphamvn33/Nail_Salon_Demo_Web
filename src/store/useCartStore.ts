import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Line = { id: string; qty: number }

type CartState = {
  lines: Line[]
  open: boolean
  add: (id: string) => void
  setQty: (id: string, qty: number) => void
  remove: (id: string) => void
  clear: () => void
  setOpen: (o: boolean) => void
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      open: false,
      add: (id) => {
        const lines = get().lines
        const ex = lines.find((l) => l.id === id)
        set({ lines: ex ? lines.map((l) => (l.id === id ? { ...l, qty: l.qty + 1 } : l)) : [...lines, { id, qty: 1 }] })
      },
      setQty: (id, qty) => set({ lines: qty <= 0 ? get().lines.filter((l) => l.id !== id) : get().lines.map((l) => (l.id === id ? { ...l, qty } : l)) }),
      remove: (id) => set({ lines: get().lines.filter((l) => l.id !== id) }),
      clear: () => set({ lines: [] }),
      setOpen: (open) => set({ open }),
    }),
    { name: 'salon-demo-cart', partialize: (s) => ({ lines: s.lines }) },
  ),
)

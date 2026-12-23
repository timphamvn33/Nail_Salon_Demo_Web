import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { serviceById, useCatalogStore } from './useCatalogStore'

export type Guest = { name: string; phone: string; email: string; notes: string }

export type Confirmation = {
  ref: string
  serviceIds: string[]
  artistId: string | null
  date: string
  time: string
  total: number
  discount: number
  minutes: number
  guest: Guest
  look?: string | null
}

type BookingState = {
  open: boolean
  step: number
  serviceIds: string[]
  artistId: string | null // null = first available
  date: string | null // yyyy-mm-dd
  time: string | null // "14:30"
  promo: string | null
  lookNote: string | null
  guest: Guest
  confirmation: Confirmation | null
  openDrawer: (opts?: { serviceIds?: string[]; promo?: string; lookNote?: string; artistId?: string | null }) => void
  closeDrawer: () => void
  setStep: (n: number) => void
  toggleService: (id: string) => void
  setArtist: (id: string | null) => void
  setDate: (d: string | null) => void
  setTime: (t: string | null) => void
  setPromo: (p: string | null) => void
  setGuest: (g: Partial<Guest>) => void
  confirm: (c: Confirmation) => void
  reset: () => void
}

const emptyGuest: Guest = { name: '', phone: '', email: '', notes: '' }

export const useBookingStore = create<BookingState>()(
  persist(
    (set, get) => ({
      open: false,
      step: 1,
      serviceIds: [],
      artistId: null,
      date: null,
      time: null,
      promo: null,
      lookNote: null,
      guest: emptyGuest,
      confirmation: null,
      openDrawer: (opts) => {
        const s = get()
        const fresh = s.confirmation ? { step: 1, confirmation: null, date: null, time: null, serviceIds: [] as string[], lookNote: null } : {}
        const merged = { ...s, ...fresh }
        // drop anything the owner has since removed from the menu
        const serviceIds = Array.from(new Set([...merged.serviceIds, ...(opts?.serviceIds ?? [])])).filter((id) => serviceById(id))
        set({
          ...fresh,
          open: true,
          serviceIds,
          step: opts?.serviceIds ? 1 : merged.step,
          promo: opts?.promo ?? merged.promo,
          lookNote: opts?.lookNote ?? merged.lookNote,
          // an artist who has since been removed falls back to "No Preference"
          artistId: useCatalogStore.getState().artists.find((a) => a.id === (opts?.artistId !== undefined ? opts.artistId : merged.artistId))?.id ?? null,
        })
      },
      closeDrawer: () => set({ open: false }),
      setStep: (step) => set({ step }),
      toggleService: (id) => {
        const ids = get().serviceIds
        set({ serviceIds: ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id], time: null })
      },
      setArtist: (artistId) => set({ artistId, time: null }),
      setDate: (date) => set({ date, time: null }),
      setTime: (time) => set({ time }),
      setPromo: (promo) => set({ promo }),
      setGuest: (g) => set({ guest: { ...get().guest, ...g } }),
      confirm: (confirmation) => set({ confirmation, step: 5 }),
      reset: () => set({ step: 1, serviceIds: [], artistId: null, date: null, time: null, promo: null, lookNote: null, confirmation: null }),
    }),
    {
      name: 'salon-demo-booking',
      partialize: (s) => ({ serviceIds: s.serviceIds, artistId: s.artistId, promo: s.promo, guest: s.guest, step: s.step < 5 ? s.step : 1, lookNote: s.lookNote }),
    },
  ),
)

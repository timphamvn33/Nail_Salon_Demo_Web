import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { salonEmail, slugify } from '../lib/utils'

export type SalonInfo = {
  name: string
  cityState: string
  address: string
  phone: string
}

export const SAMPLE_PRESET: SalonInfo = {
  name: 'Nail Expression & Spa',
  cityState: 'Valdosta, GA',
  address: '3259 Inner Perimeter Rd, Valdosta, GA 31602',
  phone: '(229) 244-1008',
}

type DemoState = {
  salon: SalonInfo | null
  recent: SalonInfo[]
  modalOpen: boolean
  setSalon: (s: SalonInfo) => void
  openModal: () => void
  closeModal: () => void
  removeRecent: (name: string) => void
}

export const useDemoStore = create<DemoState>()(
  persist(
    (set, get) => ({
      salon: null,
      recent: [],
      modalOpen: false,
      setSalon: (s) => {
        const recent = [s, ...get().recent.filter((r) => slugify(r.name) !== slugify(s.name))].slice(0, 5)
        set({ salon: s, recent, modalOpen: false })
      },
      openModal: () => set({ modalOpen: true }),
      closeModal: () => set({ modalOpen: false }),
      removeRecent: (name) => set({ recent: get().recent.filter((r) => r.name !== name) }),
    }),
    {
      name: 'salon-demo-config',
      partialize: (s) => ({ salon: s.salon, recent: s.recent }),
      version: 2,
      // browsers that saved the old sample name, address or phone get the new ones
      migrate: (saved) => {
        const s = saved as DemoState
        const rename = (x: SalonInfo): SalonInfo => ({
          ...x,
          ...(x.name === 'Atelier Vernis' && { name: SAMPLE_PRESET.name }),
          ...(x.address === '123 Luxury Ave, Suite 200, Warner Robins, GA 31088' && { address: SAMPLE_PRESET.address, cityState: SAMPLE_PRESET.cityState }),
          ...(x.phone === '(478) 555-0199' && { phone: SAMPLE_PRESET.phone }),
        })
        return { ...s, salon: s.salon && rename(s.salon), recent: (s.recent ?? []).map(rename) }
      },
    },
  ),
)

/** Always-defined salon info (falls back to the sample while the gate modal is up). */
export const useSalon = () => {
  const salon = useDemoStore((s) => s.salon) ?? SAMPLE_PRESET
  const city = salon.cityState.split(',')[0]?.trim() || salon.cityState
  return { ...salon, city, email: salonEmail(salon.name) }
}

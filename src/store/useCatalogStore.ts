import { del, get as idbGet, set as idbSet } from 'idb-keyval'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { ARTICLES, ARTISTS, LOOKS, SERVICE_CATEGORIES, SERVICES, type Article, type Artist, type Look, type Service, type ServiceCategory } from '../data/salonData'
import { useBookingStore } from './useBookingStore'
import { toast } from './useUIStore'

/**
 * The owner-editable service menu, lookbook, artists and journal. Seeded from salonData and persisted in
 * IndexedDB, because uploaded photos would quickly overflow localStorage's ~5 MB.
 */
type CatalogState = {
  categories: ServiceCategory[]
  services: Service[]
  looks: Look[]
  artists: Artist[]
  articles: Article[]
  /** Each save inserts a new id (at the top for looks) or replaces the matching one. */
  saveCategory: (c: ServiceCategory) => void
  deleteCategory: (id: string) => void
  saveService: (s: Service) => void
  deleteService: (id: string) => void
  saveLook: (l: Look) => void
  deleteLook: (id: string) => void
  saveArtist: (a: Artist) => void
  deleteArtist: (id: string) => void
  saveArticle: (a: Article) => void
  deleteArticle: (id: string) => void
  restoreArtists: () => void
  restoreJournal: () => void
  restoreMenu: () => void
  restoreLookbook: () => void
}

export const newId = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 10)}`

const upsert = <T extends { id: string }>(list: T[], item: T, atStart = false) =>
  list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : atStart ? [item, ...list] : [...list, item]

/** Removes deleted services from a booking that is being put together. */
const unselect = (ids: string[]) => useBookingStore.setState((s) => ({ serviceIds: s.serviceIds.filter((x) => !ids.includes(x)) }))

const storage = createJSONStorage(() => ({
  getItem: async (k: string) => (await idbGet<string>(k)) ?? null,
  setItem: (k: string, v: string) => idbSet(k, v).catch(() => toast({ title: 'Could not save', body: 'This browser is out of storage space.' })),
  removeItem: (k: string) => del(k),
}))

export const useCatalogStore = create<CatalogState>()(
  persist(
    (set, get) => ({
      categories: SERVICE_CATEGORIES,
      services: SERVICES,
      looks: LOOKS,
      artists: ARTISTS,
      articles: ARTICLES,
      saveArtist: (a) => set({ artists: upsert(get().artists, a) }),
      deleteArtist: (id) => {
        useBookingStore.setState((s) => (s.artistId === id ? { artistId: null, time: null } : {}))
        set({ artists: get().artists.filter((a) => a.id !== id) })
      },
      saveArticle: (a) => set({ articles: upsert(get().articles, a, true) }),
      deleteArticle: (id) => set({ articles: get().articles.filter((a) => a.id !== id) }),
      restoreArtists: () => set({ artists: ARTISTS }),
      restoreJournal: () => set({ articles: ARTICLES }),
      saveCategory: (c) => set({ categories: upsert(get().categories, c) }),
      deleteCategory: (id) => {
        unselect(get().services.filter((s) => s.category === id).map((s) => s.id))
        set({ categories: get().categories.filter((c) => c.id !== id), services: get().services.filter((s) => s.category !== id) })
      },
      saveService: (s) => set({ services: upsert(get().services, s) }),
      deleteService: (id) => {
        unselect([id])
        set({ services: get().services.filter((s) => s.id !== id) })
      },
      saveLook: (l) => set({ looks: upsert(get().looks, l, true) }),
      deleteLook: (id) => set({ looks: get().looks.filter((l) => l.id !== id) }),
      restoreMenu: () => set({ categories: SERVICE_CATEGORIES, services: SERVICES }),
      restoreLookbook: () => set({ looks: LOOKS }),
    }),
    { name: 'salon-demo-catalog', storage, partialize: (s) => ({ categories: s.categories, services: s.services, looks: s.looks, artists: s.artists, articles: s.articles }) as CatalogState },
  ),
)

export const serviceById = (id: string) => useCatalogStore.getState().services.find((s) => s.id === id)

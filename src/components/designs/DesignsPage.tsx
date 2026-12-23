import { Plus } from 'lucide-react'
import { useState } from 'react'
import { lookImg, type Look } from '../../data/salonData'
import { goTo, useRoute } from '../../lib/route'
import { cn, img } from '../../lib/utils'
import { useCurrentUser } from '../../store/useAuthStore'
import { useBookingStore } from '../../store/useBookingStore'
import { useCatalogStore } from '../../store/useCatalogStore'
import { useUIStore } from '../../store/useUIStore'
import { LookEditor } from '../owner/CatalogEditors'
import { SafeImage } from '../ui/SafeImage'

/** Demo nail designs, grouped by the artist who made them. */
export function DesignsPage() {
  const { artists, looks } = useCatalogStore()
  const { id } = useRoute()
  const setLightbox = useUIStore((s) => s.setLightbox)
  const openDrawer = useBookingStore((s) => s.openDrawer)
  const isOwner = useCurrentUser()?.role === 'owner'
  const [adding, setAdding] = useState<Look | 'new' | null>(null)
  const shown = artists.filter((a) => !id || a.id === id)
  const chip = (on: boolean) => cn('shrink-0 rounded-full border px-4 py-2 text-[11px] uppercase tracking-[0.14em] transition', on ? 'border-espresso bg-espresso text-alabaster' : 'border-hairline hover:border-ink')

  return (
    <div className="mx-auto min-h-screen max-w-[1200px] px-4 py-10 sm:px-8 sm:py-14">
      <p className="eyebrow text-center text-gold">Made by our team</p>
      <h1 className="display mt-4 text-center text-[clamp(2.4rem,7vw,4.6rem)]">
        Nail <span className="italic text-gold">designs</span>
      </h1>
      <div className="no-scrollbar -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
        <button onClick={() => goTo('designs')} className={chip(!id)}>All artists</button>
        {artists.map((a) => (
          <button key={a.id} onClick={() => goTo(`designs/${a.id}`)} className={chip(id === a.id)}>
            {a.name.split(' ')[0]}
          </button>
        ))}
      </div>
      {isOwner && (
        <button onClick={() => setAdding('new')} className="btn-pill btn-dark mx-auto mt-5 flex">
          <Plus size={14} strokeWidth={1.25} /> Add design
        </button>
      )}

      {shown.length === 0 && <p className="mt-14 text-center text-sm text-stone">No designs to show yet.</p>}
      {shown.map((a) => {
        const made = looks.filter((l) => l.artistId === a.id)
        const used = new Set(made.map((l) => l.photo))
        const extra = a.portfolio.filter((p) => !used.has(p))
        return (
          <section key={a.id} className="mt-12">
            <div className="flex items-center gap-4">
              <SafeImage key={a.photo.slice(-32)} src={img(a.photo, 200, '&crop=faces')} alt={a.name} className="h-14 w-14 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1">
                <h2 className="font-serif text-2xl leading-tight">{a.name}</h2>
                <p className="text-xs text-stone">{a.title}</p>
              </div>
              <button onClick={() => openDrawer({ artistId: a.id })} className="btn-pill btn-outline !px-4 !py-2">Book</button>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {made.map((l) => (
                <button key={l.id} onClick={() => setLightbox(l.id)} className="group text-left">
                  <SafeImage key={l.photo.slice(-32)} src={lookImg(l, 600)} alt={l.title} className="aspect-[4/5] rounded-2xl" />
                  <p className="mt-2 font-serif text-lg leading-tight group-hover:text-gold">{l.title}</p>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-stone">{l.category}</p>
                </button>
              ))}
              {extra.map((p, i) => (
                <div key={p.slice(-32) + i}>
                  <SafeImage src={img(p, 600)} alt={`Design sample by ${a.name}`} className="aspect-[4/5] rounded-2xl" />
                  <p className="mt-2 text-[11px] uppercase tracking-[0.14em] text-stone">Demo sample</p>
                </div>
              ))}
            </div>
          </section>
        )
      })}
      {isOwner && <LookEditor editing={adding} onClose={() => setAdding(null)} />}
    </div>
  )
}

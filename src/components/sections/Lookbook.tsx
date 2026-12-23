import { motion } from 'framer-motion'
import { Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { LOOK_CATEGORIES, lookImg, type Look } from '../../data/salonData'
import { cn } from '../../lib/utils'
import { useCurrentUser } from '../../store/useAuthStore'
import { useCatalogStore } from '../../store/useCatalogStore'
import { useUIStore } from '../../store/useUIStore'
import { LookEditor } from '../owner/CatalogEditors'
import { Eyebrow, SplitHeading } from '../ui/Reveal'
import { SafeImage } from '../ui/SafeImage'

export function Lookbook() {
  const [filter, setFilter] = useState<(typeof LOOK_CATEGORIES)[number]>('All')
  const setLightbox = useUIStore((s) => s.setLightbox)
  const { looks: all, artists, deleteLook, restoreLookbook } = useCatalogStore()
  const isOwner = useCurrentUser()?.role === 'owner'
  const [editing, setEditing] = useState<Look | 'new' | null>(null)
  const looks = filter === 'All' ? all : all.filter((l) => l.category === filter)

  return (
    <section id="lookbook" className="py-24 sm:py-32">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Eyebrow>Lookbook</Eyebrow>
            <SplitHeading text="An archive of hand-finished work." italic={['hand-finished']} className="display mt-6 max-w-3xl text-[clamp(2.6rem,5.4vw,5rem)]" />
          </div>
          <div className="no-scrollbar -mx-5 flex gap-1 overflow-x-auto px-5 lg:mx-0 lg:max-w-[560px] lg:flex-wrap lg:justify-end lg:px-0">
            {LOOK_CATEGORIES.map((c) => (
              <button key={c} onClick={() => setFilter(c)} className={cn('relative shrink-0 px-3 py-2 text-[12px] uppercase tracking-[0.14em] transition', filter === c ? 'text-ink' : 'text-stone hover:text-ink')}>
                {c}
                {filter === c && <motion.span layoutId="look-filter" className="absolute inset-x-3 bottom-0 h-px bg-gold" />}
              </button>
            ))}
          </div>
        </div>

        {isOwner && (
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <span className="eyebrow mr-1 text-gold">Owner tools</span>
            <button onClick={() => setEditing('new')} className="btn-pill btn-dark">
              <Plus size={14} strokeWidth={1.25} /> Add photo
            </button>
            <button onClick={() => window.confirm('Replace your whole lookbook with the original sample photos?') && restoreLookbook()} className="btn-pill btn-outline">
              <RotateCcw size={13} strokeWidth={1.25} /> Restore sample photos
            </button>
          </div>
        )}
        {looks.length === 0 && <p className="mt-14 text-center text-sm text-stone">No designs here yet.</p>}

        <motion.div key={filter} className="mt-14 columns-2 gap-3 sm:gap-5 lg:columns-4">
          <>
            {looks.map((l, i) => {
              const artist = artists.find((a) => a.id === l.artistId)
              return (
                <div key={l.id} className="relative mb-3 break-inside-avoid sm:mb-5">
                <motion.button
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: i * 0.03, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => setLightbox(l.id)}
                  className="group relative block w-full overflow-hidden rounded-2xl text-left"
                >
                  <SafeImage key={l.photo.slice(-32)} src={lookImg(l, 700)} alt={l.title} className={cn(l.tall ? 'aspect-[3/4.4]' : 'aspect-[4/4.6]')} imgClassName="transition-transform duration-[1.4s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-espresso/75 via-espresso/0 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4 text-alabaster">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-gold">{l.category}</p>
                      <p className="mt-1 font-serif text-xl leading-tight sm:text-2xl">{l.title}</p>
                      {artist && <p className="mt-0.5 text-[11px] text-alabaster/60">by {artist.name.split(' ')[0]}</p>}
                    </div>
                    <span className="flex h-9 w-9 translate-y-2 items-center justify-center rounded-full border border-white/40 opacity-0 backdrop-blur transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                      <Plus size={15} strokeWidth={1.25} />
                    </span>
                  </div>
                </motion.button>
                {isOwner && (
                  <span className="absolute right-2 top-2 flex gap-1.5">
                    <button onClick={() => setEditing(l)} aria-label={`Edit ${l.title}`} className="flex h-9 w-9 items-center justify-center rounded-full bg-alabaster/90 backdrop-blur transition hover:bg-espresso hover:text-alabaster">
                      <Pencil size={14} strokeWidth={1.25} />
                    </button>
                    <button onClick={() => window.confirm(`Delete “${l.title}” from the lookbook?`) && deleteLook(l.id)} aria-label={`Delete ${l.title}`} className="flex h-9 w-9 items-center justify-center rounded-full bg-alabaster/90 backdrop-blur transition hover:bg-espresso hover:text-alabaster">
                      <Trash2 size={14} strokeWidth={1.25} />
                    </button>
                  </span>
                )}
                </div>
              )
            })}
          </>
        </motion.div>
      </div>
      {isOwner && <LookEditor editing={editing} onClose={() => setEditing(null)} />}
    </section>
  )
}

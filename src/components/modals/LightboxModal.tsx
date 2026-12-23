import { ChevronLeft, ChevronRight, Clock, Palette, Sparkles, Tag } from 'lucide-react'
import { useEffect } from 'react'
import { lookImg } from '../../data/salonData'
import { img, minutesLabel, money } from '../../lib/utils'
import { useCatalogStore } from '../../store/useCatalogStore'
import { useBookingStore } from '../../store/useBookingStore'
import { toast, useUIStore } from '../../store/useUIStore'
import { Modal } from '../ui/Overlay'
import { SafeImage } from '../ui/SafeImage'

export function LightboxModal() {
  const { lightboxId, setLightbox } = useUIStore()
  const openDrawer = useBookingStore((s) => s.openDrawer)
  const LOOKS = useCatalogStore((s) => s.looks)
  const ARTISTS = useCatalogStore((s) => s.artists)
  const idx = LOOKS.findIndex((l) => l.id === lightboxId)
  const look = idx >= 0 ? LOOKS[idx] : null
  const artist = ARTISTS.find((a) => a.id === look?.artistId)
  const nav = (d: number) => setLightbox(LOOKS[(idx + d + LOOKS.length) % LOOKS.length].id)

  useEffect(() => {
    if (!look) return
    const h = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') nav(1)
      if (e.key === 'ArrowLeft') nav(-1)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  return (
    <Modal open={!!look} onClose={() => setLightbox(null)} label="Look details" className="max-w-[1080px] rounded-[28px]" dark>
      {look && (
        <div className="grid md:grid-cols-[1.15fr_1fr]">
          <div className="relative">
            <SafeImage key={look.id} src={lookImg(look, 1400)} alt={look.title} className="aspect-[4/5] md:h-full md:min-h-[620px]" />
            <div className="absolute bottom-4 left-4 flex gap-2">
              <button onClick={() => nav(-1)} aria-label="Previous look" className="flex h-11 w-11 items-center justify-center rounded-full bg-alabaster/85 backdrop-blur transition hover:bg-espresso hover:text-alabaster">
                <ChevronLeft size={17} strokeWidth={1.25} />
              </button>
              <button onClick={() => nav(1)} aria-label="Next look" className="flex h-11 w-11 items-center justify-center rounded-full bg-alabaster/85 backdrop-blur transition hover:bg-espresso hover:text-alabaster">
                <ChevronRight size={17} strokeWidth={1.25} />
              </button>
            </div>
          </div>
          <div className="flex flex-col p-7 sm:p-10">
            <p className="eyebrow text-gold">{look.category}</p>
            <h3 className="display mt-3 text-5xl">{look.title}</h3>

            {artist && (
            <div className="mt-8 flex items-center gap-4 border-y border-hairline py-5">
              <SafeImage src={img(artist.photo, 200, '&crop=faces')} alt={artist.name} className="h-14 w-14 shrink-0 rounded-full" />
              <div>
                <p className="text-[10.5px] uppercase tracking-[0.18em] text-stone">Artist</p>
                <p className="font-serif text-xl">{artist.name}</p>
                <p className="text-xs text-stone">{artist.title}</p>
              </div>
            </div>
            )}

            <dl className="mt-6 grid gap-5">
              <div className="flex gap-3">
                <Palette size={16} strokeWidth={1.25} className="mt-0.5 text-gold" />
                <div>
                  <dt className="text-[10.5px] uppercase tracking-[0.18em] text-stone">Shades used</dt>
                  <dd className="mt-1 flex flex-wrap gap-1.5">
                    {look.shades.map((s) => (
                      <span key={s} className="rounded-full border border-hairline px-2.5 py-1 text-xs">{s}</span>
                    ))}
                  </dd>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-5">
                <div className="flex gap-3">
                  <Clock size={16} strokeWidth={1.25} className="mt-0.5 text-gold" />
                  <div>
                    <dt className="text-[10.5px] uppercase tracking-[0.18em] text-stone">Duration</dt>
                    <dd className="mt-1 text-sm">{minutesLabel(look.minutes)}</dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Tag size={16} strokeWidth={1.25} className="mt-0.5 text-gold" />
                  <div>
                    <dt className="text-[10.5px] uppercase tracking-[0.18em] text-stone">Price tier</dt>
                    <dd className="mt-1 text-sm">{look.tier} · from {money(look.price)}</dd>
                  </div>
                </div>
              </div>
            </dl>

            <button
              onClick={() => {
                openDrawer({ serviceIds: look.serviceIds, lookNote: `Lookbook: “${look.title}”`, artistId: artist?.id ?? null })
                setLightbox(null)
                toast({ title: `“${look.title}” added to your booking`, body: artist ? `${artist.name} pre-selected as your artist.` : 'Pick a time in the booking drawer.', tone: 'gold' })
              }}
              className="btn-pill btn-dark mt-auto w-full pt-[0.85rem]"
              style={{ marginTop: 36 }}
            >
              <Sparkles size={14} strokeWidth={1.25} /> Book This Exact Design
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}

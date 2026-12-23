import { motion, useScroll, useTransform } from 'framer-motion'
import { Award, Droplets, Leaf, Pencil, Plus, RotateCcw, ShieldCheck, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { PHOTO, TESTIMONIALS, type Artist } from '../../data/salonData'
import { img } from '../../lib/utils'
import { useCurrentUser } from '../../store/useAuthStore'
import { useBookingStore } from '../../store/useBookingStore'
import { useCatalogStore } from '../../store/useCatalogStore'
import { useSalon } from '../../store/useDemoStore'
import { ArtistEditor } from '../owner/CatalogEditors'
import { Eyebrow, Reveal, SplitHeading } from '../ui/Reveal'
import { SafeImage } from '../ui/SafeImage'

export function About() {
  const salon = useSalon()
  const openDrawer = useBookingStore((s) => s.openDrawer)
  const { artists, deleteArtist, restoreArtists } = useCatalogStore()
  const isOwner = useCurrentUser()?.role === 'owner'
  const [editing, setEditing] = useState<Artist | 'new' | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y1 = useTransform(scrollYProgress, [0, 1], ['8%', '-8%'])
  const y2 = useTransform(scrollYProgress, [0, 1], ['-4%', '10%'])

  const pillars = [
    { icon: Leaf, title: '10-Free & HEMA-Free', body: 'Every lacquer is free of the ten most common toxins, and our gels are HEMA-free to protect against allergy.' },
    { icon: ShieldCheck, title: 'Medical-Grade Autoclave', body: 'Metal tools are sealed in sterilization pouches and opened in front of you. Files and buffers are single-use.' },
    { icon: Droplets, title: 'Waterless Rituals', body: 'Our dry-manicure method protects your nail plate and helps polish adhere for weeks longer.' },
    { icon: Award, title: 'Master-Trained Artists', body: 'Every artist completes 200+ hours of in-house training before taking their first guest.' },
  ]

  return (
    <section id="about" className="relative overflow-hidden bg-alabaster py-24 sm:py-32">
      <div ref={ref} className="mx-auto grid max-w-[1440px] gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:gap-20">
        <div className="relative h-[520px] sm:h-[640px]">
          <motion.div style={{ y: y1 }} className="absolute left-0 top-0 w-[68%] overflow-hidden rounded-t-[240px] rounded-b-3xl">
            <SafeImage src={img(PHOTO.salonInterior, 900)} alt={`${salon.name} studio interior`} className="aspect-[3/4]" />
          </motion.div>
          <motion.div style={{ y: y2 }} className="absolute bottom-0 right-0 w-[52%] overflow-hidden rounded-3xl border-[6px] border-alabaster shadow-2xl">
            <SafeImage src={img(PHOTO.nailPainting, 700)} alt="Artist at work" className="aspect-[4/5]" />
          </motion.div>
          <div className="absolute bottom-10 left-4 flex h-28 w-28 items-center justify-center rounded-full bg-espresso text-center text-alabaster sm:h-32 sm:w-32">
            <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full animate-[spin_24s_linear_infinite]">
              <defs>
                <path id="circ" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
              </defs>
              <text fontSize="6.6" letterSpacing="2.2" fill="#C5A059">
                <textPath href="#circ">CLEAN BEAUTY · HEMA-FREE · EST. 2014 ·</textPath>
              </text>
            </svg>
            <span className="font-serif text-2xl italic">2014</span>
          </div>
        </div>

        <div className="flex flex-col justify-center">
          <Eyebrow>Our Philosophy</Eyebrow>
          <SplitHeading text={`A quieter kind of luxury in ${salon.city}.`} italic={['quieter']} className="display mt-6 text-[clamp(2.4rem,4.6vw,4.4rem)]" />
          <Reveal delay={0.15}>
            <p className="mt-7 text-[15px] leading-relaxed text-stone">
              {salon.name} began with a simple belief: that a manicure should feel like an hour of genuine care, not a production line. Our atelier in {salon.cityState} pairs master nail artists with the cleanest formulas available, in a space designed for stillness — soft linen, warm light and the scent of camellia oil.
            </p>
            <p className="mt-4 text-[15px] leading-relaxed text-stone">
              We treat hygiene the way a surgical suite does, and nail art the way a couturier treats a gown. Both are non-negotiable.
            </p>
          </Reveal>
          <div className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {pillars.map((p, i) => (
              <Reveal key={p.title} delay={0.1 + i * 0.07}>
                <p.icon size={20} strokeWidth={1.25} className="text-gold" />
                <p className="mt-3 font-serif text-xl">{p.title}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-stone">{p.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>

      {/* Meet the artists */}
      <div className="mx-auto mt-28 max-w-[1440px] px-5 sm:px-8">
        <div className="flex items-end justify-between gap-6">
          <div>
            <Eyebrow>Meet the Artists</Eyebrow>
            <h3 className="display mt-5 text-[clamp(2.2rem,4vw,3.6rem)]">
              The hands behind <span className="italic text-gold">the work</span>
            </h3>
          </div>
          <p className="hidden text-xs uppercase tracking-[0.18em] text-stone sm:block">Scroll →</p>
        </div>
      </div>
      {isOwner && (
        <div className="mx-auto mt-6 flex max-w-[1440px] flex-wrap items-center gap-2 px-5 sm:px-8">
          <span className="eyebrow mr-1 text-gold">Owner tools</span>
          <button onClick={() => setEditing('new')} className="btn-pill btn-dark">
            <Plus size={14} strokeWidth={1.25} /> Add artist
          </button>
          <button onClick={() => window.confirm('Replace your whole team with the original sample artists?') && restoreArtists()} className="btn-pill btn-outline">
            <RotateCcw size={13} strokeWidth={1.25} /> Restore sample artists
          </button>
        </div>
      )}
      {artists.length === 0 && <p className="mt-10 text-center text-sm text-stone">No artists listed yet.</p>}
      <div className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:px-8 xl:px-[max(2rem,calc((100vw-1440px)/2+2rem))]">
        {artists.map((a, i) => (
          <Reveal key={a.id} delay={i * 0.06} className="w-[78vw] shrink-0 snap-start sm:w-[340px]">
            <div className="group">
              <div className="relative overflow-hidden rounded-[24px]">
                <SafeImage key={a.photo.slice(-32)} src={img(a.photo, 700, '&crop=faces')} alt={a.name} className="aspect-[4/5]" imgClassName="grayscale-[35%] transition duration-1000 group-hover:scale-105 group-hover:grayscale-0" />
                <div className="absolute inset-x-3 bottom-3 flex translate-y-3 gap-1.5 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                  {a.portfolio.map((p, k) => (
                    <SafeImage key={p.slice(-32) + k} src={img(p, 200)} alt="" className="h-14 flex-1 rounded-xl border-2 border-alabaster" />
                  ))}
                </div>
              </div>
              {isOwner && (
                <div className="mt-3 flex gap-2">
                  <button onClick={() => setEditing(a)} aria-label={`Edit ${a.name}`} className="btn-pill btn-outline flex-1">
                    <Pencil size={13} strokeWidth={1.25} /> Edit
                  </button>
                  <button onClick={() => window.confirm(`Delete ${a.name} from your team?`) && deleteArtist(a.id)} aria-label={`Delete ${a.name}`} className="btn-pill btn-outline flex-1">
                    <Trash2 size={13} strokeWidth={1.25} /> Delete
                  </button>
                </div>
              )}
              <div className="mt-4 flex items-start justify-between gap-3">
                <div>
                  <p className="font-serif text-2xl">{a.name}</p>
                  <p className="text-xs text-stone">{a.title} · {a.years} yrs</p>
                </div>
                <button onClick={() => openDrawer({ artistId: a.id })} className="shrink-0 rounded-full border border-hairline px-3 py-1.5 text-[10.5px] uppercase tracking-[0.14em] transition hover:bg-espresso hover:text-alabaster">
                  Book
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {a.specialties.map((s) => (
                  <span key={s} className="rounded-full bg-silk px-2.5 py-1 text-[10.5px] text-stone">{s}</span>
                ))}
              </div>
            </div>
          </Reveal>
        ))}
      </div>

      {/* Testimonials */}
      <div className="mx-auto mt-24 grid max-w-[1440px] gap-5 px-5 sm:px-8 md:grid-cols-3">
        {TESTIMONIALS.map((t, i) => (
          <Reveal key={t.name} delay={i * 0.08}>
            <figure className="h-full border-t border-hairline pt-6">
              <p className="text-gold">★★★★★</p>
              <blockquote className="mt-4 font-serif text-2xl leading-snug">“{t.quote}”</blockquote>
              <figcaption className="mt-5 text-xs uppercase tracking-[0.16em] text-stone">
                {t.name} · {t.detail}
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
      {isOwner && <ArtistEditor editing={editing} onClose={() => setEditing(null)} />}
    </section>
  )
}

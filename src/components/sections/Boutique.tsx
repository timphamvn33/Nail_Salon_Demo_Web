import { AnimatePresence, motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { PRODUCTS } from '../../data/salonData'
import { cn, img, money } from '../../lib/utils'
import { useCartStore } from '../../store/useCartStore'
import { useSalon } from '../../store/useDemoStore'
import { toast } from '../../store/useUIStore'
import { Eyebrow, Reveal, SplitHeading } from '../ui/Reveal'
import { SafeImage } from '../ui/SafeImage'

export function Boutique() {
  const salon = useSalon()
  const add = useCartStore((s) => s.add)
  const [pid, setPid] = useState(PRODUCTS[0].id)
  const [shot, setShot] = useState(0)
  const [note, setNote] = useState(0)
  const product = PRODUCTS.find((p) => p.id === pid)!

  useEffect(() => {
    setShot(0)
    setNote(0)
  }, [pid])

  const quickAdd = (id: string) => {
    add(id)
    const p = PRODUCTS.find((x) => x.id === id)!
    toast({ title: `${p.name} added to bag`, body: money(p.price) })
  }

  return (
    <section id="boutique" className="py-24 sm:py-32">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
          <div>
            <Eyebrow>The Boutique</Eyebrow>
            <SplitHeading text="Take the ritual home." italic={['ritual']} className="display mt-6 text-[clamp(2.6rem,5.4vw,5rem)]" />
          </div>
          <Reveal delay={0.15}>
            <p className="max-w-md text-[15px] leading-relaxed text-stone lg:ml-auto">
              Small-batch care made with our artists and bottled under the {salon.name} name. Choose a piece to see it up close.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-[1.25fr_1fr]">
          {/* Product stage */}
          <div className="flex flex-col overflow-hidden rounded-[32px] border border-hairline bg-alabaster">
          <div className="relative aspect-[4/3.6] overflow-hidden bg-silk">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={product.id + shot}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="group absolute inset-0"
              >
                <SafeImage src={img(product.gallery[shot], 1400, '&h=1260')} alt={product.name} className="absolute inset-0" imgClassName="transition-transform duration-[1.6s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.07]" eager />
              </motion.div>
            </AnimatePresence>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-espresso/15 via-transparent to-transparent" />

            {/* salon-branded label chip */}
            <div className="absolute left-4 top-4 rounded-2xl border border-white/50 bg-alabaster/80 px-4 py-2.5 backdrop-blur-md">
              <p className="text-[9.5px] uppercase tracking-[0.28em] text-stone">Bottled for</p>
              <p className="font-serif text-lg italic leading-tight">{salon.name}</p>
            </div>

            {/* gallery thumbnails */}
            <div className="absolute right-4 top-4 flex flex-col gap-2">
              {product.gallery.map((g, i) => (
                <button key={g + i} onClick={() => setShot(i)} aria-label={`View image ${i + 1}`} className={cn('h-14 w-14 overflow-hidden rounded-xl border-2 transition', shot === i ? 'border-gold' : 'border-white/70 opacity-75 hover:opacity-100')}>
                  <SafeImage src={img(g, 200)} alt="" className="h-full w-full" />
                </button>
              ))}
            </div>

          </div>
            {/* details + add */}
            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <motion.p key={product.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="font-serif text-2xl leading-none">
                    {product.name}
                  </motion.p>
                  <p className="mt-1 text-xs text-stone">{product.subtitle}</p>
                </div>
                <button onClick={() => quickAdd(product.id)} className="btn-pill btn-dark">
                  <Plus size={14} strokeWidth={1.25} /> Add · {money(product.price)}
                </button>
              </div>
              {product.notes.length > 0 && (
                <div className="mt-4 border-t border-hairline pt-3">
                  <div className="flex flex-wrap gap-1.5">
                    {product.notes.map((n, i) => (
                      <button key={n.title} onClick={() => setNote(i)} className={cn('rounded-full border px-3 py-1 text-[11px] transition', note === i ? 'border-espresso bg-espresso text-alabaster' : 'border-hairline hover:border-ink/40')}>
                        {n.title}
                      </button>
                    ))}
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.p key={product.id + note} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-2 text-xs leading-relaxed text-stone">
                      {product.notes[note]?.body}
                    </motion.p>
                  </AnimatePresence>
                </div>
              )}
            </div>
          </div>

          {/* Product list */}
          <div className="flex flex-col gap-3">
            {PRODUCTS.map((p) => (
              <div key={p.id} className={cn('group flex items-center gap-4 rounded-[22px] border p-3 transition-all duration-500', pid === p.id ? 'border-gold bg-alabaster shadow-[0_20px_50px_-30px_rgba(197,160,89,.6)]' : 'border-hairline hover:border-ink/25')}>
                <button onClick={() => setPid(p.id)} className="flex flex-1 items-center gap-4 text-left">
                  <SafeImage src={img(p.photo, 300)} alt={p.name} className="h-20 w-20 shrink-0 rounded-2xl" />
                  <div className="min-w-0">
                    <p className="font-serif text-xl leading-tight">{p.name}</p>
                    <p className="mt-0.5 truncate text-xs text-stone">{p.subtitle}</p>
                    <p className="mt-1.5 text-[10.5px] uppercase tracking-[0.14em] text-gold">{pid === p.id ? 'Now viewing' : 'View details'}</p>
                  </div>
                </button>
                <div className="flex flex-col items-end gap-2 pr-1">
                  <span className="font-serif text-xl">{money(p.price)}</span>
                  <button onClick={() => quickAdd(p.id)} aria-label={`Add ${p.name} to bag`} className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline transition hover:border-espresso hover:bg-espresso hover:text-alabaster">
                    <Plus size={15} strokeWidth={1.25} />
                  </button>
                </div>
              </div>
            ))}
            <div className="mt-2 rounded-[22px] bg-espresso p-6 text-alabaster">
              <p className="eyebrow text-gold">Complimentary</p>
              <p className="mt-2 font-serif text-2xl">Gift wrapping &amp; in-studio pickup</p>
              <p className="mt-1 text-xs text-alabaster/60">Order online, collect at {salon.address.split(',')[0]} on your next visit.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

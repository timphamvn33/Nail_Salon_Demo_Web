import { motion } from 'framer-motion'
import { ArrowRight, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { NAIL_COLORS, NAIL_FINISHES, NAIL_PRESETS, NAIL_SHAPES, type NailFinish, type NailShape } from '../../data/salonData'
import { cn } from '../../lib/utils'
import { useBookingStore } from '../../store/useBookingStore'
import { toast } from '../../store/useUIStore'
import { NailStudio2D } from '../studio/NailStudio2D'
import { Eyebrow, Reveal, SplitHeading } from '../ui/Reveal'

const ShapeIcon = ({ shape }: { shape: NailShape }) => {
  const d = {
    almond: 'M6 22 V12 C6 6 10 2 12 1 C14 2 18 6 18 12 V22',
    coffin: 'M6 22 V13 L8.5 2 H15.5 L18 13 V22',
    stiletto: 'M6 22 V13 C6 9 10 4 12 0.5 C14 4 18 9 18 13 V22',
    squoval: 'M6 22 V9 C6 7 7 6 9 6 H15 C17 6 18 7 18 9 V22',
  }[shape]
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.1">
      <path d={d} />
    </svg>
  )
}

export function Studio() {
  const [shape, setShape] = useState<NailShape>('almond')
  const [finish, setFinish] = useState<NailFinish>('gloss')
  const [colorId, setColorId] = useState('rose')
  const color = NAIL_COLORS.find((c) => c.id === colorId)!
  const openDrawer = useBookingStore((s) => s.openDrawer)

  const shapeLabel = NAIL_SHAPES.find((s) => s.id === shape)!.label
  const finishLabel = NAIL_FINISHES.find((f) => f.id === finish)!.label

  const bookLook = () => {
    const ids = [shape === 'squoval' ? 'm-gel' : 'x-gelx']
    if (finish !== 'gloss') ids.push('a-2')
    openDrawer({ serviceIds: ids, lookNote: `${shapeLabel} · ${finishLabel} · ${color.name}` })
    toast({ title: 'Look saved to your booking', body: `${shapeLabel}, ${finishLabel} in ${color.name}`, tone: 'gold' })
  }

  return (
    <section id="studio" className="relative overflow-hidden bg-espresso py-24 text-alabaster sm:py-32">
      <div className="grain absolute inset-0" />
      <div className="pointer-events-none absolute left-1/4 top-1/3 h-[500px] w-[500px] rounded-full bg-blush/10 blur-[140px]" />
      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
          <div>
            <Eyebrow className="!text-alabaster/60">Nail Studio</Eyebrow>
            <SplitHeading text="Design your set before you sit down." italic={['set']} className="display mt-6 text-[clamp(2.6rem,5.4vw,5rem)]" />
          </div>
          <Reveal delay={0.2}>
            <p className="max-w-md text-[15px] leading-relaxed text-alabaster/60 lg:ml-auto">
              Try every shape, finish and colour on a real hand — hover over the nails to see the cat-eye shimmer move — then book the exact look — your artist will receive it with your reservation.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-[1.35fr_1fr]">
          {/* Canvas */}
          <div className="relative aspect-square overflow-hidden rounded-[32px] border border-white/10 bg-[#E9A8B6] sm:aspect-[5/4]">
            <div className="shimmer absolute inset-0 opacity-30" />
            <NailStudio2D shape={shape} finish={finish} hex={color.hex} />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-0.5 rounded-2xl bg-espresso/55 px-3 py-2 backdrop-blur-md sm:left-4 sm:top-4 sm:gap-1 sm:px-4 sm:py-3">
              <span className="eyebrow text-gold">Now viewing</span>
              <motion.span key={shape + finish + colorId} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="font-serif text-lg italic sm:text-2xl">
                {shapeLabel} · {finishLabel}
              </motion.span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-col gap-8 rounded-[32px] border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div>
              <p className="eyebrow text-alabaster/50">01 · Shape</p>
              <div className="mt-4 grid grid-cols-4 gap-2">
                {NAIL_SHAPES.map((s) => (
                  <button key={s.id} onClick={() => setShape(s.id)} className={cn('flex flex-col items-center gap-2 rounded-2xl border px-2 py-3 text-[10.5px] uppercase tracking-[0.1em] transition-all duration-500', shape === s.id ? 'border-gold bg-gold/10 text-gold' : 'border-white/10 text-alabaster/70 hover:border-white/30')} aria-pressed={shape === s.id}>
                    <ShapeIcon shape={s.id} />
                    <span className="text-center leading-tight">{s.label.split(' / ')[0]}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="eyebrow text-alabaster/50">02 · Finish</p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {NAIL_FINISHES.map((f) => (
                  <button key={f.id} onClick={() => setFinish(f.id)} className={cn('rounded-2xl border px-4 py-3 text-left transition-all duration-500', finish === f.id ? 'border-gold bg-gold/10' : 'border-white/10 hover:border-white/30')} aria-pressed={finish === f.id}>
                    <span className={cn('block text-sm', finish === f.id ? 'text-gold' : 'text-alabaster')}>{f.label}</span>
                    <span className="mt-0.5 block text-[11px] text-alabaster/45">{f.note}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between">
                <p className="eyebrow text-alabaster/50">03 · Colour</p>
                <span className="font-serif text-lg italic text-alabaster/80">{color.name}</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {NAIL_COLORS.map((c) => (
                  <button key={c.id} onClick={() => setColorId(c.id)} aria-label={c.name} className={cn('h-9 w-9 rounded-full ring-offset-2 ring-offset-espresso transition-all duration-300', colorId === c.id ? 'scale-110 ring-1 ring-gold' : 'hover:scale-105')} style={{ background: c.hex, boxShadow: 'inset 0 -6px 10px rgba(0,0,0,.18), inset 0 4px 8px rgba(255,255,255,.35)' }} />
                ))}
              </div>
            </div>

            <div>
              <p className="eyebrow text-alabaster/50">Editorial presets</p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {NAIL_PRESETS.map((p) => {
                  const on = p.shape === shape && p.finish === finish && p.color === colorId
                  return (
                    <button
                      key={p.id}
                      onClick={() => {
                        setShape(p.shape)
                        setFinish(p.finish)
                        setColorId(p.color)
                      }}
                      className={cn('flex items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition', on ? 'border-gold/60 bg-white/[0.06]' : 'border-white/10 hover:border-white/25')}
                    >
                      <span className="h-7 w-7 shrink-0 rounded-full" style={{ background: NAIL_COLORS.find((c) => c.id === p.color)!.hex }} />
                      <span>
                        <span className="block text-[13px] leading-tight">{p.name}</span>
                        <span className="text-[10.5px] text-alabaster/45">{p.caption}</span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            <button onClick={bookLook} className="btn-pill btn-gold mt-auto w-full">
              <Sparkles size={14} strokeWidth={1.25} /> Book This Look <ArrowRight size={14} strokeWidth={1.25} />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

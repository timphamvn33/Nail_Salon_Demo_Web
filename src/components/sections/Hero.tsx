import { motion } from 'framer-motion'
import { ArrowDownRight, Leaf, MapPin, ShieldCheck, Star } from 'lucide-react'
import { cn, scrollToId } from '../../lib/utils'
import { useBookingStore } from '../../store/useBookingStore'
import { useSalon } from '../../store/useDemoStore'
import { Magnetic } from '../ui/Magnetic'
import { HeroSalonTour } from './HeroSalonTour'

const ease = [0.22, 1, 0.36, 1] as const

export function Hero() {
  const salon = useSalon()
  const openBooking = useBookingStore((s) => s.openDrawer)

  return (
    <section className="relative overflow-hidden">
      {/* soft background washes */}
      <div className="pointer-events-none absolute -right-40 top-10 h-[620px] w-[620px] rounded-full bg-blush/25 blur-[140px]" />
      <div className="pointer-events-none absolute left-1/3 top-1/2 h-[420px] w-[420px] rounded-full bg-gold/10 blur-[120px]" />

      <div className="relative mx-auto grid max-w-[1440px] gap-8 px-5 pb-16 pt-6 sm:px-8 lg:min-h-[calc(100svh-130px)] lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-4 lg:pb-20">
        {/* Copy */}
        <div className="relative z-10">
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease }} className="inline-flex items-center gap-2 rounded-full border border-hairline bg-alabaster/70 py-1.5 pl-1.5 pr-4 backdrop-blur">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-espresso text-gold">
              <MapPin size={12} strokeWidth={1.5} />
            </span>
            <span className="text-[11px] uppercase tracking-[0.2em] text-stone">
              Premier Nail Atelier in <span className="text-ink">{salon.cityState}</span>
            </span>
          </motion.div>

          <h1 className="display mt-8 text-[clamp(3.2rem,7vw,7rem)]">
            {['Sculpted', 'Artistry.'].map((w, i) => (
              <span key={w} className="block overflow-hidden pb-[0.06em]">
                <motion.span className={cn('inline-block', i === 1 && 'italic text-gold')} initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 1.3, delay: 0.15 + i * 0.12, ease }}>
                  {w}
                </motion.span>
              </span>
            ))}
            <span className="block overflow-hidden pb-[0.06em]">
              <motion.span className="inline-block" initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 1.3, delay: 0.4, ease }}>
                Effortless <span className="italic">Ritual.</span>
              </motion.span>
            </span>
          </h1>

          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.7, ease }} className="mt-7 max-w-[30rem] text-[15px] leading-relaxed text-stone">
            {salon.name} is a sanctuary for modern hands — couture nail art, sculpted extensions and unhurried spa rituals, performed with 10-free, HEMA-free formulas and medical-grade care.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.85, ease }} className="mt-9 flex flex-wrap items-center gap-3">
            <Magnetic>
              <button onClick={() => openBooking()} className="btn-pill btn-dark">
                Reserve Your Ritual <ArrowDownRight size={15} strokeWidth={1.25} className="-rotate-90" />
              </button>
            </Magnetic>
            <button onClick={() => scrollToId('services')} className="btn-pill btn-outline">
              Explore the Menu
            </button>
          </motion.div>

          <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 1.05 }} className="mt-12 grid max-w-xl grid-cols-3 border-y border-hairline">
            {[
              { icon: <Star size={15} strokeWidth={1.25} className="fill-gold text-gold" />, big: '4.9★', small: '1,200+ reviews' },
              { icon: <Leaf size={15} strokeWidth={1.25} className="text-gold" />, big: '10-Free', small: 'Non-toxic formulas' },
              { icon: <ShieldCheck size={15} strokeWidth={1.25} className="text-gold" />, big: 'Hospital-Grade', small: 'Sterilization' },
            ].map((b, i) => (
              <li key={i} className={cn('py-4 pr-3', i > 0 && 'border-l border-hairline pl-4')}>
                <div className="flex items-center gap-2">{b.icon}<span className="font-serif text-xl leading-none">{b.big}</span></div>
                <p className="mt-1.5 text-[10.5px] uppercase tracking-[0.14em] text-stone">{b.small}</p>
              </li>
            ))}
          </motion.ul>
        </div>

        {/* Salon interior photo tour */}
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.6, delay: 0.2, ease }} className="relative">
          <div className="relative mx-auto h-[560px] w-full max-w-[620px] overflow-hidden rounded-[36px] border border-hairline bg-silk shadow-[0_40px_80px_-40px_rgba(60,40,30,0.35)] sm:h-[640px] lg:h-[min(calc(100svh-170px),720px)] lg:min-h-[560px]">
            <HeroSalonTour />
          </div>
        </motion.div>
      </div>
    </section>
  )
}

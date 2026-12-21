import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { SALON_TOUR } from '../../data/salonData'
import { cn, img } from '../../lib/utils'
import { useSalon } from '../../store/useDemoStore'

const INTERVAL = 5000
const ease = [0.22, 1, 0.36, 1] as const

/** Soft, bright grading applied to every interior shot so the set feels like one shoot. */
const GRADE = 'brightness(1.06) contrast(0.94) saturate(0.92)'

/**
 * Auto-advancing photo tour of the salon interior.
 * Pauses on hover/focus and when the tab is hidden; supports arrows, thumbnails, swipe and keyboard.
 */
export function HeroSalonTour() {
  const salon = useSalon()
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [paused, setPaused] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [cycle, setCycle] = useState(0) // restarts the progress bar after manual navigation
  const timer = useRef<number | undefined>(undefined)
  const count = SALON_TOUR.length
  const slide = SALON_TOUR[index]
  const running = !paused && !hovered && !hidden

  const go = useCallback(
    (i: number) => {
      setIndex(((i % count) + count) % count)
      setCycle((c) => c + 1)
    },
    [count],
  )

  // autoplay
  useEffect(() => {
    if (!running) return
    timer.current = window.setTimeout(() => go(index + 1), INTERVAL)
    return () => window.clearTimeout(timer.current)
  }, [running, index, cycle, go])

  // pause while the tab is hidden
  useEffect(() => {
    const onVis = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  // warm the cache so crossfades never flash
  useEffect(() => {
    SALON_TOUR.forEach((s) => {
      const im = new Image()
      im.src = img(s.photo, 1400, '&h=1700')
    })
  }, [])

  return (
    <div
      className="group/tour absolute inset-0 select-none"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(index + 1)
        if (e.key === 'ArrowLeft') go(index - 1)
      }}
      role="region"
      aria-roledescription="carousel"
      aria-label={`Inside ${salon.name}`}
      tabIndex={0}
    >
      {/* slides */}
      <AnimatePresence initial={false}>
        <motion.div
          key={slide.id}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.18}
          onDragEnd={(_, info) => {
            if (info.offset.x < -60) go(index + 1)
            else if (info.offset.x > 60) go(index - 1)
          }}
        >
          <motion.img
            src={img(slide.photo, 1400, '&h=1700')}
            alt={`${slide.room}, inside ${salon.name}`}
            draggable={false}
            className="h-full w-full object-cover"
            style={{ objectPosition: slide.focus ?? '50% 50%', filter: GRADE }}
            initial={{ scale: reduce ? 1 : 1.08 }}
            animate={{ scale: 1 }}
            transition={{ duration: reduce ? 0 : INTERVAL / 1000 + 1.5, ease: 'linear' }}
          />
        </motion.div>
      </AnimatePresence>

      {/* soft light wash: warm haze on top, creamy fade at the bottom for the caption */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/25 via-transparent to-transparent mix-blend-soft-light" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_70%_0%,rgba(255,244,232,0.35),transparent_60%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-espresso/55 via-espresso/15 to-transparent" />

      {/* top labels */}
      <div className="absolute inset-x-5 top-5 flex items-start justify-between gap-3 sm:inset-x-6 sm:top-6">
        <div className="rounded-2xl border border-white/50 bg-alabaster/80 px-4 py-2.5 backdrop-blur-md">
          <p className="text-[9.5px] uppercase tracking-[0.28em] text-stone">Inside the Atelier</p>
          <p className="font-serif text-lg italic leading-tight">{salon.name}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-white/50 bg-alabaster/75 px-3 py-1.5 font-serif text-sm tabular-nums backdrop-blur-md">
            {String(index + 1).padStart(2, '0')} <span className="text-stone">/ {String(count).padStart(2, '0')}</span>
          </span>
          <button
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/50 bg-alabaster/75 backdrop-blur-md transition hover:bg-alabaster"
          >
            {paused ? <Play size={13} strokeWidth={1.5} /> : <Pause size={13} strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {/* arrows */}
      {(['prev', 'next'] as const).map((dir) => (
        <button
          key={dir}
          onClick={() => go(index + (dir === 'next' ? 1 : -1))}
          aria-label={dir === 'next' ? 'Next photo' : 'Previous photo'}
          className={cn(
            'absolute top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-alabaster/70 text-ink backdrop-blur-md transition-all duration-500 hover:scale-105 hover:bg-alabaster sm:opacity-0 sm:group-hover/tour:opacity-100 sm:focus-visible:opacity-100',
            dir === 'prev' ? 'left-4' : 'right-4',
          )}
        >
          {dir === 'next' ? <ChevronRight size={18} strokeWidth={1.25} /> : <ChevronLeft size={18} strokeWidth={1.25} />}
        </button>
      ))}

      {/* caption + thumbnail rail */}
      <div className="absolute inset-x-3 bottom-3 rounded-[26px] border border-white/50 bg-alabaster/75 p-3 backdrop-blur-md sm:inset-x-5 sm:bottom-5">
        <div className="min-h-[52px] px-1" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={slide.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.5, ease }}>
              <p className="font-serif text-xl italic leading-none">{slide.room}</p>
              <p className="mt-1.5 text-[12px] leading-snug text-stone">{slide.caption}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
          {SALON_TOUR.map((s, i) => {
            const active = i === index
            return (
              <button
                key={s.id}
                onClick={() => go(i)}
                aria-label={`Show ${s.room}`}
                aria-current={active}
                className={cn('relative h-14 min-w-[64px] flex-1 overflow-hidden rounded-xl ring-1 transition-all duration-500', active ? 'ring-2 ring-gold' : 'opacity-65 ring-black/10 hover:opacity-100')}
              >
                <img src={img(s.photo, 220, '&h=140')} alt="" className="h-full w-full object-cover" style={{ filter: GRADE }} loading="lazy" draggable={false} />
                {/* progress bar on the active thumb */}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[3px] bg-white/40">
                    <motion.span
                      key={cycle + (running ? 'r' : 'p')}
                      className="block h-full origin-left bg-gold"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: running ? 1 : 0 }}
                      transition={{ duration: running ? INTERVAL / 1000 : 0.2, ease: 'linear' }}
                    />
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

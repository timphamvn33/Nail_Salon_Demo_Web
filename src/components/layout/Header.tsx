import { AnimatePresence, motion } from 'framer-motion'
import { Menu, ShoppingBag, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { cn, scrollToId } from '../../lib/utils'
import { useBookingStore } from '../../store/useBookingStore'
import { useCartStore } from '../../store/useCartStore'
import { useSalon } from '../../store/useDemoStore'
import { useUIStore } from '../../store/useUIStore'
import { Magnetic } from '../ui/Magnetic'

export const NAV = [
  { id: 'services', label: 'Services' },
  { id: 'studio', label: 'Nail Studio' },
  { id: 'lookbook', label: 'Lookbook' },
  { id: 'boutique', label: 'Boutique' },
  { id: 'journal', label: 'Journal' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
]

export function Wordmark({ className, light }: { className?: string; light?: boolean }) {
  const salon = useSalon()
  return (
    <span className={cn('flex flex-col leading-none', className)}>
      <span className={cn('font-serif text-[1.65rem] font-normal tracking-[-0.01em]', light ? 'text-alabaster' : 'text-ink')}>{salon.name}</span>
      <span className="mt-1 text-[8.5px] uppercase tracking-[0.42em] text-gold">Nail Atelier · {salon.city}</span>
    </span>
  )
}

export function Header() {
  const count = useCartStore((s) => s.lines.reduce((n, l) => n + l.qty, 0))
  const setCart = useCartStore((s) => s.setOpen)
  const openBooking = useBookingStore((s) => s.openDrawer)
  const { mobileMenu, setMobileMenu } = useUIStore()
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    NAV.forEach((n) => {
      const el = document.getElementById(n.id)
      if (el) io.observe(el)
    })
    return () => {
      window.removeEventListener('scroll', onScroll)
      io.disconnect()
    }
  }, [])

  const go = (id: string) => {
    setMobileMenu(false)
    setTimeout(() => scrollToId(id), mobileMenu ? 350 : 0)
  }

  return (
    <>
      <header className={cn('sticky top-0 z-50 transition-all duration-700', scrolled ? 'border-b border-hairline bg-alabaster/75 backdrop-blur-md' : 'border-b border-transparent bg-alabaster/0')}>
        <div className={cn('mx-auto flex max-w-[1440px] items-center justify-between gap-6 px-5 transition-all duration-700 sm:px-8', scrolled ? 'h-[68px]' : 'h-[84px]')}>
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Home" className="shrink-0 text-left">
            <Wordmark />
          </button>

          <nav className="hidden items-center gap-1 xl:flex">
            {NAV.map((n) => (
              <button key={n.id} onClick={() => go(n.id)} className="group relative px-3 py-2 text-[12px] uppercase tracking-[0.16em] text-ink/80 transition hover:text-ink">
                {n.label}
                <span className={cn('absolute inset-x-3 bottom-1 h-px origin-left bg-gold transition-transform duration-500', active === n.id ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100')} />
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button onClick={() => setCart(true)} className="relative flex h-11 w-11 items-center justify-center rounded-full border border-hairline transition hover:border-ink" aria-label={`Shopping bag, ${count} items`}>
              <ShoppingBag size={17} strokeWidth={1.25} />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span key={count} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-espresso">
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <Magnetic className="hidden sm:inline-block">
              <button onClick={() => openBooking()} className="btn-pill btn-dark">
                Book Appointment
              </button>
            </Magnetic>
            <button onClick={() => setMobileMenu(!mobileMenu)} className="flex h-11 w-11 items-center justify-center rounded-full border border-hairline xl:hidden" aria-label="Menu">
              {mobileMenu ? <X size={17} strokeWidth={1.25} /> : <Menu size={17} strokeWidth={1.25} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileMenu && (
          <motion.div initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} className="fixed inset-0 z-[45] flex flex-col bg-alabaster px-6 pb-10 pt-32 xl:hidden">
            <nav className="flex flex-col">
              {NAV.map((n, i) => (
                <motion.button key={n.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.05 }} onClick={() => go(n.id)} className="display border-b border-hairline py-4 text-left text-4xl">
                  {n.label}
                </motion.button>
              ))}
            </nav>
            <button
              onClick={() => {
                setMobileMenu(false)
                openBooking()
              }}
              className="btn-pill btn-dark mt-auto w-full"
            >
              Book Appointment
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

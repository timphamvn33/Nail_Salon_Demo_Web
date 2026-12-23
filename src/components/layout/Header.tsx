import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { goSection, goTo, useRoute } from '../../lib/route'
import { cn } from '../../lib/utils'
import { useAuthStore, useCurrentUser } from '../../store/useAuthStore'
import { useBookingStore } from '../../store/useBookingStore'
import { useSalon } from '../../store/useDemoStore'
import { useUIStore } from '../../store/useUIStore'
import { Magnetic } from '../ui/Magnetic'
import { PageTabs } from './PageTabs'
import { NotificationBell, ProfileMenu } from './UserMenu'

export const NAV = [
  { id: 'services', label: 'Services' },
  { id: 'studio', label: 'Nail Studio' },
  { id: 'lookbook', label: 'Lookbook' },
  { id: 'journal', label: 'Journal' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
]

export function Wordmark({ className, light }: { className?: string; light?: boolean }) {
  const salon = useSalon()
  return (
    <span className={cn('flex min-w-0 flex-col leading-none', className)}>
      <span className={cn('truncate font-serif text-[1.35rem] font-normal tracking-[-0.01em] sm:text-[1.65rem]', light ? 'text-alabaster' : 'text-ink')}>{salon.name}</span>
      <span className="mt-1 truncate text-[8px] uppercase tracking-[0.18em] text-gold sm:text-[8.5px] sm:tracking-[0.42em]">Nail Atelier · {salon.city}</span>
    </span>
  )
}

export function Header() {
  const openBooking = useBookingStore((s) => s.openDrawer)
  const { mobileMenu, setMobileMenu } = useUIStore()
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('')
  const { page } = useRoute()
  const user = useCurrentUser()
  const setAuthOpen = useAuthStore((s) => s.setAuthOpen)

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
  }, [page])

  const go = (id: string) => {
    setMobileMenu(false)
    setTimeout(() => goSection(id), mobileMenu ? 350 : 0)
  }

  return (
    <>
      <header className={cn('sticky top-0 z-50 border-b border-hairline transition-all duration-700', scrolled || page !== 'home' ? 'bg-alabaster/90 backdrop-blur-md' : 'bg-alabaster/0')}>
        <div className={cn('mx-auto flex max-w-[1440px] items-center justify-between gap-6 px-5 transition-all duration-700 sm:px-8', scrolled ? 'h-[68px]' : 'h-[84px]')}>
          <button onClick={() => (page === 'home' ? window.scrollTo({ top: 0, behavior: 'smooth' }) : goTo(''))} aria-label="Home" className="flex min-w-0 text-left">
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

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Magnetic className="hidden sm:inline-block">
              <button onClick={() => openBooking()} className="btn-pill btn-dark">
                Book Appointment
              </button>
            </Magnetic>
            {!user && (
              <button onClick={() => setAuthOpen(true)} className="btn-pill btn-outline !px-4 !py-2.5">
                Sign in
              </button>
            )}
            <NotificationBell />
            <ProfileMenu />
            <button onClick={() => setMobileMenu(!mobileMenu)} className="flex h-11 w-11 items-center justify-center rounded-full border border-hairline xl:hidden" aria-label="Page sections">
              {mobileMenu ? <X size={17} strokeWidth={1.25} /> : <Menu size={17} strokeWidth={1.25} />}
            </button>
          </div>
        </div>
        <PageTabs />
      </header>

      <AnimatePresence>
        {mobileMenu && (
          <motion.div initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} className="fixed inset-0 z-[45] flex flex-col overflow-y-auto bg-alabaster px-6 pb-10 pt-40 xl:hidden">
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

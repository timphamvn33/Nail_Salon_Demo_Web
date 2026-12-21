import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useState } from 'react'
import { useSalon } from '../../store/useDemoStore'

export function AnnouncementBar() {
  const salon = useSalon()
  const [open, setOpen] = useState(() => sessionStorage.getItem('promo-bar-dismissed') !== '1')
  const items = [
    <>NEW CLIENT PRIVILEGE at {salon.name}: Enjoy 15% off your first bespoke manicure with code <b className="font-semibold text-gold">VELVET15</b></>,
    <>Complimentary champagne or herbal tea with every visit</>,
    <>Weekday Happy Hour · 10% off Tue–Thu, 10am–2pm</>,
    <>Now booking bridal party suites in {salon.cityState}</>,
  ]
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} className="relative z-[60] overflow-hidden bg-espresso text-alabaster/85">
          <div className="relative flex h-9 items-center">
            <div className="flex w-full overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]">
              <div className="marquee-track flex shrink-0 items-center whitespace-nowrap">
                {[0, 1].map((k) => (
                  <div key={k} className="flex items-center" aria-hidden={k === 1}>
                    {items.map((it, i) => (
                      <span key={i} className="flex items-center text-[11px] uppercase tracking-[0.18em]">
                        <span className="px-8">{it}</span>
                        <span className="text-gold">✦</span>
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <button
              onClick={() => {
                sessionStorage.setItem('promo-bar-dismissed', '1')
                setOpen(false)
              }}
              className="absolute right-0 top-0 flex h-9 w-10 items-center justify-center bg-espresso text-alabaster/60 transition hover:text-gold"
              aria-label="Dismiss announcement"
            >
              <X size={14} strokeWidth={1.25} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

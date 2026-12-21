import { AnimatePresence, motion } from 'framer-motion'
import { Check, Sparkles, X } from 'lucide-react'
import { useUIStore } from '../../store/useUIStore'

export function Toaster() {
  const { toasts, dismiss } = useUIStore()
  return (
    <div className="pointer-events-none fixed left-1/2 top-3 z-[400] flex w-[min(92vw,360px)] -translate-x-1/2 flex-col gap-2 sm:left-6 sm:top-auto sm:bottom-20 sm:translate-x-0">
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, transition: { duration: 0.25 } }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-white/10 bg-espresso/95 px-4 py-3.5 text-alabaster shadow-2xl backdrop-blur-md"
            role="status"
          >
            <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${t.tone === 'gold' ? 'bg-gold text-espresso' : 'bg-white/10 text-gold'}`}>
              {t.tone === 'gold' ? <Sparkles size={13} strokeWidth={1.5} /> : <Check size={13} strokeWidth={1.75} />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{t.title}</p>
              {t.body && <p className="mt-0.5 text-xs leading-relaxed text-alabaster/60">{t.body}</p>}
            </div>
            <button onClick={() => dismiss(t.id)} className="text-alabaster/40 transition hover:text-alabaster" aria-label="Dismiss">
              <X size={14} strokeWidth={1.25} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

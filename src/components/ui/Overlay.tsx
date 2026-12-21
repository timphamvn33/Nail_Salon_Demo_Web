import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { cn } from '../../lib/utils'

const useLockScroll = (open: boolean) => {
  useEffect(() => {
    if (!open) return
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis
    lenis?.stop()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
      lenis?.start()
    }
  }, [open])
}

const useEsc = (open: boolean, onClose?: () => void) => {
  useEffect(() => {
    if (!open || !onClose) return
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [open, onClose])
}

/** Right-side slide-over drawer. */
export function Drawer({ open, onClose, children, className, label }: { open: boolean; onClose: () => void; children: ReactNode; className?: string; label: string }) {
  useLockScroll(open)
  useEsc(open, onClose)
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[120]" role="dialog" aria-modal aria-label={label}>
          <motion.div className="absolute inset-0 bg-espresso/40 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside
            data-lenis-prevent
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className={cn('absolute right-0 top-0 flex h-full w-full flex-col bg-alabaster shadow-2xl sm:max-w-[520px]', className)}
          >
            {children}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}

/** Centered modal. */
export function Modal({ open, onClose, children, className, label, dark }: { open: boolean; onClose?: () => void; children: ReactNode; className?: string; label: string; dark?: boolean }) {
  useLockScroll(open)
  useEsc(open, onClose)
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal aria-label={label}>
          <motion.div className={cn('absolute inset-0 backdrop-blur-md', dark ? 'bg-espresso/80' : 'bg-espresso/50')} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            data-lenis-prevent
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className={cn('relative max-h-[92vh] w-full overflow-y-auto thin-scroll bg-alabaster shadow-2xl', className)}
          >
            {onClose && (
              <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-alabaster/80 backdrop-blur transition hover:rotate-90 hover:bg-espresso hover:text-alabaster">
                <X size={16} strokeWidth={1.25} />
              </button>
            )}
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

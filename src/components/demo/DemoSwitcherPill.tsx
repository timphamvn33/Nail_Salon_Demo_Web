import { motion } from 'framer-motion'
import { Settings2 } from 'lucide-react'
import { useDemoStore } from '../../store/useDemoStore'

export function DemoSwitcherPill() {
  const { salon, openModal } = useDemoStore()
  if (!salon) return null
  return (
    <motion.button
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.2, duration: 0.8 }}
      onClick={openModal}
      className="group fixed bottom-4 left-4 z-[110] flex items-center gap-2 rounded-full border border-white/10 bg-espresso/70 py-2 pl-2 pr-2 text-[11px] uppercase tracking-[0.16em] text-alabaster/80 opacity-60 shadow-lg backdrop-blur-md transition-all duration-500 hover:pr-4 hover:opacity-100 sm:bottom-6 sm:left-6"
      aria-label="Edit demo info"
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-gold transition-transform duration-700 group-hover:rotate-180">
        <Settings2 size={14} strokeWidth={1.25} />
      </span>
      <span className="max-w-0 overflow-hidden whitespace-nowrap transition-all duration-500 group-hover:max-w-[140px]">Edit Demo Info</span>
    </motion.button>
  )
}

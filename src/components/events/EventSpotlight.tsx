import { AnimatePresence, motion } from 'framer-motion'
import { CalendarClock, Check, Copy, Pencil, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { cn, copyText, daysLeft } from '../../lib/utils'
import { isEventLive, useAuthStore, useCurrentUser, type EventTheme, type SalonEvent } from '../../store/useAuthStore'
import { useBookingStore } from '../../store/useBookingStore'
import { toast } from '../../store/useUIStore'

export const EVENT_THEMES: Record<EventTheme, { label: string; bg: string; swatch: string }> = {
  festive: { label: 'Festive', bg: 'from-[#6E1220] via-[#A32035] to-[#1E4A35]', swatch: 'bg-[#A32035]' },
  gold: { label: 'Golden', bg: 'from-[#241C12] via-[#7A5C1E] to-[#C5A059]', swatch: 'bg-[#C5A059]' },
  blush: { label: 'Rosé', bg: 'from-[#6E3340] via-[#B9707C] to-[#D8B4B8]', swatch: 'bg-blush' },
  frost: { label: 'Frost', bg: 'from-[#1B262E] via-[#3E5566] to-[#9DB4C0]', swatch: 'bg-[#9DB4C0]' },
}

type Shown = Pick<SalonEvent, 'shopName' | 'title' | 'body' | 'image' | 'theme' | 'endsOn' | 'code'>

/** The full-bleed event banner. Used on the landing page and as the owner's live preview. */
export function EventBanner({ ev, preview, className, onEdit, onDelete }: { ev: Shown; preview?: boolean; className?: string; onEdit?: () => void; onDelete?: () => void }) {
  const openDrawer = useBookingStore((s) => s.openDrawer)
  const [copied, setCopied] = useState(false)
  const left = daysLeft(ev.endsOn)
  const t = EVENT_THEMES[ev.theme]

  return (
    <div className={cn('relative isolate overflow-hidden bg-gradient-to-br text-alabaster', t.bg, className)}>
      {ev.image && <motion.img key={ev.image} src={ev.image} alt={ev.title} initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 14, ease: 'easeOut' }} className="absolute inset-0 -z-10 h-full w-full object-cover" />}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/25 to-black/40" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_10%,rgba(227,207,164,.35),transparent_55%)]" />
      {Array.from({ length: 16 }).map((_, i) => (
        <motion.span
          key={i}
          className="absolute -z-10 rounded-full bg-gold-soft"
          style={{ left: `${(i * 37 + 7) % 96}%`, top: `${(i * 53 + 11) % 90}%`, width: 3 + (i % 4) * 2, height: 3 + (i % 4) * 2 }}
          animate={{ y: [0, -22, 0], opacity: [0.15, 0.9, 0.15], scale: [1, 1.5, 1] }}
          transition={{ duration: 3.5 + (i % 5), repeat: Infinity, delay: (i % 7) * 0.4, ease: 'easeInOut' }}
        />
      ))}
      <div className="mx-auto flex min-h-[66svh] max-w-[1440px] flex-col justify-end px-5 pb-14 pt-24 sm:min-h-[74svh] sm:px-8 sm:pb-20">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-gold px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.28em] text-espresso">Seasonal event</span>
          <span className="text-[11px] uppercase tracking-[0.28em] text-alabaster/80">{ev.shopName}</span>
          <span className="flex items-center gap-1.5 rounded-full border border-white/30 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] backdrop-blur">
            <CalendarClock size={13} strokeWidth={1.25} /> {left === 0 ? 'Last day' : `${left} day${left === 1 ? '' : 's'} left`}
          </span>
        </motion.div>
        <motion.h1 initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, delay: 0.1, ease: [0.22, 1, 0.36, 1] }} className="display mt-6 max-w-5xl text-[clamp(3rem,8.5vw,8rem)] leading-[0.95] drop-shadow-[0_4px_30px_rgba(0,0,0,.35)]">
          {ev.title || 'Your event title'}
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.3 }} className="mt-6 max-w-2xl text-base leading-relaxed text-alabaster/90 sm:text-lg">
          {ev.body || 'Tell clients what is happening and why they will love it.'}
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.45 }} className="mt-8 flex flex-wrap items-center gap-3">
          <button disabled={preview} onClick={() => { openDrawer({ promo: ev.code }); if (ev.code) toast({ title: 'Event offer added', body: `${ev.code} will be applied at checkout.`, tone: 'gold' }) }} className="btn-pill btn-gold">
            Book this event
          </button>
          {ev.code && (
            <button
              disabled={preview}
              onClick={async () => {
                await copyText(ev.code!)
                setCopied(true)
                setTimeout(() => setCopied(false), 1800)
                toast({ title: `Code ${ev.code} copied` })
              }}
              className="flex items-center gap-3 rounded-full border border-dashed border-gold/70 px-5 py-3 font-mono text-sm tracking-[0.22em] backdrop-blur transition hover:bg-white/10"
            >
              {ev.code} {copied ? <Check size={14} strokeWidth={1.5} /> : <Copy size={14} strokeWidth={1.25} />}
            </button>
          )}
          {onEdit && (
            <button onClick={onEdit} className="flex items-center gap-2 rounded-full border border-white/40 bg-black/25 px-5 py-3 text-[11px] uppercase tracking-[0.18em] backdrop-blur transition hover:bg-white hover:text-espresso">
              <Pencil size={13} strokeWidth={1.25} /> Edit event
            </button>
          )}
          {onDelete && (
            <button onClick={onDelete} className="flex items-center gap-2 rounded-full border border-white/40 bg-black/25 px-5 py-3 text-[11px] uppercase tracking-[0.18em] backdrop-blur transition hover:bg-white hover:text-espresso">
              <Trash2 size={13} strokeWidth={1.25} /> Delete event
            </button>
          )}
        </motion.div>
      </div>
    </div>
  )
}

/** First thing clients see: the owner's live event(s), rotating if there is more than one. */
export function EventSpotlight() {
  const events = useAuthStore((s) => s.events).filter(isEventLive)
  const [i, setI] = useState(0)
  const user = useCurrentUser()
  const setEditEventId = useAuthStore((s) => s.setEditEventId)
  const deleteEvent = useAuthStore((s) => s.deleteEvent)
  const n = events.length
  useEffect(() => {
    if (n < 2) return
    const id = setInterval(() => setI((x) => (x + 1) % n), 7000)
    return () => clearInterval(id)
  }, [n])
  if (!n) return null
  const ev = events[i % n]
  const mine = user?.role === 'owner' && ev.ownerId === user.id
  const remove = () => {
    if (!window.confirm(`Delete “${ev.title}”? It comes off the landing page and the bell.`)) return
    deleteEvent(ev.id)
    toast({ title: 'Event deleted' })
  }
  return (
    <section id="event" aria-label="Current event" className="relative">
      <AnimatePresence mode="wait">
        <motion.div key={ev.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
          <EventBanner ev={ev} onEdit={mine ? () => setEditEventId(ev.id) : undefined} onDelete={mine ? remove : undefined} />
        </motion.div>
      </AnimatePresence>
      {n > 1 && (
        <div className="absolute bottom-6 right-5 flex gap-2 sm:right-8">
          {events.map((e, k) => (
            <button key={e.id} onClick={() => setI(k)} aria-label={`Show event ${k + 1}`} className={cn('h-2 rounded-full transition-all', k === i % n ? 'w-8 bg-gold' : 'w-2 bg-white/50')} />
          ))}
        </div>
      )}
    </section>
  )
}

import { AnimatePresence, motion } from 'framer-motion'
import { Bell, CalendarDays, LogOut, PartyPopper, Percent, Sparkles, Store, Ticket, Users } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/utils'
import { useAuthStore, useCurrentUser, useMyNotifications, type NotificationKind } from '../../store/useAuthStore'
import { toast } from '../../store/useUIStore'

const KIND: Record<NotificationKind, { icon: typeof Percent; label: string }> = {
  discount: { icon: Percent, label: 'Discount' },
  event: { icon: PartyPopper, label: 'Event' },
  special: { icon: Sparkles, label: 'Special' },
}

const ago = (t: number) => {
  const m = Math.max(1, Math.round((Date.now() - t) / 60000))
  if (m < 60) return `${m}m ago`
  if (m < 1440) return `${Math.round(m / 60)}h ago`
  return `${Math.round(m / 1440)}d ago`
}

function usePopover() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const down = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', down)
    window.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('mousedown', down)
      window.removeEventListener('keydown', key)
    }
  }, [open])
  return { open, setOpen, ref }
}

export function NotificationBell() {
  const user = useCurrentUser()
  const notes = useMyNotifications()
  const { markRead, markAllRead, setWalletOpen } = useAuthStore()
  const { open, setOpen, ref } = usePopover()
  if (!user) return null
  const unread = notes.filter((n) => !n.readBy.includes(user.id)).length

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} className="relative flex h-11 w-11 items-center justify-center rounded-full border border-hairline transition hover:border-ink" aria-label={`Notifications, ${unread} unread`} aria-expanded={open}>
        <Bell size={17} strokeWidth={1.25} />
        {unread > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-espresso">{unread}</span>}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }} data-lenis-prevent className="fixed inset-x-3 top-[76px] z-[70] overflow-hidden rounded-3xl border border-hairline bg-alabaster shadow-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-[52px] sm:w-[380px]">
            <div className="flex items-center justify-between border-b border-hairline px-5 py-4">
              <p className="font-serif text-xl">Notifications</p>
              {unread > 0 && <button onClick={markAllRead} className="text-[11px] uppercase tracking-[0.14em] text-stone hover:text-ink">Mark all read</button>}
            </div>
            <ul className="max-h-[60vh] overflow-y-auto thin-scroll">
              {notes.length === 0 && <li className="p-8 text-center text-sm text-stone">{user.role === 'owner' ? 'Announcements you send will be listed here.' : 'Nothing yet.'}</li>}
              {notes.map((n) => {
                const K = KIND[n.kind]
                const isNew = !n.readBy.includes(user.id)
                return (
                  <li key={n.id}>
                    <button
                      onClick={() => {
                        markRead(n.id)
                        if (n.voucherId && user.role === 'client') {
                          setOpen(false)
                          setWalletOpen(true)
                        } else if (n.eventId) {
                          setOpen(false)
                          window.scrollTo({ top: 0, behavior: 'smooth' })
                        } else toast({ title: n.title, body: n.body })
                      }}
                      className={cn('flex w-full gap-3 border-b border-hairline px-5 py-4 text-left transition hover:bg-silk', isNew && 'bg-gold/[0.07]')}
                    >
                      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-espresso text-gold">
                        <K.icon size={15} strokeWidth={1.25} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.16em] text-stone">
                          <span>{K.label} · {n.shopName}</span>
                          <span>{ago(n.createdAt)}</span>
                        </span>
                        <span className="mt-1 block text-sm leading-snug">{n.title}</span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-stone">{n.body}</span>
                      </span>
                      {isNew && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-gold" />}
                    </button>
                  </li>
                )
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function ProfileMenu() {
  const user = useCurrentUser()
  const { logOut, setDashboardOpen, setWalletOpen, setEventStudioOpen, setClientsOpen } = useAuthStore()
  const { open, setOpen, ref } = usePopover()
  if (!user) return null
  const initials = user.name.split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase()
  const item = 'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition hover:bg-silk'

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} className="flex h-11 w-11 items-center justify-center rounded-full bg-espresso text-[12px] font-medium tracking-wider text-gold transition hover:ring-2 hover:ring-gold/50" aria-label="Profile menu" aria-expanded={open}>
        {initials}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }} className="absolute right-0 top-[52px] z-[70] w-[270px] overflow-hidden rounded-3xl border border-hairline bg-alabaster p-2 shadow-2xl">
            <div className="px-3 pb-3 pt-2">
              <p className="truncate font-serif text-xl">{user.name}</p>
              <p className="truncate text-xs text-stone">{user.email}</p>
              <span className="mt-2 inline-block rounded-full bg-gold/15 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.16em] text-[#7A5C1E]">{user.role === 'owner' ? 'Salon owner' : 'Client'}</span>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-stone">
                <CalendarDays size={12} strokeWidth={1.25} /> Birthday {new Date(user.birthday + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
              </p>
            </div>
            <div className="border-t border-hairline pt-2">
              {user.role === 'owner' ? (
                <>
                  <button className={item} onClick={() => { setOpen(false); setDashboardOpen(true) }}>
                    <Store size={16} strokeWidth={1.25} className="text-gold" /> Create discount voucher
                  </button>
                  <button className={item} onClick={() => { setOpen(false); setEventStudioOpen(true) }}>
                    <PartyPopper size={16} strokeWidth={1.25} className="text-gold" /> Create event
                  </button>
                  <button className={item} onClick={() => { setOpen(false); setClientsOpen(true) }}>
                    <Users size={16} strokeWidth={1.25} className="text-gold" /> My clients
                  </button>
                </>
              ) : (
                <button className={item} onClick={() => { setOpen(false); setWalletOpen(true) }}>
                  <Ticket size={16} strokeWidth={1.25} className="text-gold" /> My vouchers
                </button>
              )}
              <button className={item} onClick={() => { setOpen(false); logOut(); toast({ title: 'Signed out' }) }}>
                <LogOut size={16} strokeWidth={1.25} className="text-gold" /> Log out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

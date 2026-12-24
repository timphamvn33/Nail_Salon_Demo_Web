import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { PROMO_CODES } from '../data/salonData'

/**
 * Demo-grade auth + voucher + notification "backend", persisted in localStorage.
 * There is no server: accounts, vouchers and notifications live in this browser only.
 */
export type Role = 'owner' | 'client'

export type User = {
  id: string
  role: Role
  /** Owner: contact/shop name. Client: full name. */
  name: string
  email: string
  phone: string
  birthday: string // yyyy-mm-dd
  passHash: string
  createdAt?: number
  // owner only
  shopName?: string
  address?: string
}

export type VoucherTheme = 'champagne' | 'blush' | 'espresso' | 'sage'

/** Who may use a voucher. "members" and "birthday" need an account. */
export type VoucherAudience = 'everyone' | 'members' | 'birthday'

export type Voucher = {
  id: string
  ownerId: string
  shopName: string
  title: string
  code: string
  pct: number
  note: string
  expires: string // yyyy-mm-dd
  theme: VoucherTheme
  /** Missing on vouchers saved before this option existed: treated as "everyone". */
  audience?: VoucherAudience
  createdAt: number
}

export type NotificationKind = 'discount' | 'event' | 'special'

export type AppNotification = {
  id: string
  ownerId: string
  shopName: string
  kind: NotificationKind
  title: string
  body: string
  voucherId?: string
  eventId?: string
  createdAt: number
  readBy: string[]
}

export type EventTheme = 'festive' | 'gold' | 'blush' | 'frost'

/** A seasonal event / holiday promotion shown as the hero banner on the landing page. */
export type SalonEvent = {
  id: string
  ownerId: string
  shopName: string
  title: string
  body: string
  /** Compressed data-URL of the owner's uploaded photo (optional). */
  image?: string
  theme: EventTheme
  endsOn: string // yyyy-mm-dd
  code?: string
  /** Discount the code gives at booking. */
  pct?: number
  createdAt: number
}

/** Simulated outbound email (no mail server in this demo; see the owner's "Sent emails" tab). */
export type SentEmail = {
  id: string
  ownerId: string
  to: string[]
  subject: string
  body: string
  sentAt: number
}

export type OwnerSignUp = { role: 'owner'; shopName: string; address: string; phone: string; email: string; birthday: string; password: string }
export type ClientSignUp = { role: 'client'; name: string; email: string; birthday: string; phone: string; password: string }
export type SignUpData = OwnerSignUp | ClientSignUp

type Result = { ok: true; user: User } | { ok: false; error: string }

const sha256 = async (s: string) => {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`nail-demo:${s}`))
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('')
}

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)

const SEED: AppNotification = {
  id: 'seed-welcome',
  ownerId: 'system',
  shopName: 'Atelier',
  kind: 'special',
  title: 'Welcome — your first visit is on us',
  body: 'New guests enjoy 15% off a first bespoke manicure with code VELVET15.',
  createdAt: Date.now() - 1000 * 60 * 60 * 3,
  readBy: [],
}

/** Sample clients for the owner's "My clients" list. Made-up details; with no password hash they cannot sign in. */
const SAMPLE_CLIENTS: User[] = (
  [
    ['Olivia Bennett', 'olivia.bennett', '(478) 555-0112', '1992-03-14', 96],
    ['Maya Thompson', 'maya.thompson', '(478) 555-0127', '1988-07-02', 71],
    ['Sophia Nguyen', 'sophia.nguyen', '(478) 555-0134', '1996-11-23', 52],
    ['Isabella Carter', 'isabella.carter', '(478) 555-0148', '1985-01-09', 33],
    ['Ava Rodriguez', 'ava.rodriguez', '(478) 555-0163', '1999-12-30', 18],
    ['Chloe Williams', 'chloe.williams', '(478) 555-0179', '1993-05-18', 4],
  ] as const
).map(([name, handle, phone, birthday, daysAgo]) => ({ id: `sample-${handle}`, role: 'client', name, email: `${handle}@example.com`, phone, birthday, passHash: '', createdAt: Date.now() - daysAgo * 864e5 }))

type AuthState = {
  users: User[]
  currentId: string | null
  vouchers: Voucher[]
  notifications: AppNotification[]
  events: SalonEvent[]
  emails: SentEmail[]
  // ui
  authOpen: boolean
  dashboardOpen: boolean
  walletOpen: boolean
  eventStudioOpen: boolean
  clientsOpen: boolean
  editEventId: string | null
  editVoucherId: string | null
  setEditEventId: (id: string | null) => void
  setEditVoucherId: (id: string | null) => void
  setEventStudioOpen: (o: boolean) => void
  setClientsOpen: (o: boolean) => void
  setAuthOpen: (o: boolean) => void
  setDashboardOpen: (o: boolean) => void
  setWalletOpen: (o: boolean) => void

  signUp: (d: SignUpData) => Promise<Result>
  logIn: (email: string, password: string) => Promise<Result>
  logOut: () => void
  createVoucher: (v: Omit<Voucher, 'id' | 'ownerId' | 'shopName' | 'createdAt'>) => Voucher | null
  postAnnouncement: (a: { kind: Exclude<NotificationKind, 'discount'>; title: string; body: string }) => void
  createEvent: (e: Omit<SalonEvent, 'id' | 'ownerId' | 'shopName' | 'createdAt'>) => SalonEvent | null
  deleteEvent: (id: string) => void
  updateEvent: (id: string, e: Omit<SalonEvent, 'id' | 'ownerId' | 'shopName' | 'createdAt'>) => boolean
  updateVoucher: (id: string, v: Omit<Voucher, 'id' | 'ownerId' | 'shopName' | 'createdAt'>) => boolean
  markRead: (id: string) => void
  markAllRead: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      users: SAMPLE_CLIENTS,
      currentId: null,
      vouchers: [],
      notifications: [SEED],
      events: [],
      emails: [],
      eventStudioOpen: false,
      clientsOpen: false,
      // closing the studio also leaves edit mode
      setEventStudioOpen: (eventStudioOpen) => set({ eventStudioOpen, editEventId: null }),
      editEventId: null,
      editVoucherId: null,
      setEditEventId: (editEventId) => set({ editEventId, eventStudioOpen: editEventId !== null }),
      setEditVoucherId: (editVoucherId) => set({ editVoucherId }),
      setClientsOpen: (clientsOpen) => set({ clientsOpen }),
      authOpen: false,
      dashboardOpen: false,
      walletOpen: false,
      setAuthOpen: (authOpen) => set({ authOpen }),
      setDashboardOpen: (dashboardOpen) => set({ dashboardOpen }),
      setWalletOpen: (walletOpen) => set({ walletOpen }),

      signUp: async (d) => {
        const email = d.email.trim().toLowerCase()
        if (get().users.some((u) => u.email === email)) return { ok: false, error: 'An account with this email already exists. Try logging in.' }
        const passHash = await sha256(d.password)
        const createdAt = Date.now()
        const user: User =
          d.role === 'owner'
            ? { id: uid(), role: 'owner', name: d.shopName.trim(), shopName: d.shopName.trim(), address: d.address.trim(), email, phone: d.phone, birthday: d.birthday, passHash, createdAt }
            : { id: uid(), role: 'client', name: d.name.trim(), email, phone: d.phone, birthday: d.birthday, passHash, createdAt }
        set({ users: [...get().users, user], currentId: user.id, authOpen: false })
        return { ok: true, user }
      },

      logIn: async (emailRaw, password) => {
        const email = emailRaw.trim().toLowerCase()
        const user = get().users.find((u) => u.email === email)
        const passHash = await sha256(password)
        if (!user || user.passHash !== passHash) return { ok: false, error: 'Email or password is incorrect.' }
        set({ currentId: user.id, authOpen: false })
        return { ok: true, user }
      },

      logOut: () => set({ currentId: null, dashboardOpen: false, walletOpen: false }),

      createVoucher: (v) => {
        const me = selectUser(get())
        if (!me || me.role !== 'owner') return null
        const voucher: Voucher = { ...v, code: v.code.trim().toUpperCase(), id: uid(), ownerId: me.id, shopName: me.shopName ?? me.name, createdAt: Date.now() }
        const note: AppNotification = {
          id: uid(),
          ownerId: me.id,
          shopName: voucher.shopName,
          kind: 'discount',
          ...voucherNotice(voucher),
          voucherId: voucher.id,
          createdAt: Date.now(),
          readBy: [me.id],
        }
        const to = voucher.audience === 'birthday' ? { users: get().users.filter((u) => inBirthdayMonth(u)) } : get()
        const email = mailAll(to, me.id, `${voucher.shopName}: ${voucher.pct}% off — ${voucher.title}`, `${voucher.note ? voucher.note + '\n\n' : ''}Your voucher code: ${voucher.code}\nValid until ${voucher.expires}.\n\nBook online and enter the code at checkout.`)
        set({ vouchers: [voucher, ...get().vouchers], notifications: [note, ...get().notifications], emails: [email, ...get().emails] })
        return voucher
      },

      postAnnouncement: (a) => {
        const me = selectUser(get())
        if (!me || me.role !== 'owner') return
        const note: AppNotification = { id: uid(), ownerId: me.id, shopName: me.shopName ?? me.name, kind: a.kind, title: a.title.trim(), body: a.body.trim(), createdAt: Date.now(), readBy: [me.id] }
        const email = mailAll(get(), me.id, `${note.shopName}: ${note.title}`, note.body)
        set({ notifications: [note, ...get().notifications], emails: [email, ...get().emails] })
      },

      createEvent: (e) => {
        const me = selectUser(get())
        if (!me || me.role !== 'owner') return null
        const shopName = me.shopName ?? me.name
        const ev: SalonEvent = { ...e, code: e.code?.trim().toUpperCase() || undefined, id: uid(), ownerId: me.id, shopName, createdAt: Date.now() }
        const note: AppNotification = { id: uid(), ownerId: me.id, shopName, kind: 'event', title: ev.title, body: ev.body.slice(0, 140), eventId: ev.id, createdAt: Date.now(), readBy: [me.id] }
        const email = mailAll(get(), me.id, `${shopName}: ${ev.title}`, `${ev.body}\n\nOn through ${ev.endsOn}.${ev.code ? `\nUse code ${ev.code} when you book.` : ''}`)
        set({ events: [ev, ...get().events], notifications: [note, ...get().notifications], emails: [email, ...get().emails] })
        return ev
      },

      deleteEvent: (id) => {
        const me = selectUser(get())
        if (me?.role !== 'owner' || get().events.find((e) => e.id === id)?.ownerId !== me.id) return
        // the bell notice goes with it, so clients are not pointed at an event that is gone
        set({ events: get().events.filter((e) => e.id !== id), notifications: get().notifications.filter((n) => n.eventId !== id) })
      },

      // Edits change what is on the page and on the bell; they do not email clients again.
      updateEvent: (id, patch) => {
        const me = selectUser(get())
        const old = get().events.find((e) => e.id === id)
        if (!me || me.role !== 'owner' || old?.ownerId !== me.id) return false
        const ev: SalonEvent = { ...old, ...patch, code: patch.code?.trim().toUpperCase() || undefined }
        set({
          events: get().events.map((e) => (e.id === id ? ev : e)),
          notifications: get().notifications.map((n) => (n.eventId === id ? { ...n, title: ev.title, body: ev.body.slice(0, 140) } : n)),
        })
        return true
      },

      updateVoucher: (id, patch) => {
        const me = selectUser(get())
        const old = get().vouchers.find((v) => v.id === id)
        if (!me || me.role !== 'owner' || old?.ownerId !== me.id) return false
        const voucher: Voucher = { ...old, ...patch, code: patch.code.trim().toUpperCase() }
        set({
          vouchers: get().vouchers.map((v) => (v.id === id ? voucher : v)),
          notifications: get().notifications.map((n) => (n.voucherId === id ? { ...n, ...voucherNotice(voucher) } : n)),
        })
        return true
      },

      markRead: (id) => {
        const me = get().currentId
        if (!me) return
        set({ notifications: get().notifications.map((n) => (n.id === id && !n.readBy.includes(me) ? { ...n, readBy: [...n.readBy, me] } : n)) })
      },
      markAllRead: () => {
        const me = get().currentId
        if (!me) return
        set({ notifications: get().notifications.map((n) => (n.readBy.includes(me) ? n : { ...n, readBy: [...n.readBy, me] })) })
      },
    }),
    {
      name: 'salon-demo-auth',
      version: 3,
      // browsers with data saved before the sample clients existed get them added once
      migrate: (saved, version) => {
        const s = saved as AuthState
        const users = version < 1 ? [...(s.users ?? []), ...SAMPLE_CLIENTS.filter((c) => !s.users?.some((u) => u.email === c.email))] : (s.users ?? [])
        // the demo salon was renamed; carry saved accounts, vouchers, events and notices over
        const rename = <T extends { shopName?: string; name?: string; address?: string; phone?: string }>(x: T): T => ({
          ...x,
          ...(x.shopName === 'Atelier Vernis' && { shopName: 'Nail Expression & Spa' }),
          ...(x.name === 'Atelier Vernis' && { name: 'Nail Expression & Spa' }),
          ...(x.address === '123 Luxury Ave, Suite 200, Warner Robins, GA 31088' && { address: '3259 Inner Perimeter Rd, Valdosta, GA 31602', ...(x.phone === '(478) 555-0199' && { phone: '(229) 244-1008' }) }),
        })
        return { ...s, users: users.map(rename), vouchers: (s.vouchers ?? []).map(rename), events: (s.events ?? []).map(rename), notifications: (s.notifications ?? []).map(rename) }
      },
      partialize: (s) => ({ users: s.users, currentId: s.currentId, vouchers: s.vouchers, notifications: s.notifications, events: s.events, emails: s.emails }),
    },
  ),
)

const voucherNotice = (v: Voucher) => ({
  title: `${v.pct}% off — ${v.title}`,
  body: `Use code ${v.code} at booking. Valid until ${new Date(v.expires + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}.`,
})

/** Builds the (simulated) email to every registered client. */
const mailAll = (s: Pick<AuthState, 'users'>, ownerId: string, subject: string, body: string): SentEmail => ({
  id: uid(),
  ownerId,
  to: s.users.filter((u) => u.role === 'client').map((u) => u.email),
  subject,
  body,
  sentAt: Date.now(),
})

const selectUser = (s: Pick<AuthState, 'users' | 'currentId'>) => s.users.find((u) => u.id === s.currentId) ?? null

export const useCurrentUser = () => useAuthStore(selectUser)

/** Notifications the signed-in user can see: clients get every broadcast; owners see what they sent. */
export const useMyNotifications = () => {
  const user = useCurrentUser()
  const all = useAuthStore((s) => s.notifications)
  const vouchers = useAuthStore((s) => s.vouchers)
  if (!user) return []
  // a birthday voucher is only announced to a member during their birthday month
  const notYet = (n: AppNotification) => vouchers.some((v) => v.id === n.voucherId && v.audience === 'birthday') && !inBirthdayMonth(user)
  return all.filter((n) => (user.role === 'client' ? !notYet(n) : n.ownerId === user.id)).sort((a, b) => b.createdAt - a.createdAt)
}

export const isExpired = (v: { expires: string }) => new Date(v.expires + 'T23:59:59') < new Date()

export const inBirthdayMonth = (u: { birthday: string }, now = new Date()) => !!u.birthday && new Date(u.birthday + 'T12:00:00').getMonth() === now.getMonth()

/** Why this person can't use the voucher right now, or null if they can. Owners are never locked out. */
export function voucherLock(v: { audience?: VoucherAudience }, user: User | null): string | null {
  if (!v.audience || v.audience === 'everyone' || user?.role === 'owner') return null
  if (!user) return v.audience === 'birthday' ? 'Birthday treat for members' : 'Members only'
  if (v.audience === 'birthday' && !inBirthdayMonth(user)) {
    return `Unlocks in your birthday month (${new Date(user.birthday + 'T12:00:00').toLocaleDateString('en-US', { month: 'long' })})`
  }
  return null
}

/** Resolves static promo codes plus owner-created vouchers (used by the booking drawer). */
export function lookupPromo(code: string | null | undefined): { pct: number; label: string } | null {
  if (!code) return null
  const c = code.trim().toUpperCase()
  if (PROMO_CODES[c]) return PROMO_CODES[c]
  const state = useAuthStore.getState()
  const v = state.vouchers.find((x) => x.code === c && !isExpired(x) && !voucherLock(x, selectUser(state)))
  if (v) return { pct: v.pct, label: `${v.shopName} · ${v.title} · ${v.pct}% off` }
  const e = useAuthStore.getState().events.find((x) => x.code === c && x.pct && isEventLive(x))
  return e ? { pct: e.pct!, label: `${e.shopName} · ${e.title} · ${e.pct}% off` } : null
}

/** True when a new code would collide with a built-in offer, a voucher or an event. */
export function isCodeTaken(code: string, ownId?: string) {
  const { vouchers, events } = useAuthStore.getState()
  return !!PROMO_CODES[code] || vouchers.some((v) => v.code === code && v.id !== ownId) || events.some((e) => e.code === code && e.id !== ownId)
}

/** Latest events that haven't ended yet. */
export const isEventLive = (e: { endsOn: string }) => new Date(e.endsOn + 'T23:59:59') >= new Date()

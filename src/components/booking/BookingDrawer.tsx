import { zodResolver } from '@hookform/resolvers/zod'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, CalendarPlus, Check, ChevronLeft, ChevronRight, Clock, ImagePlus, MapPin, Phone, Sparkles, Tag, Users, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { lookupPromo, useAuthStore, useCurrentUser, voucherLock } from '../../store/useAuthStore'
import { serviceById, useCatalogStore } from '../../store/useCatalogStore'
import { cn, downloadIcs, formatPhone, hash, HOURS, hourLabel, img, minutesLabel, money, telHref } from '../../lib/utils'
import { useBookingStore, type Guest } from '../../store/useBookingStore'
import { useSalon } from '../../store/useDemoStore'
import { toast } from '../../store/useUIStore'
import { Drawer } from '../ui/Overlay'
import { SafeImage } from '../ui/SafeImage'

const STEPS = ['Services', 'Artist', 'Date & Time', 'Details']

/* ---------------- helpers ---------------- */
const toKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const fromKey = (k: string) => {
  const [y, m, d] = k.split('-').map(Number)
  return new Date(y, m - 1, d)
}
const timeToHours = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  return h + m / 60
}
const fmtTime = (t: string) => hourLabel(timeToHours(t))
const fmtDate = (k: string) => fromKey(k).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

function useTotals() {
  const { serviceIds, promo } = useBookingStore()
  const menu = useCatalogStore((s) => s.services)
  const user = useCurrentUser() // member-only codes stop counting on sign-out
  return useMemo(() => {
    const services = serviceIds.map(serviceById).filter(Boolean) as NonNullable<ReturnType<typeof serviceById>>[]
    const subtotal = services.reduce((n, s) => n + s.price, 0)
    const minutes = services.reduce((n, s) => n + s.minutes, 0)
    const pct = lookupPromo(promo)?.pct ?? 0
    const discount = Math.round(subtotal * pct) / 100
    return { services, subtotal, minutes, discount, total: subtotal - discount, pct }
  }, [serviceIds, promo, menu, user])
}

function slotsFor(dateKey: string, artistId: string | null, minutes: number) {
  const d = fromKey(dateKey)
  const h = HOURS[d.getDay()]
  const now = new Date()
  const isToday = toKey(now) === dateKey
  const out: { t: string; available: boolean }[] = []
  for (let x = h.open; x + Math.max(minutes, 30) / 60 <= h.close; x += 0.5) {
    const t = `${String(Math.floor(x)).padStart(2, '0')}:${x % 1 ? '30' : '00'}`
    const past = isToday && x <= now.getHours() + now.getMinutes() / 60 + 1
    const r = hash(`${dateKey}|${artistId ?? 'any'}|${t}`)
    out.push({ t, available: !past && r > (artistId ? 0.42 : 0.22) })
  }
  return out
}

/* ---------------- Step 1 ---------------- */
function StepServices() {
  const { serviceIds, toggleService, lookNote } = useBookingStore()
  const { categories, services } = useCatalogStore()
  return (
    <div className="space-y-8">
      {lookNote && (
        <div className="flex items-start gap-3 rounded-2xl border border-gold/40 bg-gold/10 p-4">
          <Sparkles size={16} strokeWidth={1.25} className="mt-0.5 text-gold" />
          <div className="flex-1 text-sm">
            <p className="font-medium">Your saved look</p>
            <p className="text-stone">{lookNote}</p>
          </div>
          <button onClick={() => useBookingStore.setState({ lookNote: null })} aria-label="Remove saved look" className="text-stone hover:text-ink">
            <X size={14} strokeWidth={1.25} />
          </button>
        </div>
      )}
      {categories.map((c) => (
        <div key={c.id}>
          <p className="eyebrow text-stone">{c.label}</p>
          <div className="mt-3 divide-y divide-hairline overflow-hidden rounded-2xl border border-hairline bg-white/40">
            {services.filter((s) => s.category === c.id).map((s) => {
              const on = serviceIds.includes(s.id)
              return (
                <button key={s.id} onClick={() => toggleService(s.id)} className={cn('flex w-full items-center gap-4 px-4 py-3.5 text-left transition', on ? 'bg-gold/10' : 'hover:bg-silk/70')} aria-pressed={on}>
                  <span className={cn('flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition', on ? 'border-gold bg-gold text-espresso' : 'border-ink/25')}>{on && <Check size={11} strokeWidth={2} />}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm">{s.name}</span>
                    <span className="text-xs text-stone">{minutesLabel(s.minutes)}</span>
                  </span>
                  <span className="font-serif text-lg">{s.addOn ? '+' : ''}{money(s.price)}</span>
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

/* ---------------- Step 2 ---------------- */
function StepArtist() {
  const { artistId, setArtist } = useBookingStore()
  const ARTISTS = useCatalogStore((s) => s.artists)
  return (
    <div className="grid gap-3">
      <button onClick={() => setArtist(null)} className={cn('flex items-center gap-4 rounded-2xl border p-4 text-left transition', artistId === null ? 'border-gold bg-gold/10' : 'border-hairline hover:border-ink/30')}>
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-espresso text-gold">
          <Users size={20} strokeWidth={1.25} />
        </span>
        <span className="flex-1">
          <span className="block font-serif text-xl">No Preference</span>
          <span className="text-xs text-stone">First available master artist · most availability</span>
        </span>
        {artistId === null && <Check size={16} strokeWidth={1.5} className="text-gold" />}
      </button>
      {ARTISTS.map((a) => {
        const on = artistId === a.id
        return (
          <button key={a.id} onClick={() => setArtist(a.id)} className={cn('rounded-2xl border p-4 text-left transition', on ? 'border-gold bg-gold/10' : 'border-hairline hover:border-ink/30')}>
            <div className="flex items-center gap-4">
              <SafeImage key={a.photo.slice(-32)} src={img(a.photo, 200, '&crop=faces')} alt={a.name} className="h-14 w-14 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1">
                <p className="font-serif text-xl leading-tight">{a.name}</p>
                <p className="text-xs text-stone">{a.title}</p>
              </div>
              {on && <Check size={16} strokeWidth={1.5} className="text-gold" />}
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {a.specialties.map((s) => (
                <span key={s} className="rounded-full bg-silk px-2.5 py-0.5 text-[10.5px] text-stone">{s}</span>
              ))}
            </div>
            <AnimatePresence initial={false}>
              {on && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <p className="mt-3 text-xs text-stone">{a.bio}</p>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {a.portfolio.map((p, i) => (
                      <SafeImage key={i} src={img(p, 300)} alt="" className="aspect-square rounded-xl" />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </button>
        )
      })}
    </div>
  )
}

/* ---------------- Step 3 ---------------- */
function StepDateTime({ minutes }: { minutes: number }) {
  const { date, time, setDate, setTime, artistId } = useBookingStore()
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const [month, setMonth] = useState(() => {
    const d = date ? fromKey(date) : today
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })
  const first = new Date(month.getFullYear(), month.getMonth(), 1)
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const lead = first.getDay()
  const maxMonth = new Date(today.getFullYear(), today.getMonth() + 2, 1)
  const canPrev = month > new Date(today.getFullYear(), today.getMonth(), 1)
  const canNext = month < maxMonth

  const slots = date ? slotsFor(date, artistId, minutes) : []
  const groups = [
    { label: 'Morning', f: (h: number) => h < 12 },
    { label: 'Afternoon', f: (h: number) => h >= 12 && h < 17 },
    { label: 'Evening', f: (h: number) => h >= 17 },
  ]

  return (
    <div>
      <div className="rounded-2xl border border-hairline bg-white/40 p-4">
        <div className="flex items-center justify-between">
          <button disabled={!canPrev} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline disabled:opacity-30" aria-label="Previous month">
            <ChevronLeft size={15} strokeWidth={1.25} />
          </button>
          <p className="font-serif text-xl">{month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
          <button disabled={!canNext} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline disabled:opacity-30" aria-label="Next month">
            <ChevronRight size={15} strokeWidth={1.25} />
          </button>
        </div>
        <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[10.5px] uppercase tracking-[0.1em] text-stone">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
            <span key={i} className="py-1">{d}</span>
          ))}
          {Array.from({ length: lead }).map((_, i) => (
            <span key={'l' + i} />
          ))}
          {Array.from({ length: days }).map((_, i) => {
            const d = new Date(month.getFullYear(), month.getMonth(), i + 1)
            const k = toKey(d)
            const past = d < today
            const on = date === k
            const isToday = d.getTime() === today.getTime()
            return (
              <button key={k} disabled={past} onClick={() => setDate(k)} className={cn('relative mx-auto flex aspect-square w-full max-w-[42px] items-center justify-center rounded-full text-sm normal-case tracking-normal transition', on ? 'bg-espresso text-alabaster' : past ? 'text-ink/20' : 'text-ink hover:bg-silk')}>
                {i + 1}
                {isToday && !on && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-gold" />}
              </button>
            )
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {date ? (
          <motion.div key={date + artistId} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-6 space-y-5">
            <p className="font-serif text-xl">{fmtDate(date)}</p>
            {groups.map((g) => {
              const list = slots.filter((s) => g.f(timeToHours(s.t)))
              if (!list.length) return null
              return (
                <div key={g.label}>
                  <p className="eyebrow text-stone">{g.label}</p>
                  <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {list.map((s) => (
                      <button key={s.t} disabled={!s.available} onClick={() => setTime(s.t)} className={cn('rounded-full border py-2 text-xs transition', time === s.t ? 'border-espresso bg-espresso text-alabaster' : s.available ? 'border-hairline hover:border-ink/40' : 'border-transparent text-ink/25 line-through')}>
                        {fmtTime(s.t)}
                      </button>
                    ))}
                  </div>
                </div>
              )
            })}
            {slots.every((s) => !s.available) && <p className="text-sm text-stone">Fully booked — please choose another day or “No Preference”.</p>}
          </motion.div>
        ) : (
          <p className="mt-6 text-center text-sm text-stone">Select a date to see available times.</p>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ---------------- Step 4 ---------------- */
const guestSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name'),
  phone: z.string().regex(/^\(\d{3}\) \d{3}-\d{4}$/, 'Enter a 10-digit phone number'),
  email: z.string().trim().email('Enter a valid email'),
  notes: z.string().max(400),
})

function StepDetails({ onValid, formId }: { onValid: (g: Guest) => void; formId: string }) {
  const { guest, promo, setPromo, lookNote } = useBookingStore()
  const totals = useTotals()
  const [code, setCode] = useState(promo ?? '')
  const [codeErr, setCodeErr] = useState('')
  const [files, setFiles] = useState<string[]>([])
  const { register, handleSubmit, formState: { errors } } = useForm<Guest>({ resolver: zodResolver(guestSchema), defaultValues: { ...guest, notes: guest.notes || (lookNote ? `Inspiration: ${lookNote}` : '') } })
  const phoneReg = register('phone')

  const filesRef = useRef<string[]>([])
  filesRef.current = files
  useEffect(() => () => filesRef.current.forEach((f) => URL.revokeObjectURL(f)), [])

  const apply = () => {
    const c = code.trim().toUpperCase()
    if (!c) return
    const found = lookupPromo(c)
    if (found) {
      setPromo(c)
      setCode(c)
      setCodeErr('')
      toast({ title: `${c} applied`, body: found.label, tone: 'gold' })
    } else {
      const { vouchers, users, currentId } = useAuthStore.getState()
      const v = vouchers.find((x) => x.code === c.trim().toUpperCase())
      const lock = v && voucherLock(v, users.find((u) => u.id === currentId) ?? null)
      setCodeErr(lock ? `${lock}. ${currentId ? '' : 'Sign in or create an account to use it.'}` : 'That code isn’t recognised or has expired.')
    }
  }

  return (
    <form id={formId} onSubmit={handleSubmit(onValid)} className="space-y-5" noValidate>
      <div>
        <label className="eyebrow text-stone">Full name</label>
        <input className="lux-input" placeholder="Jane Doe" autoComplete="name" {...register('name')} />
        {errors.name && <p className="mt-1 text-xs text-[#A2484F]">{errors.name.message}</p>}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="eyebrow text-stone">Mobile</label>
          <input
            className="lux-input"
            placeholder="(555) 123-4567"
            inputMode="tel"
            autoComplete="tel"
            {...phoneReg}
            onChange={(e) => {
              e.target.value = formatPhone(e.target.value)
              phoneReg.onChange(e)
            }}
          />
          {errors.phone && <p className="mt-1 text-xs text-[#A2484F]">{errors.phone.message}</p>}
        </div>
        <div>
          <label className="eyebrow text-stone">Email</label>
          <input className="lux-input" placeholder="jane@email.com" type="email" autoComplete="email" {...register('email')} />
          {errors.email && <p className="mt-1 text-xs text-[#A2484F]">{errors.email.message}</p>}
        </div>
      </div>
      <div>
        <label className="eyebrow text-stone">Notes for your artist (optional)</label>
        <textarea rows={2} className="lux-input resize-none" placeholder="Allergies, length preferences, occasion…" {...register('notes')} />
      </div>

      <div>
        <p className="eyebrow text-stone">Inspiration (optional)</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {files.map((f) => (
            <img key={f} src={f} alt="Inspiration upload" className="h-16 w-16 rounded-xl object-cover" />
          ))}
          <label className="flex h-16 w-16 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-ink/25 text-stone transition hover:border-gold hover:text-gold">
            <ImagePlus size={16} strokeWidth={1.25} />
            <span className="text-[9px] uppercase tracking-[0.1em]">Upload</span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                const list = Array.from(e.target.files ?? []).slice(0, 4 - files.length)
                if (list.length) {
                  setFiles((prev) => [...prev, ...list.map((f) => URL.createObjectURL(f))])
                  toast({ title: `${list.length} inspiration photo${list.length > 1 ? 's' : ''} attached` })
                }
              }}
            />
          </label>
        </div>
      </div>

      <div className="rounded-2xl border border-hairline bg-white/40 p-4">
        <p className="eyebrow flex items-center gap-2 text-stone">
          <Tag size={12} strokeWidth={1.25} className="text-gold" /> Promo code
        </p>
        <div className="mt-2 flex items-center gap-2">
          <input
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase())
              setCodeErr('')
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                apply()
              }
            }}
            className="lux-input font-mono tracking-[0.18em]"
            placeholder="VELVET15"
          />
          {promo ? (
            <button
              type="button"
              onClick={() => {
                setPromo(null)
                setCode('')
              }}
              className="btn-pill btn-outline !px-4 !py-2"
            >
              Remove
            </button>
          ) : (
            <button type="button" onClick={apply} className="btn-pill btn-dark !px-4 !py-2">
              Apply
            </button>
          )}
        </div>
        {codeErr && <p className="mt-1.5 text-xs text-[#A2484F]">{codeErr}</p>}
        {promo && <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#4E6B3D]"><Check size={12} strokeWidth={1.75} /> {lookupPromo(promo)?.label} — saving {money(totals.discount)}</p>}
      </div>

      <div className="space-y-1.5 border-t border-hairline pt-4 text-sm">
        {totals.services.map((s) => (
          <div key={s.id} className="flex justify-between text-stone">
            <span>{s.name}</span>
            <span>{money(s.price)}</span>
          </div>
        ))}
        {totals.discount > 0 && (
          <div className="flex justify-between text-[#4E6B3D]">
            <span>Discount ({totals.pct}%)</span>
            <span>−{money(totals.discount)}</span>
          </div>
        )}
        <div className="flex justify-between pt-2 font-serif text-2xl">
          <span>Total</span>
          <span>{money(totals.total)}</span>
        </div>
        <p className="text-[11px] text-stone">No payment is taken now. Pay in studio after your ritual.</p>
      </div>
    </form>
  )
}

/* ---------------- Confirmation ---------------- */
function Confirmation() {
  const { confirmation, closeDrawer, reset } = useBookingStore()
  const salon = useSalon()
  if (!confirmation) return null
  const artist = useCatalogStore((s) => s.artists).find((a) => a.id === confirmation.artistId)
  const services = confirmation.serviceIds.map(serviceById).filter(Boolean)
  const start = fromKey(confirmation.date)
  const [h, m] = confirmation.time.split(':').map(Number)
  start.setHours(h, m, 0, 0)

  const ics = () => {
    downloadIcs({
      title: `${services.map((s) => s!.name).join(' + ')} at ${salon.name}`,
      start,
      minutes: confirmation.minutes,
      location: salon.address,
      description: `Confirmation ${confirmation.ref}\nArtist: ${artist?.name ?? 'First available'}\nTotal: ${money(confirmation.total)}\n${salon.name} · ${salon.phone}`,
      uid: `${confirmation.ref}@${salon.email.split('@')[1]}`,
    })
    toast({ title: 'Calendar invite downloaded', body: 'Open appointment.ics to add it to your calendar.' })
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
      <div className="flex flex-col items-center text-center">
        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 14, delay: 0.2 }} className="flex h-16 w-16 items-center justify-center rounded-full bg-gold text-espresso">
          <Check size={26} strokeWidth={1.5} />
        </motion.span>
        <h3 className="display mt-6 text-5xl">
          You’re <span className="italic text-gold">booked</span>
        </h3>
        <p className="mt-2 text-sm text-stone">A confirmation has been sent to {confirmation.guest.email}</p>
      </div>

      <div className="relative mt-8 overflow-hidden rounded-[24px] bg-espresso p-6 text-alabaster">
        <div className="grain absolute inset-0" />
        <div className="relative">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-serif text-3xl">{salon.name}</p>
              <p className="text-[10px] uppercase tracking-[0.3em] text-gold">Nail Atelier</p>
            </div>
            <p className="text-right text-[10px] uppercase tracking-[0.18em] text-alabaster/50">
              Ref
              <br />
              <span className="font-mono text-sm text-alabaster">{confirmation.ref}</span>
            </p>
          </div>
          <div className="my-5 border-t border-dashed border-white/20" />
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-alabaster/50">When</p>
              <p className="mt-1">{fmtDate(confirmation.date)}</p>
              <p className="text-gold">{fmtTime(confirmation.time)} · {minutesLabel(confirmation.minutes)}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-alabaster/50">Artist</p>
              <p className="mt-1">{artist?.name ?? 'First available'}</p>
            </div>
          </div>
          <div className="mt-4">
            <p className="text-[10px] uppercase tracking-[0.18em] text-alabaster/50">Services</p>
            <ul className="mt-1 space-y-0.5 text-sm">
              {services.map((s) => (
                <li key={s!.id} className="flex justify-between">
                  <span>{s!.name}</span>
                  <span className="text-alabaster/60">{money(s!.price)}</span>
                </li>
              ))}
            </ul>
            {confirmation.look && <p className="mt-2 text-xs text-gold">✦ {confirmation.look}</p>}
          </div>
          <div className="my-5 border-t border-dashed border-white/20" />
          <div className="flex items-end justify-between">
            <div className="space-y-1 text-xs text-alabaster/70">
              <p className="flex items-center gap-2"><MapPin size={12} strokeWidth={1.25} className="text-gold" /> {salon.address}</p>
              <a href={telHref(salon.phone)} className="flex items-center gap-2 hover:text-gold"><Phone size={12} strokeWidth={1.25} className="text-gold" /> {salon.phone}</a>
            </div>
            <div className="text-right">
              {confirmation.discount > 0 && <p className="text-[11px] text-[#B9D3A6]">Saved {money(confirmation.discount)}</p>}
              <p className="font-serif text-3xl">{money(confirmation.total)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-2">
        <button onClick={ics} className="btn-pill btn-dark w-full">
          <CalendarPlus size={15} strokeWidth={1.25} /> Add to Calendar (.ics)
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => reset()} className="btn-pill btn-outline">Book Another</button>
          <button
            onClick={() => {
              closeDrawer()
              setTimeout(reset, 600)
            }}
            className="btn-pill btn-outline"
          >
            Done
          </button>
        </div>
      </div>
    </motion.div>
  )
}

/* ---------------- Drawer ---------------- */
export function BookingDrawer() {
  const store = useBookingStore()
  const { open, step, setStep, closeDrawer, serviceIds, artistId, date, time, confirm, lookNote, setGuest, promo } = store
  const salon = useSalon()
  const totals = useTotals()
  const artist = useCatalogStore((s) => s.artists).find((a) => a.id === artistId)

  const canNext = step === 1 ? serviceIds.length > 0 : step === 2 ? true : step === 3 ? !!(date && time) : true

  const submit = (g: Guest) => {
    setGuest(g)
    const ref = `${salon.name.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase() || 'AT'}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`
    confirm({ ref, serviceIds, artistId, date: date!, time: time!, total: totals.total, discount: totals.discount, minutes: totals.minutes, guest: g, look: lookNote })
    toast({ title: 'Appointment confirmed', body: `${fmtDate(date!)} at ${fmtTime(time!)} · ${salon.name}`, tone: 'gold' })
  }

  return (
    <Drawer open={open} onClose={closeDrawer} label="Book an appointment">
      {/* Header */}
      <div className="border-b border-hairline px-6 pb-5 pt-6 sm:px-8">
        <div className="flex items-start justify-between">
          <div>
            <p className="eyebrow text-gold">{salon.name}</p>
            <h2 className="display mt-2 text-4xl">{step === 5 ? 'Confirmed' : 'Reserve a Ritual'}</h2>
          </div>
          <button onClick={closeDrawer} aria-label="Close booking" className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline transition hover:rotate-90 hover:bg-espresso hover:text-alabaster">
            <X size={16} strokeWidth={1.25} />
          </button>
        </div>
        {step < 5 && (
          <div className="mt-5 flex gap-1.5">
            {STEPS.map((s, i) => (
              <button key={s} onClick={() => i + 1 < step && setStep(i + 1)} className="group flex-1 text-left" disabled={i + 1 >= step}>
                <span className={cn('block h-[2px] rounded-full transition-colors duration-500', i + 1 <= step ? 'bg-gold' : 'bg-ink/10')} />
                <span className={cn('mt-2 block text-[10px] uppercase tracking-[0.14em]', i + 1 === step ? 'text-ink' : 'text-stone/70', i + 1 < step && 'group-hover:text-gold')}>
                  {i + 1}. {s}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Body */}
      <div className="thin-scroll flex-1 overflow-y-auto px-6 py-6 sm:px-8">
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
            {step === 1 && <StepServices />}
            {step === 2 && <StepArtist />}
            {step === 3 && <StepDateTime minutes={totals.minutes} />}
            {step === 4 && <StepDetails onValid={submit} formId="guest-form" />}
            {step === 5 && <Confirmation />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer */}
      {step < 5 && (
        <div className="border-t border-hairline bg-silk/60 px-6 py-4 sm:px-8">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0 text-xs text-stone">
              <p className="truncate">
                {totals.services.length ? `${totals.services.length} service${totals.services.length > 1 ? 's' : ''}` : 'No services selected'}
                {totals.minutes > 0 && <> · <Clock size={11} strokeWidth={1.25} className="inline" /> {minutesLabel(totals.minutes)}</>}
              </p>
              <p className="truncate">
                {artist ? artist.name : 'First available'}
                {date && time && ` · ${fromKey(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, ${fmtTime(time)}`}
              </p>
            </div>
            <div className="shrink-0 text-right">
              {promo && totals.discount > 0 && <p className="text-[11px] text-stone line-through">{money(totals.subtotal)}</p>}
              <p className="font-serif text-2xl leading-none">{money(totals.total)}</p>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            {step > 1 && (
              <button onClick={() => setStep(step - 1)} className="btn-pill btn-outline !px-5" aria-label="Back">
                <ArrowLeft size={14} strokeWidth={1.25} />
              </button>
            )}
            {step < 4 ? (
              <button disabled={!canNext} onClick={() => setStep(step + 1)} className="btn-pill btn-dark flex-1">
                {step === 1 && !canNext ? 'Select a service' : step === 3 && !canNext ? 'Choose a time' : 'Continue'} <ArrowRight size={14} strokeWidth={1.25} />
              </button>
            ) : (
              <button type="submit" form="guest-form" className="btn-pill btn-gold flex-1">
                Confirm Booking · {money(totals.total)}
              </button>
            )}
          </div>
        </div>
      )}
    </Drawer>
  )
}

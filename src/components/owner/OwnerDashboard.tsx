import { zodResolver } from '@hookform/resolvers/zod'
import { Megaphone, Save, Send } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { cn } from '../../lib/utils'
import { isCodeTaken, useAuthStore, useCurrentUser, type NotificationKind, type Voucher, type VoucherAudience, type VoucherTheme } from '../../store/useAuthStore'
import { toast } from '../../store/useUIStore'
import { Modal } from '../ui/Overlay'
import { THEMES, VoucherCard } from '../vouchers/VoucherCard'

const inDays = (n: number) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10)

const voucherSchema = z.object({
  title: z.string().trim().min(3, 'Give the offer a title').max(48, 'Keep it under 48 characters'),
  pct: z.coerce.number<number>().int('Whole numbers only').min(1, 'At least 1%').max(80, 'At most 80%'),
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{4,14}$/, '4–14 letters or numbers'),
  note: z.string().trim().max(110, 'Keep it under 110 characters'),
  expires: z.string().min(1, 'Choose an end date').refine((v) => v >= inDays(0), 'End date must be today or later'),
})
type VoucherForm = z.infer<typeof voucherSchema>

const AUDIENCES: { id: VoucherAudience; label: string; hint: string }[] = [
  { id: 'everyone', label: 'Everyone', hint: 'Anyone can use it, with or without an account.' },
  { id: 'members', label: 'Members only', hint: 'Loyalty customers: anyone who has created an account. Guests see it greyed out.' },
  { id: 'birthday', label: 'Birthday treat', hint: 'Members only, unlocked during their birthday month. Set a long “Valid until” date so it covers the year.' },
]

const annSchema = z.object({
  kind: z.enum(['event', 'special']),
  title: z.string().trim().min(3, 'Add a headline').max(70),
  body: z.string().trim().min(5, 'Add a short message').max(220),
})

export function OwnerDashboard() {
  const user = useCurrentUser()
  const open = useAuthStore((s) => s.dashboardOpen)
  const setOpen = useAuthStore((s) => s.setDashboardOpen)
  const allNotes = useAuthStore((s) => s.notifications)
  const clients = useAuthStore((s) => s.users.filter((u) => u.role === 'client').length)
  const sent = allNotes.filter((n) => n.ownerId === user?.id)
  if (!user || user.role !== 'owner') return null

  return (
    <Modal open={open} onClose={() => setOpen(false)} label="Owner dashboard" className="max-w-[1080px] rounded-[28px]">
      <div className="p-6 sm:p-10">
        <p className="eyebrow text-gold">Owner studio</p>
        <h2 className="display mt-3 text-4xl sm:text-5xl">
          Send a <span className="italic text-gold">voucher</span> to your clients
        </h2>
        <p className="mt-3 text-sm text-stone">
          {clients} client{clients === 1 ? '' : 's'} registered in this demo. Every voucher is designed below, then delivered to all clients’ wallets and notification bells.
        </p>

        <VoucherComposer shopName={user.shopName ?? user.name} />

        <div className="mt-12 grid gap-10 lg:grid-cols-2">
          <AnnouncementComposer />
          <div>
            <p className="eyebrow text-stone">Sent so far</p>
            {sent.length === 0 ? (
              <p className="mt-3 text-sm text-stone">Nothing sent yet.</p>
            ) : (
              <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto thin-scroll pr-1">
                {sent.map((n) => (
                  <li key={n.id} className="rounded-2xl border border-hairline p-3.5">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-gold">{n.kind}</p>
                    <p className="mt-0.5 text-sm">{n.title}</p>
                    <p className="text-xs text-stone">{new Date(n.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </Modal>
  )
}

/** Opened from the voucher cards in the Offers section. */
export function VoucherEditor() {
  const user = useCurrentUser()
  const id = useAuthStore((s) => s.editVoucherId)
  const setId = useAuthStore((s) => s.setEditVoucherId)
  const voucher = useAuthStore((s) => s.vouchers.find((v) => v.id === id))
  const mine = user?.role === 'owner' && voucher?.ownerId === user.id

  return (
    <Modal open={!!mine} onClose={() => setId(null)} label="Edit voucher" className="max-w-[1080px] rounded-[28px]">
      {voucher && (
        <div className="p-6 sm:p-10">
          <p className="eyebrow text-gold">Owner studio</p>
          <h2 className="display mt-3 text-4xl sm:text-5xl">
            Edit your <span className="italic text-gold">voucher</span>
          </h2>
          <p className="mt-3 text-sm text-stone">Saving updates the card, client wallets and the bell notice. Clients are not emailed again. If you change the code, the old one stops working.</p>
          <VoucherComposer key={voucher.id} shopName={voucher.shopName} editing={voucher} onDone={() => setId(null)} />
        </div>
      )}
    </Modal>
  )
}

function VoucherComposer({ shopName, editing, onDone }: { shopName: string; editing?: Voucher; onDone?: () => void }) {
  const updateVoucher = useAuthStore((s) => s.updateVoucher)
  const createVoucher = useAuthStore((s) => s.createVoucher)
  const [theme, setTheme] = useState<VoucherTheme>(editing?.theme ?? 'champagne')
  const [audience, setAudience] = useState<VoucherAudience>(editing?.audience ?? 'everyone')
  const { register, handleSubmit, watch, reset, setError, setValue, formState: { errors } } = useForm<VoucherForm>({
    resolver: zodResolver(voucherSchema) as never,
    defaultValues: editing
      ? { title: editing.title, pct: editing.pct, code: editing.code, note: editing.note, expires: editing.expires }
      : { title: 'Spring Glow Manicure', pct: 20, code: 'SPRING20', note: 'Treat yourself to a bespoke gel manicure.', expires: inDays(30) },
  })
  const v = watch()

  return (
    <form
      className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]"
      onSubmit={handleSubmit((d) => {
        const code = d.code.toUpperCase()
        if (isCodeTaken(code, editing?.id)) return setError('code', { message: 'That code is already in use' })
        if (editing) {
          if (!updateVoucher(editing.id, { title: d.title, pct: d.pct, code, note: d.note, expires: d.expires, theme, audience })) return
          toast({ title: 'Voucher updated', body: `${code} now shows your changes.`, tone: 'gold' })
          onDone?.()
          return
        }
        const made = createVoucher({ title: d.title, pct: d.pct, code, note: d.note, expires: d.expires, theme, audience })
        if (!made) return
        const mailed = useAuthStore.getState().emails[0]?.to.length ?? 0
        toast({ title: 'Voucher sent', body: `${made.code} emailed to ${mailed} client(s)${audience === 'birthday' ? ' with a birthday this month; others unlock it in theirs' : ''}.`, tone: 'gold' })
        reset({ title: '', pct: 10, code: '', note: '', expires: inDays(30) })
      })}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <F label="Offer title" error={errors.title?.message}>
            <input className="lux-input" {...register('title')} />
          </F>
        </div>
        <F label="Discount %" error={errors.pct?.message}>
          <input className="lux-input" type="number" min={1} max={80} {...register('pct')} />
        </F>
        <F label="Voucher code" error={errors.code?.message}>
          <input className="lux-input font-mono uppercase tracking-widest" {...register('code')} />
        </F>
        <F label="Valid until" error={errors.expires?.message}>
          <input className="lux-input" type="date" min={inDays(0)} {...register('expires')} />
        </F>
        <div>
          <span className="eyebrow text-stone">Design</span>
          <div className="mt-3 flex gap-2">
            {(Object.keys(THEMES) as VoucherTheme[]).map((k) => (
              <button type="button" key={k} onClick={() => setTheme(k)} aria-label={THEMES[k].label} aria-pressed={theme === k} title={THEMES[k].label} className={cn('h-9 w-9 rounded-full border-2 transition', THEMES[k].swatch, theme === k ? 'border-ink' : 'border-transparent hover:border-ink/30')} />
            ))}
          </div>
        </div>
        <div className="sm:col-span-2">
          <F label="Message (optional)" error={errors.note?.message}>
            <input className="lux-input" {...register('note')} />
          </F>
        </div>
        <div className="sm:col-span-2">
          <span className="eyebrow text-stone">Who can use it</span>
          <div className="mt-3 flex flex-wrap gap-2">
            {AUDIENCES.map((a) => (
              <button
                type="button"
                key={a.id}
                aria-pressed={audience === a.id}
                onClick={() => {
                  setAudience(a.id)
                  if (a.id === 'birthday' && !editing) setValue('expires', inDays(365))
                }}
                className={cn('rounded-full border px-4 py-2 text-[11px] uppercase tracking-[0.12em] transition', audience === a.id ? 'border-espresso bg-espresso text-alabaster' : 'border-hairline hover:border-ink')}
              >
                {a.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-stone">{AUDIENCES.find((a) => a.id === audience)!.hint}</p>
        </div>
        <button type="submit" className="btn-pill btn-dark sm:col-span-2">
          {editing ? <Save size={14} strokeWidth={1.25} /> : <Send size={14} strokeWidth={1.25} />}
          {editing ? 'Save changes' : 'Design & send'}
        </button>
      </div>
      <div>
        <p className="eyebrow text-stone">Live preview</p>
        <VoucherCard className="mt-3" shopName={shopName} title={v.title} pct={Number(v.pct)} code={String(v.code ?? '').toUpperCase()} note={v.note} expires={v.expires} theme={theme} audience={audience} />
      </div>
    </form>
  )
}

function AnnouncementComposer() {
  const post = useAuthStore((s) => s.postAnnouncement)
  const { register, handleSubmit, reset, formState: { errors } } = useForm<z.infer<typeof annSchema>>({ resolver: zodResolver(annSchema), defaultValues: { kind: 'event' } })
  return (
    <form
      className="grid gap-5"
      onSubmit={handleSubmit((d) => {
        post({ kind: d.kind as Exclude<NotificationKind, 'discount'>, title: d.title, body: d.body })
        toast({ title: 'Announcement sent', body: 'On every client’s bell and emailed to them.', tone: 'gold' })
        reset({ kind: d.kind, title: '', body: '' })
      })}
    >
      <p className="eyebrow flex items-center gap-2 text-stone">
        <Megaphone size={14} strokeWidth={1.25} className="text-gold" /> Event or special announcement
      </p>
      <F label="Type">
        <select className="lux-input" {...register('kind')}>
          <option value="event">Big event</option>
          <option value="special">Special</option>
        </select>
      </F>
      <F label="Headline" error={errors.title?.message}>
        <input className="lux-input" placeholder="Holiday Open House · Sat Dec 28" {...register('title')} />
      </F>
      <F label="Message" error={errors.body?.message}>
        <textarea className="lux-input min-h-20 resize-none" {...register('body')} />
      </F>
      <button type="submit" className="btn-pill btn-outline">
        <Send size={14} strokeWidth={1.25} /> Send announcement
      </button>
    </form>
  )
}

function F({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="eyebrow text-stone">{label}</span>
      {children}
      {error && <span className="mt-1.5 block text-xs text-[#A2484F]">{error}</span>}
    </label>
  )
}

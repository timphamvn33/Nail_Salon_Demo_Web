import { zodResolver } from '@hookform/resolvers/zod'
import { Pencil, Save, Send, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { cn } from '../../lib/utils'
import { isCodeTaken, isEventLive, useAuthStore, useCurrentUser, type EventTheme } from '../../store/useAuthStore'
import { toast } from '../../store/useUIStore'
import { PhotoField, PhotoStudio } from '../studio/PhotoStudio'
import { Modal } from '../ui/Overlay'
import { EVENT_THEMES, EventBanner } from './EventSpotlight'

const inDays = (n: number) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10)

const schema = z.object({
  title: z.string().trim().min(3, 'Give the event a title').max(60, 'Keep it under 60 characters'),
  body: z.string().trim().min(10, 'Add a short message for clients').max(240, 'Keep it under 240 characters'),
  endsOn: z.string().min(1, 'Choose an end date').refine((v) => v >= inDays(0), 'End date must be today or later'),
  code: z.string().trim().toUpperCase().regex(/^([A-Z0-9]{4,14})?$/, '4–14 letters or numbers, or leave empty'),
  pct: z.string().trim().regex(/^([1-9]|[1-7]\d|80)?$/, 'A whole number from 1 to 80'),
}).superRefine((d, ctx) => {
  if (d.code && !d.pct) ctx.addIssue({ code: 'custom', path: ['pct'], message: 'Set the discount this code gives' })
  if (!d.code && d.pct) ctx.addIssue({ code: 'custom', path: ['code'], message: 'Add a code for the discount' })
})
type Form = z.infer<typeof schema>

const starter = (): Form => ({ title: 'Holiday Glow Week', body: 'Celebrate the season with festive nail art, complimentary champagne and 20% off every gel manicure.', endsOn: inDays(14), code: 'HOLIDAY20', pct: '20' })

export function EventStudio() {
  const user = useCurrentUser()
  const open = useAuthStore((s) => s.eventStudioOpen)
  const setOpen = useAuthStore((s) => s.setEventStudioOpen)
  const { createEvent, deleteEvent, updateEvent, setEditEventId } = useAuthStore()
  const events = useAuthStore((s) => s.events)
  const editId = useAuthStore((s) => s.editEventId)
  const editing = events.find((e) => e.id === editId)
  const clients = useAuthStore((s) => s.users.filter((u) => u.role === 'client').length)
  const [image, setImage] = useState<string | undefined>()
  const [theme, setTheme] = useState<EventTheme>('festive')
  const [studio, setStudio] = useState<string | null>(null)
  const { register, handleSubmit, watch, reset, setError, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: starter(),
  })
  const v = watch()

  // Load the event being edited into the form; restore the starter draft on leaving edit mode.
  const loaded = useRef<string | null>(null)
  useEffect(() => {
    if (editId === loaded.current) return
    loaded.current = editId
    const e = useAuthStore.getState().events.find((x) => x.id === editId)
    reset(e ? { title: e.title, body: e.body, endsOn: e.endsOn, code: e.code ?? '', pct: e.pct ? String(e.pct) : '' } : starter())
    setImage(e?.image)
    setTheme(e?.theme ?? 'festive')
    setStudio(null)
  }, [editId, reset])
  if (!user || user.role !== 'owner') return null
  const mine = events.filter((e) => e.ownerId === user.id)

  return (
    <Modal open={open} onClose={() => setOpen(false)} label={editing ? 'Edit event' : 'Create event'} className="max-w-[1100px] rounded-[28px]">
      <div className="p-6 sm:p-10">
        <p className="eyebrow text-gold">Owner studio</p>
        <h2 className="display mt-3 text-4xl sm:text-5xl">
          {editing ? 'Edit your' : 'Launch an'} <span className="italic text-gold">event</span>
        </h2>
        <p className="mt-3 max-w-2xl text-sm text-stone">
          {editing
            ? 'Saving updates the banner and the bell notice. Clients are not emailed again.'
            : `Holidays, grand openings, big sales. It becomes the first full-screen banner every client sees, appears on their bell and is emailed to ${clients} client${clients === 1 ? '' : 's'}.`}
        </p>

        {studio && (
          <div className="mt-8">
            <PhotoStudio src={studio} aspect={16 / 9} onCancel={() => setStudio(null)} onApply={(p) => { setImage(p); setStudio(null) }} />
          </div>
        )}
        <form
          className={cn('mt-8 gap-8 lg:grid-cols-[0.9fr_1.1fr]', studio ? 'hidden' : 'grid')}
          onSubmit={handleSubmit((d) => {
            if (d.code && isCodeTaken(d.code, editing?.id)) return setError('code', { message: 'That code is already in use' })
            const data = { title: d.title, body: d.body, endsOn: d.endsOn, code: d.code || undefined, pct: d.code ? Number(d.pct) : undefined, image, theme }
            if (editing) {
              if (!updateEvent(editing.id, data)) return
              toast({ title: 'Event updated', body: 'The banner now shows your changes.', tone: 'gold' })
              setOpen(false)
              return
            }
            const ev = createEvent(data)
            if (!ev) return
            toast({ title: 'Event published', body: `Live on the landing page. Bell notification and email sent to ${clients} client${clients === 1 ? '' : 's'}.`, tone: 'gold' })
            reset({ title: '', body: '', endsOn: inDays(14), code: '', pct: '' })
            setImage(undefined)
            setOpen(false)
            window.scrollTo({ top: 0, behavior: 'smooth' })
          })}
        >
          <div className="grid gap-5">
            <F label="Event title" error={errors.title?.message}>
              <input className="lux-input" {...register('title')} />
            </F>
            <F label="Message to clients" error={errors.body?.message}>
              <textarea className="lux-input min-h-24 resize-none" {...register('body')} />
            </F>
            <div className="grid gap-5 sm:grid-cols-3">
              <F label="Runs until" error={errors.endsOn?.message}>
                <input className="lux-input" type="date" min={inDays(0)} {...register('endsOn')} />
              </F>
              <F label="Promo code (optional)" error={errors.code?.message}>
                <input className="lux-input font-mono uppercase tracking-widest" {...register('code')} />
              </F>
              <F label="Discount %" error={errors.pct?.message}>
                <input className="lux-input" inputMode="numeric" {...register('pct')} />
              </F>
            </div>
            <PhotoField label="Your picture" value={image ?? ''} onStudio={setStudio} onRemove={() => setImage(undefined)} />
            <div>
              <span className="eyebrow text-stone">Colour mood {image ? '(behind your picture)' : ''}</span>
              <div className="mt-3 flex gap-2">
                {(Object.keys(EVENT_THEMES) as EventTheme[]).map((k) => (
                  <button type="button" key={k} onClick={() => setTheme(k)} aria-pressed={theme === k} title={EVENT_THEMES[k].label} aria-label={EVENT_THEMES[k].label} className={cn('h-9 w-9 rounded-full border-2 transition', EVENT_THEMES[k].swatch, theme === k ? 'border-ink' : 'border-transparent hover:border-ink/30')} />
                ))}
              </div>
            </div>
            <button type="submit" className="btn-pill btn-dark">
              {editing ? <Save size={14} strokeWidth={1.25} /> : <Send size={14} strokeWidth={1.25} />}
              {editing ? 'Save changes' : 'Publish & notify all clients'}
            </button>
          </div>

          <div>
            <p className="eyebrow text-stone">Live preview · exactly what clients see first</p>
            <div className="mt-3 overflow-hidden rounded-[22px] border border-hairline">
              <EventBanner preview className="[&>div]:!min-h-[380px] [&_h1]:!text-[clamp(2rem,4vw,3.4rem)]" ev={{ shopName: user.shopName ?? user.name, title: v.title, body: v.body, image, theme, endsOn: v.endsOn || inDays(14), code: v.code?.toUpperCase() || undefined }} />
            </div>
          </div>
        </form>

        {mine.length > 0 && (
          <div className="mt-12">
            <p className="eyebrow text-stone">Your events</p>
            <ul className="mt-3 grid gap-2">
              {mine.map((e) => (
                <li key={e.id} className="flex items-center gap-4 rounded-2xl border border-hairline p-3">
                  {e.image ? <img src={e.image} alt="" className="h-12 w-16 rounded-lg object-cover" /> : <span className={cn('h-12 w-16 rounded-lg bg-gradient-to-br', EVENT_THEMES[e.theme].bg)} />}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm">{e.title}</p>
                    <p className="text-xs text-stone">{isEventLive(e) ? `Live until ${e.endsOn}` : `Ended ${e.endsOn}`}</p>
                  </div>
                  <button onClick={() => setEditEventId(e.id)} aria-label={`Edit ${e.title}`} className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-stone transition hover:bg-espresso hover:text-alabaster">
                    <Pencil size={14} strokeWidth={1.25} />
                  </button>
                  <button onClick={() => { if (!window.confirm(`Delete “${e.title}”?`)) return; deleteEvent(e.id); if (e.id === editId) setEditEventId(null); toast({ title: 'Event deleted' }) }} aria-label={`Delete ${e.title}`} className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-stone transition hover:bg-espresso hover:text-alabaster">
                    <Trash2 size={14} strokeWidth={1.25} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Modal>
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

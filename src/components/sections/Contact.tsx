import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowUpRight, Clock, Mail, MapPin, Navigation, Phone, Send } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { cn, HOURS, hourLabel, openStatus, telHref } from '../../lib/utils'
import { useSalon } from '../../store/useDemoStore'
import { toast } from '../../store/useUIStore'
import { Eyebrow, Reveal, SplitHeading } from '../ui/Reveal'

const inquiry = z.object({
  name: z.string().trim().min(2, 'Please share your name'),
  email: z.string().trim().email('Enter a valid email'),
  topic: z.string(),
  message: z.string().trim().min(10, 'A few more words, please'),
})
type Inquiry = z.infer<typeof inquiry>

export function useOpenStatus() {
  const [s, setS] = useState(openStatus())
  useEffect(() => {
    const t = setInterval(() => setS(openStatus()), 30000)
    return () => clearInterval(t)
  }, [])
  return s
}

export function Contact() {
  const salon = useSalon()
  const status = useOpenStatus()
  const today = new Date().getDay()
  const [sent, setSent] = useState(false)
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Inquiry>({ resolver: zodResolver(inquiry), defaultValues: { topic: 'General' } })

  const onSubmit = async (d: Inquiry) => {
    await new Promise((r) => setTimeout(r, 700))
    setSent(true)
    reset({ name: '', email: '', topic: 'General', message: '' })
    toast({ title: `Thank you, ${d.name.split(' ')[0]}`, body: `${salon.name} will reply to ${d.email} within one business day.`, tone: 'gold' })
    setTimeout(() => setSent(false), 4000)
  }

  const mapQ = encodeURIComponent(salon.address)

  return (
    <section id="contact" className="py-24 sm:py-32">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        <Eyebrow>Visit the Atelier</Eyebrow>
        <SplitHeading text={`Find us in ${salon.city}.`} italic={salon.city.split(' ')} className="display mt-6 text-[clamp(2.6rem,5.4vw,5rem)]" />

        <div className="mt-14 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          {/* Map card */}
          <Reveal className="relative min-h-[460px] overflow-hidden rounded-[32px] border border-hairline bg-silk">
            <iframe
              title={`Map to ${salon.name}`}
              src={`https://maps.google.com/maps?q=${mapQ}&z=15&output=embed`}
              className="absolute inset-0 h-full w-full [filter:grayscale(1)_sepia(.28)_contrast(.92)_brightness(1.04)]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/25 to-transparent" />
            <div className="absolute inset-x-4 bottom-4 flex flex-col gap-4 rounded-[24px] border border-white/60 bg-alabaster/85 p-5 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
              <div className="flex gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-espresso text-gold">
                  <MapPin size={17} strokeWidth={1.25} />
                </span>
                <div>
                  <p className="font-serif text-2xl leading-tight">{salon.name}</p>
                  <p className="text-sm text-stone">{salon.address}</p>
                </div>
              </div>
              <a href={`https://www.google.com/maps/dir/?api=1&destination=${mapQ}`} target="_blank" rel="noreferrer" className="btn-pill btn-dark shrink-0">
                <Navigation size={14} strokeWidth={1.25} /> Directions
              </a>
            </div>
          </Reveal>

          {/* Details */}
          <div className="grid gap-6">
            <Reveal className="rounded-[32px] bg-espresso p-7 text-alabaster sm:p-8">
              <div className="flex items-center justify-between">
                <p className="eyebrow text-alabaster/50">Hours</p>
                <span className={cn('flex items-center gap-2 rounded-full px-3 py-1 text-[11px]', status.open ? 'bg-[#2F3D2C] text-[#B9D3A6]' : 'bg-white/10 text-alabaster/70')}>
                  <span className={cn('h-1.5 w-1.5 rounded-full', status.open ? 'pulse-dot bg-[#9BD17E]' : 'bg-blush')} />
                  {status.label}
                </span>
              </div>
              <ul className="mt-5 divide-y divide-white/10 text-sm">
                {[1, 2, 3, 4, 5, 6, 0].map((d) => (
                  <li key={d} className={cn('flex justify-between py-2.5', d === today ? 'text-gold' : 'text-alabaster/75')}>
                    <span className="flex items-center gap-2">
                      {d === today && <Clock size={12} strokeWidth={1.5} />}
                      {HOURS[d].day}
                    </span>
                    <span>{hourLabel(HOURS[d].open)} – {hourLabel(HOURS[d].close)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 grid gap-2 sm:grid-cols-2">
                <a href={telHref(salon.phone)} className="flex items-center gap-3 rounded-2xl border border-white/10 px-4 py-3 transition hover:border-gold">
                  <Phone size={15} strokeWidth={1.25} className="text-gold" />
                  <span className="text-sm">{salon.phone}</span>
                </a>
                <a href={`mailto:${salon.email}`} className="flex min-w-0 items-center gap-3 rounded-2xl border border-white/10 px-4 py-3 transition hover:border-gold">
                  <Mail size={15} strokeWidth={1.25} className="shrink-0 text-gold" />
                  <span className="truncate text-sm">{salon.email}</span>
                </a>
              </div>
            </Reveal>

            <Reveal delay={0.1} className="rounded-[32px] border border-hairline p-7 sm:p-8">
              <p className="font-serif text-2xl">Send a note</p>
              <form onSubmit={handleSubmit(onSubmit)} className="mt-4 grid gap-4" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <input className="lux-input" placeholder="Your name" {...register('name')} />
                    {errors.name && <p className="mt-1 text-xs text-[#A2484F]">{errors.name.message}</p>}
                  </div>
                  <div>
                    <input className="lux-input" placeholder="Email" type="email" {...register('email')} />
                    {errors.email && <p className="mt-1 text-xs text-[#A2484F]">{errors.email.message}</p>}
                  </div>
                </div>
                <select className="lux-input" {...register('topic')}>
                  {['General', 'Bridal & Events', 'Gift Cards', 'Membership', 'Careers'].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
                <div>
                  <textarea rows={3} className="lux-input resize-none" placeholder="How can we help?" {...register('message')} />
                  {errors.message && <p className="mt-1 text-xs text-[#A2484F]">{errors.message.message}</p>}
                </div>
                <button type="submit" disabled={isSubmitting} className="btn-pill btn-outline justify-self-start">
                  {isSubmitting ? 'Sending…' : sent ? 'Sent — thank you' : 'Send Inquiry'} {!isSubmitting && !sent && <Send size={13} strokeWidth={1.25} />}
                </button>
              </form>
            </Reveal>
          </div>
        </div>
        <a href={telHref(salon.phone)} className="group mt-16 flex flex-wrap items-center justify-between gap-6 border-y border-hairline py-8">
          <span className="display text-[clamp(2rem,5vw,4.4rem)]">
            Call <span className="italic text-gold">{salon.phone}</span>
          </span>
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-hairline transition-all duration-500 group-hover:rotate-45 group-hover:bg-espresso group-hover:text-alabaster">
            <ArrowUpRight size={22} strokeWidth={1.25} />
          </span>
        </a>
      </div>
    </section>
  )
}

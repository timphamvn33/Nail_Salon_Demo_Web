import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { scrollToId, telHref } from '../../lib/utils'
import { useBookingStore } from '../../store/useBookingStore'
import { useSalon } from '../../store/useDemoStore'
import { toast } from '../../store/useUIStore'
import { FacebookIcon, InstagramIcon, PinterestIcon, TikTokIcon } from '../ui/Social'
import { NAV } from './Header'

const schema = z.object({ email: z.string().trim().email('Enter a valid email') })

export function Footer() {
  const salon = useSalon()
  const openBooking = useBookingStore((s) => s.openDrawer)
  const { register, handleSubmit, reset, formState: { errors } } = useForm<{ email: string }>({ resolver: zodResolver(schema) })
  const handle = salon.name.toLowerCase().replace(/[^a-z0-9]/g, '')

  return (
    <footer className="relative overflow-hidden bg-espresso pt-24 text-alabaster">
      <div className="grain absolute inset-0" />
      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8">
        <div className="grid gap-14 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="eyebrow text-gold">The Inner Circle</p>
            <h3 className="display mt-5 text-[clamp(2.4rem,5vw,4.6rem)]">
              Letters from <span className="italic text-gold">{salon.name}</span>
            </h3>
            <p className="mt-4 max-w-md text-sm text-alabaster/60">Seasonal collections, first access to appointments and quiet offers — never more than twice a month.</p>
            <form
              onSubmit={handleSubmit((d) => {
                toast({ title: 'Welcome to the Inner Circle', body: `A welcome note is on its way to ${d.email}.`, tone: 'gold' })
                reset({ email: '' })
              })}
              className="mt-8 max-w-md"
              noValidate
            >
              <div className="flex items-center border-b border-white/25 focus-within:border-gold">
                <input className="lux-input lux-input-dark border-0" placeholder="Your email address" {...register('email')} />
                <button type="submit" aria-label="Subscribe" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition hover:bg-gold hover:text-espresso">
                  <ArrowRight size={16} strokeWidth={1.25} />
                </button>
              </div>
              {errors.email && <p className="mt-2 text-xs text-blush">{errors.email.message}</p>}
            </form>
          </div>

          <div className="grid grid-cols-2 gap-10 text-sm">
            <div>
              <p className="eyebrow text-alabaster/40">Explore</p>
              <ul className="mt-5 space-y-2.5">
                {NAV.map((n) => (
                  <li key={n.id}>
                    <button onClick={() => scrollToId(n.id)} className="text-alabaster/75 transition hover:text-gold">{n.label}</button>
                  </li>
                ))}
                <li>
                  <button onClick={() => openBooking()} className="text-gold">Book Appointment</button>
                </li>
              </ul>
            </div>
            <div>
              <p className="eyebrow text-alabaster/40">Studio</p>
              <address className="mt-5 space-y-2.5 not-italic text-alabaster/75">
                <p>{salon.address}</p>
                <p><a href={telHref(salon.phone)} className="hover:text-gold">{salon.phone}</a></p>
                <p><a href={`mailto:${salon.email}`} className="break-all hover:text-gold">{salon.email}</a></p>
              </address>
              <div className="mt-6 flex gap-2">
                {[
                  { I: InstagramIcon, l: 'Instagram', h: `https://instagram.com/${handle}` },
                  { I: TikTokIcon, l: 'TikTok', h: `https://tiktok.com/@${handle}` },
                  { I: PinterestIcon, l: 'Pinterest', h: `https://pinterest.com/${handle}` },
                  { I: FacebookIcon, l: 'Facebook', h: `https://facebook.com/${handle}` },
                ].map(({ I, l, h }) => (
                  <a key={l} href={h} target="_blank" rel="noreferrer" aria-label={l} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 transition hover:border-gold hover:text-gold">
                    <I />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <p aria-hidden className="display pointer-events-none mt-20 select-none whitespace-nowrap text-center text-[clamp(3rem,13vw,13rem)] italic leading-none text-alabaster/[0.06]">
          {salon.name}
        </p>
        <div className="flex flex-col gap-3 border-t border-white/10 py-7 text-[11px] uppercase tracking-[0.16em] text-alabaster/40 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {salon.name} · {salon.cityState}. All rights reserved.</p>
          <p>10-Free · HEMA-Free · Cruelty-Free</p>
        </div>
      </div>
    </footer>
  )
}

import { motion } from 'framer-motion'
import { Check, Copy, Crown, Gift, Lock, Pencil } from 'lucide-react'
import { useState } from 'react'
import { MEMBERSHIPS, PROMOS } from '../../data/salonData'
import { cn, copyText, money } from '../../lib/utils'
import { isExpired, useAuthStore, useCurrentUser, voucherLock } from '../../store/useAuthStore'
import { useBookingStore } from '../../store/useBookingStore'
import { useSalon } from '../../store/useDemoStore'
import { toast } from '../../store/useUIStore'
import { Eyebrow, Reveal, SplitHeading } from '../ui/Reveal'
import { VoucherCard } from '../vouchers/VoucherCard'

export function Promotions() {
  const salon = useSalon()
  const openDrawer = useBookingStore((s) => s.openDrawer)
  const [copied, setCopied] = useState<string | null>(null)
  const user = useCurrentUser()
  const setEditVoucherId = useAuthStore((s) => s.setEditVoucherId)
  const setAuthOpen = useAuthStore((s) => s.setAuthOpen)
  // Clients see live vouchers only; the owner also keeps their expired ones so they can renew them.
  const vouchers = useAuthStore((s) => s.vouchers).filter((v) => !isExpired(v) || v.ownerId === user?.id)

  const copy = async (code: string) => {
    await copyText(code)
    setCopied(code)
    toast({ title: `Code ${code} copied`, body: 'Paste it at the final step of booking.' })
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <section id="offers" className="bg-silk py-24 sm:py-32">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        <div className="text-center">
          <Eyebrow className="justify-center">Privileges</Eyebrow>
          <SplitHeading text="Offers worth savouring." italic={['savouring.']} className="display mx-auto mt-6 text-[clamp(2.6rem,5.4vw,5rem)]" />
        </div>

        {vouchers.length > 0 && (
        <div className="mt-14 flex flex-wrap justify-center gap-5">
          {vouchers.map((v) => {
            const lock = voucherLock(v, user)
            const off = !!lock || isExpired(v)
            return (
            <div key={v.id} className="flex w-full flex-col md:w-[calc((100%-2.5rem)/3)]">
              <VoucherCard {...v} code={lock ? '••••••' : v.code} className={cn('flex-1', lock && 'select-none opacity-50 grayscale')} />
              {lock && (
                <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-xs text-stone">
                  <Lock size={12} strokeWidth={1.5} /> {lock}
                </p>
              )}
              {isExpired(v) && <p className="mt-2 text-center text-xs text-[#A2484F]">Expired. Clients can’t see this one.</p>}
              <div className="mt-3 flex gap-2">
                <button disabled={!!lock} onClick={() => copy(v.code)} className="btn-pill btn-outline flex-1">
                  {copied === v.code ? <Check size={13} strokeWidth={1.5} /> : <Copy size={13} strokeWidth={1.25} />}
                  {copied === v.code ? 'Copied' : 'Copy Code'}
                </button>
                <button
                  disabled={off}
                  onClick={() => {
                    openDrawer({ promo: v.code })
                    toast({ title: 'Offer claimed', body: `${v.code} will be applied at checkout.`, tone: 'gold' })
                  }}
                  className="btn-pill btn-dark flex-1 disabled:opacity-40"
                >
                  Claim Offer
                </button>
              </div>
              {!user && lock && (
                <button onClick={() => setAuthOpen(true)} className="mt-3 text-center text-xs text-ink underline">
                  Create a free account to unlock
                </button>
              )}
              {user?.role === 'owner' && v.ownerId === user.id && (
                <button onClick={() => setEditVoucherId(v.id)} className="btn-pill btn-outline mt-2 w-full">
                  <Pencil size={13} strokeWidth={1.25} /> Edit voucher
                </button>
              )}
            </div>
            )
          })}
        </div>
        )}

        <div className={cn('grid gap-5 md:grid-cols-3', vouchers.length ? 'mt-5' : 'mt-14')}>
          {PROMOS.map((p, i) => (
            <Reveal key={p.id} delay={i * 0.1}>
              <motion.div whileHover={{ y: -6 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} className={cn('relative flex h-full flex-col overflow-hidden rounded-[28px] p-8', p.tone === 'dark' && 'bg-espresso text-alabaster', p.tone === 'blush' && 'bg-blush/45', p.tone === 'silk' && 'border border-hairline bg-alabaster')}>
                <div className={cn('absolute -right-14 -top-14 h-44 w-44 rounded-full border', p.tone === 'dark' ? 'border-gold/25' : 'border-ink/10')} />
                <Gift size={20} strokeWidth={1.25} className="text-gold" />
                <p className={cn('eyebrow mt-6', p.tone === 'dark' ? 'text-alabaster/55' : 'text-stone')}>{p.eyebrow}</p>
                <h3 className="mt-3 font-serif text-3xl leading-[1.1]">{p.title}</h3>
                <p className={cn('mt-4 text-sm leading-relaxed', p.tone === 'dark' ? 'text-alabaster/65' : 'text-stone')}>{p.body}</p>
                <div className="mt-auto pt-8">
                  <button onClick={() => copy(p.code)} className={cn('flex w-full items-center justify-between rounded-2xl border border-dashed px-4 py-3 transition', p.tone === 'dark' ? 'border-gold/50 hover:bg-white/5' : 'border-ink/25 hover:bg-white/40')}>
                    <span className="font-mono text-sm tracking-[0.2em]">{p.code}</span>
                    <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em]">
                      {copied === p.code ? <Check size={13} strokeWidth={1.5} /> : <Copy size={13} strokeWidth={1.25} />}
                      {copied === p.code ? 'Copied' : 'Copy Code'}
                    </span>
                  </button>
                  <button
                    onClick={() => {
                      openDrawer({ serviceIds: p.serviceIds, promo: p.code })
                      toast({ title: 'Offer claimed', body: `${p.code} will be applied at checkout.`, tone: 'gold' })
                    }}
                    className={cn('btn-pill mt-3 w-full', p.tone === 'dark' ? 'btn-gold' : 'btn-dark')}
                  >
                    Claim Offer in Booking
                  </button>
                </div>
              </motion.div>
            </Reveal>
          ))}
        </div>

        {/* Membership */}
        <div className="mt-24 grid gap-10 lg:grid-cols-[0.8fr_2fr]">
          <Reveal>
            <Crown size={22} strokeWidth={1.25} className="text-gold" />
            <h3 className="display mt-5 text-5xl">
              The Monthly <span className="italic text-gold">Ritual</span>
            </h3>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-stone">
              Membership at {salon.name} is our love letter to regulars: standing rituals, member pricing, and first access to seasonal collections. Pause or cancel any time.
            </p>
          </Reveal>
          <div className="grid gap-4 md:grid-cols-3">
            {MEMBERSHIPS.map((m, i) => (
              <Reveal key={m.id} delay={i * 0.08}>
                <div className={cn('relative flex h-full flex-col rounded-[24px] border p-7', m.featured ? 'border-gold bg-alabaster shadow-[0_30px_60px_-30px_rgba(197,160,89,.5)]' : 'border-hairline bg-alabaster/60')}>
                  {m.featured && <span className="absolute -top-3 left-7 rounded-full bg-gold px-3 py-1 text-[10px] uppercase tracking-[0.16em] text-espresso">Most loved</span>}
                  <p className="font-serif text-2xl">{m.name}</p>
                  <p className="mt-3">
                    <span className="font-serif text-5xl">{money(m.price)}</span>
                    <span className="text-sm text-stone"> / month</span>
                  </p>
                  <ul className="mt-6 space-y-2.5 text-sm text-stone">
                    {m.perks.map((p) => (
                      <li key={p} className="flex gap-2">
                        <Check size={14} strokeWidth={1.5} className="mt-0.5 shrink-0 text-gold" /> {p}
                      </li>
                    ))}
                  </ul>
                  <button onClick={() => toast({ title: `${m.name} — request received`, body: `A ${salon.name} concierge will reach out to activate your membership.`, tone: 'gold' })} className={cn('btn-pill mt-8 w-full', m.featured ? 'btn-dark' : 'btn-outline')}>
                    Join {m.name.split(' ')[0]}
                  </button>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

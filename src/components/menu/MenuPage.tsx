import { CalendarClock, CalendarPlus, MapPin, Pencil, Phone } from 'lucide-react'
import type { Service } from '../../data/salonData'
import { goSection } from '../../lib/route'
import { hourLabel, HOURS, minutesLabel, money, telHref } from '../../lib/utils'
import { useCurrentUser } from '../../store/useAuthStore'
import { useBookingStore } from '../../store/useBookingStore'
import { useCatalogStore } from '../../store/useCatalogStore'
import { useSalon } from '../../store/useDemoStore'

/** Opening hours with identical neighbouring days merged: "Mon–Wed: 9 AM – 7 PM". */
const hourRows = () => {
  const week = [...HOURS.slice(1), HOURS[0]] // Monday first
  const rows: { from: string; to: string; time: string }[] = []
  for (const h of week) {
    const time = `${hourLabel(h.open)} – ${hourLabel(h.close)}`
    const last = rows[rows.length - 1]
    if (last?.time === time) last.to = h.day.slice(0, 3)
    else rows.push({ from: h.day.slice(0, 3), to: h.day.slice(0, 3), time })
  }
  return rows.map((r) => ({ days: r.from === r.to ? r.from : `${r.from}–${r.to}`, time: r.time }))
}

const Diamond = () => <span aria-hidden className="mr-2 text-[0.6em] text-[#D9A37F]">❖</span>

const COPPER = 'bg-gradient-to-r from-[#8F5F42] via-[#E0AC87] to-[#8F5F42] text-espresso'

/** Faint palm frond for the sheet corners. */
function Frond({ className }: { className: string }) {
  return (
    <svg aria-hidden viewBox="0 0 120 120" className={`pointer-events-none absolute h-32 w-32 text-[#D9A37F] opacity-[0.13] sm:h-44 sm:w-44 ${className}`} fill="currentColor">
      {[0, 14, 28, 42, 56, 70, 84].map((r) => (
        <path key={r} transform={`rotate(${r} 4 4)`} d="M4 4 Q70 -4 112 8 Q68 14 4 4Z" />
      ))}
    </svg>
  )
}

/** A name … price line with dotted leaders. */
function Line({ s, onBook }: { s: Service; onBook: (s: Service) => void }) {
  return (
    <li>
      <button onClick={() => onBook(s)} className="flex w-full items-baseline gap-2 py-1.5 text-left hover:text-gold">
        <span><Diamond />{s.name}</span>
        <span aria-hidden className="min-w-4 flex-1 border-b border-dotted border-[#F3E9E0]/30" />
        <span className="shrink-0">{money(s.price)}</span>
      </button>
    </li>
  )
}

/** The whole service menu on one page: one framed dark "price sheet" per category, each real text. */
export function MenuPage() {
  const salon = useSalon()
  const { categories, services } = useCatalogStore()
  const openDrawer = useBookingStore((s) => s.openDrawer)
  const isOwner = useCurrentUser()?.role === 'owner'
  const sheets = categories.map((c) => ({ ...c, items: services.filter((s) => s.category === c.id) })).filter((c) => c.items.length)
  const book = (s: Service) => openDrawer({ serviceIds: [s.id] })

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FBF5F1] via-[#F3E2DC] to-[#EAD2CB] pb-28">
      <div className="mx-auto max-w-[900px] px-3 pt-10 sm:px-8 sm:pt-16">
        <h1 className="display text-center text-[clamp(2.6rem,8vw,4.4rem)]">
          Our <span className="italic text-gold">menu</span>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-center text-sm leading-relaxed text-stone">
          Browse our full service menu below. Call{' '}
          <a href={telHref(salon.phone)} className="whitespace-nowrap font-semibold text-[#8F5F42] underline">{salon.phone}</a> or tap any service to book it.
        </p>
        {isOwner && (
          <button onClick={() => goSection('services')} className="btn-pill btn-outline mx-auto mt-4 flex">
            <Pencil size={13} strokeWidth={1.25} /> Edit menu
          </button>
        )}
        <div className="no-scrollbar -mx-3 mt-6 flex gap-2 overflow-x-auto px-3 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
          {sheets.map((c) => (
            <button key={c.id} onClick={() => goSection(`menu-${c.id}`)} className="shrink-0 rounded-full border border-[#8F5F42]/30 bg-alabaster/70 px-4 py-2 text-[11px] uppercase tracking-[0.12em] hover:border-[#8F5F42]">
              {c.label}
            </button>
          ))}
        </div>

        {sheets.map((c, i) => {
          const main = c.items.filter((s) => !s.addOn)
          const addOns = c.items.filter((s) => s.addOn)
          return (
            <section key={c.id} id={`menu-${c.id}`} className="mt-8 scroll-mt-36 rounded-[22px] border border-[#8F5F42]/15 bg-alabaster/80 p-2 shadow-[0_30px_60px_-35px_rgba(80,40,30,.6)] sm:p-3">
              <div className="relative overflow-hidden rounded-2xl bg-[#110F0E] px-4 py-6 text-[#F3E9E0] sm:px-9 sm:py-9">
                <Frond className="left-0 top-0" />
                <Frond className="bottom-0 right-0 rotate-180" />
                <div className="relative">
                  {i === 0 && (
                    <header className="mb-7 rounded-2xl bg-white/[0.06] p-4 text-sm sm:p-5">
                      <p className="text-center font-serif text-4xl text-[#E3CFA4]">{salon.name}</p>
                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <div className="flex gap-3">
                          <CalendarClock size={17} strokeWidth={1.25} className="mt-0.5 shrink-0 text-[#D9A37F]" />
                          <dl className="grid flex-1 grid-cols-[auto_1fr] content-start gap-x-3">
                            {hourRows().map((r) => (
                              <div key={r.days} className="contents">
                                <dt>{r.days}</dt>
                                <dd className="text-[#F3E9E0]/75">{r.time}</dd>
                              </div>
                            ))}
                          </dl>
                        </div>
                        <div className="space-y-2">
                          <a href={telHref(salon.phone)} className="flex gap-3 hover:text-gold">
                            <Phone size={17} strokeWidth={1.25} className="shrink-0 text-[#D9A37F]" /> {salon.phone}
                          </a>
                          <p className="flex gap-3">
                            <MapPin size={17} strokeWidth={1.25} className="shrink-0 text-[#D9A37F]" /> {salon.address}
                          </p>
                        </div>
                      </div>
                    </header>
                  )}

                  <h2 className="text-center font-serif text-[1.7rem] uppercase leading-tight tracking-[0.08em] text-[#D9A37F] sm:text-4xl">{c.label}</h2>

                  {main.length > 0 && addOns.length > 0 && (
                    <>
                      <h3 className={`mt-4 py-1.5 text-center font-serif text-xl font-semibold ${COPPER}`}>Add-Ons</h3>
                      <ul className="mt-2 grid gap-x-8 text-sm sm:grid-cols-2">
                        {addOns.map((s) => <Line key={s.id} s={s} onBook={book} />)}
                      </ul>
                    </>
                  )}

                  {main.map((s) => (
                    <article key={s.id} className="mt-6">
                      <button onClick={() => book(s)} className="flex w-full items-baseline justify-between gap-4 text-left font-serif text-[1.3rem] uppercase leading-tight text-[#D9A37F] hover:text-gold sm:text-2xl">
                        <span>{s.name}</span>
                        <span className="shrink-0">{money(s.price)}</span>
                      </button>
                      <p className="mt-1 text-sm italic leading-relaxed text-[#F3E9E0]/85">{s.description}</p>
                      <ul className="mt-2 grid gap-x-8 text-[13px] sm:grid-cols-2">
                        {s.products.map((p) => (
                          <li key={p}><Diamond />{p}</li>
                        ))}
                      </ul>
                      <p className="mt-1 text-[13px]"><strong>Service time:</strong> {minutesLabel(s.minutes)}</p>
                    </article>
                  ))}

                  {main.length === 0 && (
                    <ul className="mt-5 grid gap-x-8 text-sm sm:grid-cols-2">
                      {addOns.map((s) => <Line key={s.id} s={s} onBook={book} />)}
                    </ul>
                  )}

                  <p className={`mt-8 rounded-full px-4 py-2 text-center text-[11px] font-semibold leading-relaxed ${COPPER}`}>
                    {salon.address} · {salon.phone}
                  </p>
                </div>
              </div>
            </section>
          )
        })}
      </div>
      <button onClick={() => openDrawer()} className="btn-pill btn-dark !fixed bottom-4 right-4 z-40 shadow-2xl">
        <CalendarPlus size={16} strokeWidth={1.25} /> Book
      </button>
    </div>
  )
}

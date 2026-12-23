import { Cake, Gift, Ticket } from 'lucide-react'
import { useState } from 'react'
import { useAuthStore, useCurrentUser } from '../../store/useAuthStore'
import { useSalon } from '../../store/useDemoStore'
import { useVisitStore } from '../../store/useVisitStore'
import { ClientForm } from './AuthPage'

const PERKS = [
  { icon: Ticket, text: 'Coupons and vouchers, saved to your account' },
  { icon: Cake, text: 'A birthday discount in the future' },
  { icon: Gift, text: 'First word on holiday events and specials' },
]

/** Shown to QR-code visitors over the menu. Joining is optional. */
export function JoinPrompt() {
  const salon = useSalon()
  const user = useCurrentUser()
  const { fromQr, skipped, skip } = useVisitStore()
  const setAuthOpen = useAuthStore((s) => s.setAuthOpen)
  const [joining, setJoining] = useState(false)
  if (!fromQr || skipped || user) return null

  return (
    <div className="fixed inset-0 z-[340] overflow-y-auto bg-espresso/80 backdrop-blur-md" data-lenis-prevent role="dialog" aria-modal aria-label="Join our family">
      <div className="flex min-h-full items-end justify-center sm:items-center sm:p-6">
        <div className="w-full max-w-[520px] rounded-t-[28px] bg-alabaster p-6 sm:rounded-[28px] sm:p-9">
          <p className="eyebrow text-gold">Welcome to {salon.name}</p>
          <h2 className="display mt-3 text-[2.6rem]">
            You’re part of <span className="italic text-gold">our family</span>
          </h2>
          {joining ? (
            <ClientForm />
          ) : (
            <>
              <p className="mt-3 text-sm leading-relaxed text-stone">Create a free account and we can treat you like family.</p>
              <ul className="mt-5 space-y-3">
                {PERKS.map((p) => (
                  <li key={p.text} className="flex items-center gap-3 text-sm">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold">
                      <p.icon size={16} strokeWidth={1.25} />
                    </span>
                    {p.text}
                  </li>
                ))}
              </ul>
              <button onClick={() => setJoining(true)} className="btn-pill btn-dark mt-7 w-full">Create my account</button>
            </>
          )}
          <button onClick={skip} className="btn-pill btn-outline mt-3 w-full">No thanks, just show the menu</button>
          <button onClick={() => setAuthOpen(true)} className="mt-4 w-full text-center text-xs text-stone underline">
            I already have an account
          </button>
        </div>
      </div>
    </div>
  )
}

import { zodResolver } from '@hookform/resolvers/zod'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Store, User as UserIcon, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { cn, formatPhone } from '../../lib/utils'
import { useAuthStore, useCurrentUser, type SignUpData, type User } from '../../store/useAuthStore'
import { useDemoStore } from '../../store/useDemoStore'
import { toast } from '../../store/useUIStore'

const today = () => new Date().toISOString().slice(0, 10)
const phone = z.string().regex(/^\(\d{3}\) \d{3}-\d{4}$/, 'Enter a 10-digit phone number')
const email = z.string().trim().email('Enter a valid email')
const birthday = z.string().min(1, 'Choose your birthday').refine((v) => v <= today(), 'Birthday can’t be in the future')
const password = z.string().min(8, 'At least 8 characters')

const loginSchema = z.object({ email, password: z.string().min(1, 'Enter your password') })
const clientSchema = z.object({ name: z.string().trim().min(2, 'Enter your name'), email, birthday, phone, password })
const ownerSchema = z.object({
  shopName: z.string().trim().min(2, 'Enter the shop name').max(40),
  address: z.string().trim().min(8, 'Enter the full street address'),
  phone,
  email,
  birthday,
  password,
})

/** "123 Ave, Suite 2, Warner Robins, GA 31088" → "Warner Robins, GA" (null if it can't be parsed). */
const cityStateFrom = (address: string) => {
  const m = address.match(/,\s*([^,]+),\s*([A-Za-z]{2})\b[^,]*$/)
  return m ? `${m[1].trim()}, ${m[2].toUpperCase()}` : null
}

/** When an owner signs in, their shop becomes the branded salon for the site. */
const brandFromOwner = (u: User) => {
  if (u.role !== 'owner' || !u.shopName || !u.address) return
  const cityState = cityStateFrom(u.address)
  if (cityState) useDemoStore.getState().setSalon({ name: u.shopName, cityState, address: u.address, phone: u.phone })
}

const welcome = (u: User) => {
  brandFromOwner(u)
  window.scrollTo({ top: 0 })
  toast({ title: `Welcome, ${u.role === 'owner' ? u.shopName : u.name.split(' ')[0]}`, body: u.role === 'owner' ? 'Owner tools are in your profile menu.' : 'Vouchers and updates will appear under the bell.', tone: 'gold' })
}

const DEMO = {
  owner: { role: 'owner', shopName: 'Nail Expression & Spa', address: '123 Luxury Ave, Suite 200, Warner Robins, GA 31088', phone: '(478) 555-0199', email: 'owner@demo.com', birthday: '1988-04-12', password: 'demo1234' },
  client: { role: 'client', name: 'Mia Laurent', email: 'client@demo.com', birthday: '1994-09-03', phone: '(478) 555-0142', password: 'demo1234' },
} satisfies Record<string, SignUpData>

export function AuthPage() {
  const user = useCurrentUser()
  const { signUp, logIn, authOpen, setAuthOpen } = useAuthStore()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [role, setRole] = useState<'client' | 'owner'>('client')
  if (user || !authOpen) return null

  const demo = async (r: 'owner' | 'client') => {
    const d = DEMO[r]
    const res = (await logIn(d.email, d.password)).ok ? await logIn(d.email, d.password) : await signUp(d)
    if (res.ok) welcome(res.user)
  }

  return (
    <div className="fixed inset-0 z-[350] overflow-y-auto bg-espresso" data-lenis-prevent role="dialog" aria-modal aria-label="Log in or sign up">
      <div className="pointer-events-none absolute -left-40 top-10 h-[420px] w-[420px] rounded-full bg-gold/25 blur-[120px]" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-[380px] w-[380px] rounded-full bg-blush/30 blur-[120px]" />
      <div className="relative flex min-h-full items-center justify-center p-3 sm:p-6">
        <div className="grid w-full max-w-[980px] overflow-hidden rounded-[28px] border border-white/15 bg-alabaster shadow-[0_40px_120px_-20px_rgba(0,0,0,.6)] md:grid-cols-[0.85fr_1.15fr]">
          <div className="relative flex flex-col justify-between gap-3 overflow-hidden bg-espresso p-6 text-alabaster md:p-10">
            <div className="grain absolute inset-0" />
            <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full border border-gold/20" />
            <div className="absolute -bottom-10 -right-10 h-44 w-44 rounded-full border border-gold/30" />
            <p className="eyebrow relative text-gold">Nail Atelier</p>
            <div className="relative">
              <p className="display text-3xl leading-[1.05] md:text-5xl">
                Sculpted artistry, <span className="italic text-gold">your account.</span>
              </p>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-alabaster/70 md:mt-5 md:max-w-xs">
                Guests collect vouchers and news from their favourite salon. Owners design discounts and send them to every client in one tap.
              </p>
            </div>
            <div className="relative hidden space-y-2 text-xs text-alabaster/50 md:block">
              <p className="eyebrow text-alabaster/40">Presenter shortcuts</p>
              <div className="flex gap-2">
                <button onClick={() => demo('owner')} className="rounded-full border border-white/20 px-3 py-1.5 text-alabaster/80 transition hover:border-gold hover:text-gold">Try as Owner</button>
                <button onClick={() => demo('client')} className="rounded-full border border-white/20 px-3 py-1.5 text-alabaster/80 transition hover:border-gold hover:text-gold">Try as Client</button>
              </div>
            </div>
          </div>

          <div className="relative p-6 sm:p-10">
            <button onClick={() => setAuthOpen(false)} aria-label="Close" className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-hairline transition hover:bg-espresso hover:text-alabaster">
              <X size={16} strokeWidth={1.25} />
            </button>
            <div className="inline-flex rounded-full border border-hairline p-1 text-[11px] uppercase tracking-[0.16em]">
              {(['login', 'signup'] as const).map((m) => (
                <button key={m} onClick={() => setMode(m)} className={cn('rounded-full px-5 py-2 transition', mode === m ? 'bg-espresso text-alabaster' : 'text-stone hover:text-ink')}>
                  {m === 'login' ? 'Log in' : 'Sign up'}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div key={mode + role} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
                {mode === 'login' ? (
                  <>
                    <h2 className="display mt-6 text-5xl">
                      Welcome <span className="italic text-gold">back</span>
                    </h2>
                    <LoginForm />
                  </>
                ) : (
                  <>
                    <h2 className="display mt-6 text-5xl">
                      Create your <span className="italic text-gold">account</span>
                    </h2>
                    <p className="mt-3 text-sm text-stone">I am signing up as…</p>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <RoleCard active={role === 'client'} onClick={() => setRole('client')} icon={<UserIcon size={18} strokeWidth={1.25} />} title="Client" body="Book visits, get vouchers" />
                      <RoleCard active={role === 'owner'} onClick={() => setRole('owner')} icon={<Store size={18} strokeWidth={1.25} />} title="Salon Owner" body="Create & send discounts" />
                    </div>
                    {role === 'client' ? <ClientForm /> : <OwnerForm />}
                  </>
                )}
              </motion.div>
            </AnimatePresence>
            {/* the dark side panel is hidden on phones, so the presenter shortcuts repeat here */}
            <div className="mt-7 flex flex-wrap items-center gap-2 border-t border-hairline pt-4 text-xs text-stone md:hidden">
              <span>Demo:</span>
              <button onClick={() => demo('owner')} className="rounded-full border border-hairline px-3 py-1.5">Try as Owner</button>
              <button onClick={() => demo('client')} className="rounded-full border border-hairline px-3 py-1.5">Try as Client</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function RoleCard({ active, onClick, icon, title, body }: { active: boolean; onClick: () => void; icon: ReactNode; title: string; body: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} className={cn('rounded-2xl border p-4 text-left transition', active ? 'border-gold bg-gold/10' : 'border-hairline hover:border-ink/40')}>
      <span className="text-gold">{icon}</span>
      <p className="mt-2 font-serif text-xl">{title}</p>
      <p className="text-xs text-stone">{body}</p>
    </button>
  )
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="eyebrow text-stone">{label}</span>
      {children}
      {error && <span className="mt-1.5 block text-xs text-[#A2484F]">{error}</span>}
    </label>
  )
}

function LoginForm() {
  const logIn = useAuthStore((s) => s.logIn)
  const [err, setErr] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof loginSchema>>({ resolver: zodResolver(loginSchema) })
  return (
    <form
      className="mt-6 grid gap-5"
      onSubmit={handleSubmit(async (d) => {
        const r = await logIn(d.email, d.password)
        if (r.ok) welcome(r.user)
        else setErr(r.error)
      })}
    >
      <Field label="Email" error={errors.email?.message}>
        <input className="lux-input" type="email" autoComplete="email" placeholder="you@example.com" {...register('email')} />
      </Field>
      <Field label="Password" error={errors.password?.message}>
        <input className="lux-input" type="password" autoComplete="current-password" {...register('password')} />
      </Field>
      {err && <p className="text-sm text-[#A2484F]">{err}</p>}
      <button type="submit" className="btn-pill btn-dark" disabled={isSubmitting}>
        Log in <ArrowRight size={15} strokeWidth={1.25} />
      </button>
    </form>
  )
}

function PhoneInput({ reg }: { reg: ReturnType<ReturnType<typeof useForm<{ phone: string }>>['register']> }) {
  return (
    <input
      className="lux-input"
      placeholder="(478) 555-0199"
      inputMode="tel"
      autoComplete="tel"
      {...reg}
      onChange={(e) => {
        e.target.value = formatPhone(e.target.value)
        reg.onChange(e)
      }}
    />
  )
}

export function ClientForm() {
  const signUp = useAuthStore((s) => s.signUp)
  const [err, setErr] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof clientSchema>>({ resolver: zodResolver(clientSchema) })
  return (
    <form
      className="mt-6 grid gap-5 sm:grid-cols-2"
      onSubmit={handleSubmit(async (d) => {
        const r = await signUp({ role: 'client', ...d })
        if (r.ok) welcome(r.user)
        else setErr(r.error)
      })}
    >
      <div className="sm:col-span-2">
        <Field label="Full name" error={errors.name?.message}>
          <input className="lux-input" autoComplete="name" placeholder="Mia Laurent" {...register('name')} />
        </Field>
      </div>
      <Field label="Email" error={errors.email?.message}>
        <input className="lux-input" type="email" autoComplete="email" {...register('email')} />
      </Field>
      <Field label="Phone number" error={errors.phone?.message}>
        <PhoneInput reg={register('phone') as never} />
      </Field>
      <Field label="Birthday" error={errors.birthday?.message}>
        <input className="lux-input" type="date" max={today()} autoComplete="bday" {...register('birthday')} />
      </Field>
      <Field label="Password" error={errors.password?.message}>
        <input className="lux-input" type="password" autoComplete="new-password" {...register('password')} />
      </Field>
      {err && <p className="text-sm text-[#A2484F] sm:col-span-2">{err}</p>}
      <button type="submit" className="btn-pill btn-dark sm:col-span-2" disabled={isSubmitting}>
        Create client account <ArrowRight size={15} strokeWidth={1.25} />
      </button>
    </form>
  )
}

function OwnerForm() {
  const signUp = useAuthStore((s) => s.signUp)
  const [err, setErr] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof ownerSchema>>({ resolver: zodResolver(ownerSchema) })
  return (
    <form
      className="mt-6 grid gap-5 sm:grid-cols-2"
      onSubmit={handleSubmit(async (d) => {
        const r = await signUp({ role: 'owner', ...d })
        if (r.ok) welcome(r.user)
        else setErr(r.error)
      })}
    >
      <div className="sm:col-span-2">
        <Field label="Shop name" error={errors.shopName?.message}>
          <input className="lux-input" placeholder="Nail Expression & Spa" {...register('shopName')} />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field label="Shop address" error={errors.address?.message}>
          <input className="lux-input" autoComplete="street-address" placeholder="123 Luxury Ave, Suite 200, Warner Robins, GA 31088" {...register('address')} />
        </Field>
      </div>
      <Field label="Shop phone" error={errors.phone?.message}>
        <PhoneInput reg={register('phone') as never} />
      </Field>
      <Field label="Email" error={errors.email?.message}>
        <input className="lux-input" type="email" autoComplete="email" {...register('email')} />
      </Field>
      <Field label="Owner birthday" error={errors.birthday?.message}>
        <input className="lux-input" type="date" max={today()} autoComplete="bday" {...register('birthday')} />
      </Field>
      <Field label="Password" error={errors.password?.message}>
        <input className="lux-input" type="password" autoComplete="new-password" {...register('password')} />
      </Field>
      {err && <p className="text-sm text-[#A2484F] sm:col-span-2">{err}</p>}
      <button type="submit" className="btn-pill btn-dark sm:col-span-2" disabled={isSubmitting}>
        Create owner account <ArrowRight size={15} strokeWidth={1.25} />
      </button>
    </form>
  )
}

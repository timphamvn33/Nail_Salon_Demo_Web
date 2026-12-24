import { zodResolver } from '@hookform/resolvers/zod'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Building2, MapPin, Phone, Sparkles, Wand2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { formatPhone, salonEmail } from '../../lib/utils'
import { SAMPLE_PRESET, useDemoStore, type SalonInfo } from '../../store/useDemoStore'
import { toast } from '../../store/useUIStore'

const schema = z.object({
  name: z.string().trim().min(2, 'Please enter the salon name').max(40, 'Keep it under 40 characters'),
  cityState: z.string().trim().regex(/^[^,]+,\s*[A-Za-z .]{2,}$/, 'Use the format “City, ST”'),
  address: z.string().trim().min(8, 'Please enter the full street address'),
  phone: z.string().regex(/^\(\d{3}\) \d{3}-\d{4}$/, 'Enter a 10-digit phone number'),
})

export function DemoSetupModal() {
  const { salon, modalOpen, setSalon, closeModal, recent, removeRecent } = useDemoStore()
  const gate = !salon
  const open = gate || modalOpen
  const [launching, setLaunching] = useState(false)

  const { register, handleSubmit, setValue, reset, watch, formState: { errors } } = useForm<SalonInfo>({
    resolver: zodResolver(schema),
    defaultValues: salon ?? { name: '', cityState: '', address: '', phone: '' },
  })

  useEffect(() => {
    if (modalOpen && salon) reset(salon)
  }, [modalOpen, salon, reset])

  useEffect(() => {
    if (!open) return
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis
    lenis?.stop()
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
      lenis?.start()
    }
  }, [open])

  const nameVal = watch('name')

  const launch = (data: SalonInfo) => {
    setLaunching(true)
    setTimeout(() => {
      setSalon({ ...data, name: data.name.trim(), cityState: data.cityState.trim(), address: data.address.trim() })
      setLaunching(false)
      window.scrollTo({ top: 0 })
      toast({ title: `Welcome to ${data.name.trim()}`, body: 'Your bespoke demo is live — every detail is now personalized.', tone: 'gold' })
    }, 650)
  }

  const fill = (p: SalonInfo) => {
    ;(Object.keys(p) as (keyof SalonInfo)[]).forEach((k) => setValue(k, p[k], { shouldValidate: true }))
  }

  const phoneReg = register('phone')

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[300] flex items-center justify-center overflow-y-auto p-3 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } }}
          role="dialog"
          aria-modal
          aria-label="Personalize your salon demo"
          data-lenis-prevent
        >
          <div className={`absolute inset-0 ${gate ? 'bg-espresso/75' : 'bg-espresso/55'} backdrop-blur-xl`} onClick={gate ? undefined : closeModal} />
          {/* ambient glows */}
          <div className="pointer-events-none absolute -left-40 top-10 h-[420px] w-[420px] rounded-full bg-gold/25 blur-[120px]" />
          <div className="pointer-events-none absolute -right-32 bottom-0 h-[380px] w-[380px] rounded-full bg-blush/30 blur-[120px]" />

          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -30, scale: 1.02 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="relative my-auto grid w-full max-w-[980px] overflow-hidden rounded-[28px] border border-white/15 bg-alabaster/[0.92] shadow-[0_40px_120px_-20px_rgba(0,0,0,.6)] backdrop-blur-2xl md:grid-cols-[0.9fr_1.1fr]"
          >
            {!gate && (
              <button onClick={closeModal} aria-label="Close" className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-hairline transition hover:bg-espresso hover:text-alabaster">
                <X size={15} strokeWidth={1.25} />
              </button>
            )}

            {/* Left — live brand preview */}
            <div className="relative hidden flex-col justify-between overflow-hidden bg-espresso p-10 text-alabaster md:flex">
              <div className="grain absolute inset-0" />
              <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full border border-gold/20" />
              <div className="absolute -bottom-10 -right-10 h-44 w-44 rounded-full border border-gold/30" />
              <div className="relative">
                <p className="eyebrow text-gold">Client Presentation</p>
                <p className="mt-2 text-xs text-alabaster/50">White-label salon experience</p>
              </div>
              <div className="relative">
                <svg viewBox="0 0 120 180" className="mx-auto mb-8 h-44 w-auto">
                  <defs>
                    <linearGradient id="g-glass" x1="0" x2="1">
                      <stop offset="0" stopColor="#ffffff" stopOpacity=".05" />
                      <stop offset=".5" stopColor="#ffffff" stopOpacity=".18" />
                      <stop offset="1" stopColor="#ffffff" stopOpacity=".04" />
                    </linearGradient>
                    <linearGradient id="g-gold" x1="0" x2="1">
                      <stop offset="0" stopColor="#9C7A3A" />
                      <stop offset=".5" stopColor="#F0D79A" />
                      <stop offset="1" stopColor="#A9843F" />
                    </linearGradient>
                  </defs>
                  <rect x="44" y="4" width="32" height="54" rx="4" fill="#0f0e0d" stroke="#2a2725" />
                  <rect x="40" y="56" width="40" height="10" rx="2" fill="url(#g-gold)" />
                  <rect x="18" y="66" width="84" height="108" rx="14" fill="#D8B4B8" fillOpacity=".55" />
                  <rect x="18" y="66" width="84" height="108" rx="14" fill="url(#g-glass)" stroke="#ffffff" strokeOpacity=".25" />
                  <rect x="18" y="156" width="84" height="18" rx="8" fill="#ffffff" fillOpacity=".12" />
                  <line x1="30" y1="98" x2="90" y2="98" stroke="#C5A059" strokeWidth=".6" />
                  <line x1="30" y1="134" x2="90" y2="134" stroke="#C5A059" strokeWidth=".6" />
                </svg>
                <p className="eyebrow text-center text-alabaster/50">Your brand, live on the bottle</p>
                <p className="display mt-3 text-center text-4xl italic text-gold">{nameVal?.trim() || 'Your Salon'}</p>
              </div>
              <p className="relative text-xs leading-relaxed text-alabaster/50">
                Every headline, label, receipt, map and calendar invite on the site adapts instantly to the details you enter here.
              </p>
            </div>

            {/* Right — form */}
            <form onSubmit={handleSubmit(launch)} className="relative p-7 sm:p-10">
              <div className="flex items-center gap-2 text-gold">
                <Sparkles size={15} strokeWidth={1.25} />
                <span className="eyebrow">Demo Setup</span>
              </div>
              <h2 className="display mt-4 text-[2.6rem] sm:text-5xl">
                Personalize your <span className="italic text-gold">salon</span> demo
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-stone">
                Enter the client’s details to brand the entire experience — from the 3D polish bottle to booking confirmations.
              </p>

              <div className="mt-8 grid gap-6">
                <Field icon={<Building2 size={15} strokeWidth={1.25} />} label="Salon Name" error={errors.name?.message}>
                  <input className="lux-input" placeholder="e.g. Nail Expression & Spa" autoComplete="off" {...register('name')} />
                </Field>
                <div className="grid gap-6 sm:grid-cols-2">
                  <Field icon={<MapPin size={15} strokeWidth={1.25} />} label="City & State" error={errors.cityState?.message}>
                    <input className="lux-input" placeholder="e.g. Warner Robins, GA" autoComplete="off" {...register('cityState')} />
                  </Field>
                  <Field icon={<Phone size={15} strokeWidth={1.25} />} label="Phone Number" error={errors.phone?.message}>
                    <input
                      className="lux-input"
                      placeholder="(478) 555-0199"
                      inputMode="tel"
                      autoComplete="off"
                      {...phoneReg}
                      onChange={(e) => {
                        e.target.value = formatPhone(e.target.value)
                        phoneReg.onChange(e)
                      }}
                    />
                  </Field>
                </div>
                <Field icon={<MapPin size={15} strokeWidth={1.25} />} label="Full Street Address" error={errors.address?.message}>
                  <input className="lux-input" placeholder="e.g. 123 Luxury Ave, Suite 200, Warner Robins, GA 31088" autoComplete="off" {...register('address')} />
                </Field>
              </div>

              {nameVal?.trim() && (
                <p className="mt-5 text-xs text-stone">
                  Salon email will be <span className="text-ink">{salonEmail(nameVal)}</span>
                </p>
              )}

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <button type="submit" className="btn-pill btn-dark flex-1" disabled={launching}>
                  {launching ? 'Preparing your atelier…' : 'Launch Custom Demo'}
                  {!launching && <ArrowRight size={15} strokeWidth={1.25} />}
                </button>
                <button type="button" onClick={() => fill(SAMPLE_PRESET)} className="btn-pill btn-outline">
                  <Wand2 size={14} strokeWidth={1.25} /> Use Sample Preset
                </button>
              </div>

              {recent.length > 0 && (
                <div className="mt-8 border-t border-hairline pt-5">
                  <p className="eyebrow text-stone">Recent clients · one-tap switch</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {recent.map((r) => (
                      <span key={r.name} className="group inline-flex items-center gap-1 rounded-full border border-hairline bg-silk/70 py-1 pl-3 pr-1 text-xs">
                        <button type="button" onClick={() => fill(r)} className="hover:text-gold">
                          {r.name} <span className="text-stone">· {r.cityState}</span>
                        </button>
                        <button type="button" onClick={() => removeRecent(r.name)} aria-label={`Remove ${r.name}`} className="flex h-5 w-5 items-center justify-center rounded-full text-stone hover:bg-espresso hover:text-alabaster">
                          <X size={10} strokeWidth={1.5} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Field({ label, icon, error, children }: { label: string; icon: React.ReactNode; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="eyebrow flex items-center gap-2 text-stone">
        <span className="text-gold">{icon}</span>
        {label}
      </span>
      {children}
      <AnimatePresence>
        {error && (
          <motion.span initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-1.5 block text-xs text-[#A2484F]">
            {error}
          </motion.span>
        )}
      </AnimatePresence>
    </label>
  )
}

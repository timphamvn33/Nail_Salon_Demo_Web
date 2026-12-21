import { zodResolver } from '@hookform/resolvers/zod'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Check, Minus, Plus, ShoppingBag, Store, Trash2, Truck, X } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { PRODUCTS } from '../../data/salonData'
import { cn, img, money } from '../../lib/utils'
import { useCartStore } from '../../store/useCartStore'
import { useSalon } from '../../store/useDemoStore'
import { toast } from '../../store/useUIStore'
import { Drawer } from '../ui/Overlay'
import { SafeImage } from '../ui/SafeImage'

const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your name'),
  email: z.string().trim().email('Enter a valid email'),
  address: z.string().optional(),
})
type CheckoutForm = z.infer<typeof schema>

export function CartDrawer() {
  const { lines, open, setOpen, setQty, remove, clear } = useCartStore()
  const salon = useSalon()
  const [stage, setStage] = useState<'bag' | 'checkout' | 'done'>('bag')
  const [method, setMethod] = useState<'pickup' | 'ship'>('pickup')
  const [order, setOrder] = useState<{ ref: string; total: number; email: string } | null>(null)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<CheckoutForm>({ resolver: zodResolver(schema) })

  const items = lines.map((l) => ({ ...l, p: PRODUCTS.find((p) => p.id === l.id)! })).filter((x) => x.p)
  const subtotal = items.reduce((n, i) => n + i.p.price * i.qty, 0)
  const shipping = method === 'ship' && subtotal < 75 && subtotal > 0 ? 8 : 0
  const tax = Math.round(subtotal * 0.07 * 100) / 100
  const total = subtotal + shipping + tax

  const close = () => {
    setOpen(false)
    if (stage === 'done') setTimeout(() => setStage('bag'), 600)
  }

  const place = async (d: CheckoutForm) => {
    if (method === 'ship' && (!d.address || d.address.trim().length < 6)) {
      toast({ title: 'Shipping address needed', body: 'Add an address or choose in-studio pickup.' })
      return
    }
    await new Promise((r) => setTimeout(r, 900))
    setOrder({ ref: `BTQ-${Math.random().toString(36).slice(2, 7).toUpperCase()}`, total, email: d.email })
    clear()
    setStage('done')
    toast({ title: 'Order placed', body: `Receipt sent to ${d.email}`, tone: 'gold' })
  }

  return (
    <Drawer open={open} onClose={close} label="Shopping bag">
      <div className="flex items-center justify-between border-b border-hairline px-6 py-6 sm:px-8">
        <div className="flex items-center gap-3">
          {stage === 'checkout' && (
            <button onClick={() => setStage('bag')} aria-label="Back to bag" className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline">
              <ArrowLeft size={14} strokeWidth={1.25} />
            </button>
          )}
          <div>
            <p className="eyebrow text-gold">{salon.name} Boutique</p>
            <h2 className="display mt-1 text-4xl">{stage === 'bag' ? 'Your Bag' : stage === 'checkout' ? 'Checkout' : 'Thank you'}</h2>
          </div>
        </div>
        <button onClick={close} aria-label="Close bag" className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline transition hover:rotate-90 hover:bg-espresso hover:text-alabaster">
          <X size={16} strokeWidth={1.25} />
        </button>
      </div>

      <div className="thin-scroll flex-1 overflow-y-auto px-6 py-6 sm:px-8">
        <AnimatePresence mode="wait">
          {stage === 'bag' && (
            <motion.div key="bag" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {items.length === 0 ? (
                <div className="flex flex-col items-center py-20 text-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-silk text-gold">
                    <ShoppingBag size={22} strokeWidth={1.25} />
                  </span>
                  <p className="mt-5 font-serif text-2xl">Your bag is empty</p>
                  <p className="mt-1 text-sm text-stone">Discover cuticle elixirs, press-ons and hand rituals.</p>
                  <button
                    onClick={() => {
                      close()
                      setTimeout(() => document.getElementById('boutique')?.scrollIntoView({ behavior: 'smooth' }), 400)
                    }}
                    className="btn-pill btn-dark mt-6"
                  >
                    Visit the Boutique
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-hairline">
                  <AnimatePresence initial={false}>
                    {items.map(({ p, qty }) => (
                      <motion.li key={p.id} layout exit={{ opacity: 0, x: 40 }} className="flex gap-4 py-4">
                        <SafeImage src={img(p.photo, 240)} alt={p.name} className="h-24 w-20 shrink-0 rounded-xl" eager />
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex justify-between gap-2">
                            <div>
                              <p className="font-serif text-xl leading-tight">{p.name}</p>
                              <p className="text-xs text-stone">{p.subtitle}</p>
                            </div>
                            <button onClick={() => remove(p.id)} aria-label={`Remove ${p.name}`} className="h-8 w-8 shrink-0 text-stone transition hover:text-ink">
                              <Trash2 size={15} strokeWidth={1.25} />
                            </button>
                          </div>
                          <div className="mt-auto flex items-center justify-between pt-2">
                            <div className="flex items-center rounded-full border border-hairline">
                              <button onClick={() => setQty(p.id, qty - 1)} aria-label="Decrease" className="flex h-8 w-8 items-center justify-center"><Minus size={12} strokeWidth={1.25} /></button>
                              <span className="w-6 text-center text-sm">{qty}</span>
                              <button onClick={() => setQty(p.id, qty + 1)} aria-label="Increase" className="flex h-8 w-8 items-center justify-center"><Plus size={12} strokeWidth={1.25} /></button>
                            </div>
                            <p className="font-serif text-lg">{money(p.price * qty)}</p>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </motion.div>
          )}

          {stage === 'checkout' && (
            <motion.form key="co" id="checkout-form" onSubmit={handleSubmit(place)} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="space-y-6" noValidate>
              <div className="grid grid-cols-2 gap-2">
                {([
                  { id: 'pickup', icon: Store, t: 'In-studio pickup', s: 'Free · ready in 2 hrs' },
                  { id: 'ship', icon: Truck, t: 'Ship to me', s: subtotal >= 75 ? 'Free over $75' : '$8 · 2–4 days' },
                ] as const).map((o) => (
                  <button type="button" key={o.id} onClick={() => setMethod(o.id)} className={cn('rounded-2xl border p-4 text-left transition', method === o.id ? 'border-gold bg-gold/10' : 'border-hairline')}>
                    <o.icon size={17} strokeWidth={1.25} className="text-gold" />
                    <p className="mt-2 text-sm">{o.t}</p>
                    <p className="text-[11px] text-stone">{o.s}</p>
                  </button>
                ))}
              </div>
              <div>
                <label className="eyebrow text-stone">Name</label>
                <input className="lux-input" {...register('name')} placeholder="Jane Doe" />
                {errors.name && <p className="mt-1 text-xs text-[#A2484F]">{errors.name.message}</p>}
              </div>
              <div>
                <label className="eyebrow text-stone">Email for receipt</label>
                <input className="lux-input" type="email" {...register('email')} placeholder="jane@email.com" />
                {errors.email && <p className="mt-1 text-xs text-[#A2484F]">{errors.email.message}</p>}
              </div>
              {method === 'ship' ? (
                <div>
                  <label className="eyebrow text-stone">Shipping address</label>
                  <input className="lux-input" {...register('address')} placeholder="Street, city, state, ZIP" />
                </div>
              ) : (
                <p className="rounded-2xl bg-silk p-4 text-sm text-stone">
                  Collect at <span className="text-ink">{salon.address}</span>. We’ll text you when your order is wrapped.
                </p>
              )}
              <p className="rounded-2xl border border-dashed border-ink/20 p-4 text-xs leading-relaxed text-stone">
                Demo checkout — no payment details are collected and no charge is made. In a live site this step connects to the salon’s payment provider.
              </p>
            </motion.form>
          )}

          {stage === 'done' && order && (
            <motion.div key="done" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center py-12 text-center">
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 14 }} className="flex h-16 w-16 items-center justify-center rounded-full bg-gold text-espresso">
                <Check size={26} strokeWidth={1.5} />
              </motion.span>
              <p className="display mt-6 text-4xl">Order {order.ref}</p>
              <p className="mt-2 max-w-xs text-sm text-stone">
                {money(order.total)} · Receipt sent to {order.email}. {method === 'pickup' ? `Ready for pickup at ${salon.name} within 2 hours.` : 'Ships within 1 business day.'}
              </p>
              <button onClick={close} className="btn-pill btn-dark mt-8">Continue Browsing</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {stage !== 'done' && items.length > 0 && (
        <div className="border-t border-hairline bg-silk/60 px-6 py-5 sm:px-8">
          <div className="space-y-1 text-sm">
            <div className="flex justify-between text-stone"><span>Subtotal</span><span>{money(subtotal)}</span></div>
            {stage === 'checkout' && (
              <>
                <div className="flex justify-between text-stone"><span>{method === 'ship' ? 'Shipping' : 'Pickup'}</span><span>{shipping ? money(shipping) : 'Free'}</span></div>
                <div className="flex justify-between text-stone"><span>Est. tax</span><span>{money(tax)}</span></div>
              </>
            )}
            <div className="flex justify-between pt-1 font-serif text-2xl"><span>Total</span><span>{money(stage === 'checkout' ? total : subtotal)}</span></div>
          </div>
          {stage === 'bag' ? (
            <button onClick={() => setStage('checkout')} className="btn-pill btn-dark mt-4 w-full">Checkout</button>
          ) : (
            <button type="submit" form="checkout-form" disabled={isSubmitting} className="btn-pill btn-gold mt-4 w-full">
              {isSubmitting ? 'Placing order…' : `Place Demo Order · ${money(total)}`}
            </button>
          )}
        </div>
      )}
    </Drawer>
  )
}

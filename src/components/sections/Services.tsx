import { AnimatePresence, motion } from 'framer-motion'
import { Check, Clock, Leaf, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { Service, ServiceCategory } from '../../data/salonData'
import { cn, img, minutesLabel, money } from '../../lib/utils'
import { useCurrentUser } from '../../store/useAuthStore'
import { useBookingStore } from '../../store/useBookingStore'
import { useCatalogStore } from '../../store/useCatalogStore'
import { toast } from '../../store/useUIStore'
import { CategoryEditor, ServiceEditor } from '../owner/CatalogEditors'
import { Eyebrow, Reveal, SplitHeading } from '../ui/Reveal'
import { SafeImage } from '../ui/SafeImage'

const tool = 'flex items-center gap-1.5 rounded-full border border-hairline px-3.5 py-2 text-[11px] uppercase tracking-[0.12em] transition hover:border-ink'

export function Services() {
  const [picked, setCat] = useState('')
  const { serviceIds, openDrawer } = useBookingStore()
  const { categories, services, deleteCategory, deleteService, restoreMenu } = useCatalogStore()
  const isOwner = useCurrentUser()?.role === 'owner'
  const [editService, setEditService] = useState<Service | { category: string } | null>(null)
  const [editCategory, setEditCategory] = useState<ServiceCategory | 'new' | null>(null)
  const category = categories.find((c) => c.id === picked) ?? categories[0]
  const cat = category?.id ?? ''
  const items = services.filter((s) => s.category === cat)

  return (
    <section id="services" className="relative bg-silk py-24 sm:py-32">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:items-end">
          <div>
            <Eyebrow>The Menu</Eyebrow>
            <SplitHeading text="Curated rituals, transparently priced." italic={['rituals,']} className="display mt-6 text-[clamp(2.6rem,5.4vw,5rem)]" />
          </div>
          <Reveal delay={0.2}>
            <p className="max-w-lg text-[15px] leading-relaxed text-stone lg:ml-auto">
              Every service begins with a consultation and ends with a warm oil ritual. No hidden fees, no upsells — only HEMA-free gels, 10-free lacquers and tools sterilized in a medical-grade autoclave.
            </p>
          </Reveal>
        </div>

        {/* Tabs */}
        <div className="no-scrollbar -mx-5 mt-14 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
          {categories.map((c) => (
            <button key={c.id} onClick={() => setCat(c.id)} className={cn('relative shrink-0 rounded-full border px-5 py-2.5 text-[12px] uppercase tracking-[0.14em] transition-colors duration-500', cat === c.id ? 'border-espresso text-alabaster' : 'border-hairline text-ink/75 hover:border-ink/40')}>
              {cat === c.id && <motion.span layoutId="svc-tab" className="absolute inset-0 rounded-full bg-espresso" transition={{ type: 'spring', stiffness: 260, damping: 30 }} />}
              <span className="relative">{c.label}</span>
            </button>
          ))}
        </div>

        {isOwner && (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="eyebrow mr-1 text-gold">Owner tools</span>
            {category && (
              <button onClick={() => setEditService({ category: cat })} className={tool}>
                <Plus size={13} strokeWidth={1.25} /> Add service
              </button>
            )}
            <button onClick={() => setEditCategory('new')} className={tool}>
              <Plus size={13} strokeWidth={1.25} /> Add category
            </button>
            {category && (
              <>
                <button onClick={() => setEditCategory(category)} className={tool}>
                  <Pencil size={13} strokeWidth={1.25} /> Edit category
                </button>
                <button onClick={() => window.confirm(`Delete “${category.label}” and its ${items.length} service(s)?`) && deleteCategory(cat)} className={tool}>
                  <Trash2 size={13} strokeWidth={1.25} /> Delete category
                </button>
              </>
            )}
            <button onClick={() => window.confirm('Replace your whole menu with the original sample menu?') && restoreMenu()} className={tool}>
              <RotateCcw size={13} strokeWidth={1.25} /> Restore sample menu
            </button>
          </div>
        )}

        {category && (
        <div className="mt-10 grid gap-8 lg:grid-cols-[0.8fr_1.4fr]">
          {/* Category visual */}
          <div className="relative hidden lg:block">
            <AnimatePresence mode="wait">
              <motion.div key={cat} initial={{ opacity: 0, clipPath: 'inset(8% 8% 8% 8% round 200px 200px 24px 24px)' }} animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 200px 200px 24px 24px)' }} exit={{ opacity: 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} className="sticky top-28 overflow-hidden rounded-t-[200px] rounded-b-3xl">
                <SafeImage key={category.photo.slice(-32)} src={img(category.photo, 900)} alt={category.label} className="aspect-[3/4]" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-espresso/80 to-transparent p-7 pt-24 text-alabaster">
                  <p className="font-serif text-3xl italic">{category.label}</p>
                  <p className="mt-2 text-sm text-alabaster/70">{category.blurb}</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Items */}
          <div>
            <AnimatePresence mode="wait">
              <motion.ul key={cat} initial="hidden" animate="show" exit={{ opacity: 0, transition: { duration: 0.2 } }} variants={{ show: { transition: { staggerChildren: 0.07 } } }} className="divide-y divide-hairline border-y border-hairline">
                {items.map((s) => {
                  const selected = serviceIds.includes(s.id)
                  return (
                    <motion.li key={s.id} variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } } }} className="group grid gap-4 py-7 sm:grid-cols-[1fr_auto] sm:gap-10">
                      <div>
                        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                          <h3 className="font-serif text-[1.75rem] leading-tight transition-colors group-hover:text-gold">{s.name}</h3>
                          <span className="flex items-center gap-1.5 text-xs text-stone">
                            <Clock size={12} strokeWidth={1.25} /> {minutesLabel(s.minutes)}
                          </span>
                        </div>
                        <p className="mt-2 max-w-xl text-sm leading-relaxed text-stone">{s.description}</p>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {s.products.map((p) => (
                            <span key={p} className="inline-flex items-center gap-1 rounded-full bg-alabaster px-2.5 py-1 text-[10.5px] uppercase tracking-[0.1em] text-stone">
                              <Leaf size={10} strokeWidth={1.5} className="text-gold" /> {p}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-5 sm:flex-col sm:items-end sm:justify-center">
                        <p className="font-serif text-3xl">{s.addOn ? '+' : ''}{money(s.price)}</p>
                        {isOwner && (
                          <span className="flex gap-1.5">
                            <button onClick={() => setEditService(s)} aria-label={`Edit ${s.name}`} className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline transition hover:bg-espresso hover:text-alabaster">
                              <Pencil size={14} strokeWidth={1.25} />
                            </button>
                            <button onClick={() => window.confirm(`Delete “${s.name}”?`) && deleteService(s.id)} aria-label={`Delete ${s.name}`} className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline transition hover:bg-espresso hover:text-alabaster">
                              <Trash2 size={14} strokeWidth={1.25} />
                            </button>
                          </span>
                        )}
                        <button
                          onClick={() => {
                            openDrawer({ serviceIds: [s.id] })
                            if (!selected) toast({ title: `${s.name} added`, body: 'Continue in the booking drawer.' })
                          }}
                          className={cn('btn-pill', selected ? 'btn-gold' : 'btn-outline')}
                        >
                          {selected ? <Check size={14} strokeWidth={1.5} /> : <Plus size={14} strokeWidth={1.25} />}
                          {selected ? 'Selected' : 'Select & Book'}
                        </button>
                      </div>
                    </motion.li>
                  )
                })}
              </motion.ul>
            </AnimatePresence>
            {items.length === 0 && <p className="py-6 text-sm text-stone">No services in this category yet.</p>}
            <p className="mt-6 text-xs text-stone">Gratuity is never expected but always appreciated. Please allow 10 minutes for removal of existing product.</p>
          </div>
        </div>
        )}
      </div>
      {isOwner && (
        <>
          <ServiceEditor editing={editService} onClose={() => setEditService(null)} />
          <CategoryEditor editing={editCategory} onClose={() => setEditCategory(null)} onSaved={setCat} />
        </>
      )}
    </section>
  )
}

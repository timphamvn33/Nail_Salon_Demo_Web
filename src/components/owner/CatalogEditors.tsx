import { Save } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { LOOK_CATEGORIES, type Article, type Artist, type Look, type Service, type ServiceCategory } from '../../data/salonData'
import { lookImg } from '../../data/salonData'
import { cn } from '../../lib/utils'
import { newId, useCatalogStore } from '../../store/useCatalogStore'
import { toast } from '../../store/useUIStore'
import { PhotoField, PhotoStudio } from '../studio/PhotoStudio'
import { Modal } from '../ui/Overlay'

const list = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean)
const NOT_BLANK = '.*\\S.*'

function Shell({ open, onClose, label, width, children }: { open: boolean; onClose: () => void; label: string; width: string; children: ReactNode }) {
  return (
    <Modal open={open} onClose={onClose} label={label} className={cn('rounded-[28px]', width)}>
      <div className="p-6 sm:p-10">{children}</div>
    </Modal>
  )
}

function Title({ text, accent }: { text: string; accent: string }) {
  return (
    <>
      <p className="eyebrow text-gold">Owner studio</p>
      <h2 className="display mt-3 text-4xl">
        {text} <span className="italic text-gold">{accent}</span>
      </h2>
    </>
  )
}

function F({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn('block', className)}>
      <span className="eyebrow text-stone">{label}</span>
      {children}
    </label>
  )
}

const SaveButton = ({ label }: { label: string }) => (
  <button type="submit" className="btn-pill btn-dark sm:col-span-2">
    <Save size={14} strokeWidth={1.25} /> {label}
  </button>
)

/* ---------------- services ---------------- */

/** `editing`: a service to change, `{ category }` to add one there, or null when closed. */
export function ServiceEditor({ editing, onClose }: { editing: Service | { category: string } | null; onClose: () => void }) {
  const existing = editing && 'id' in editing ? editing : null
  return (
    <Shell open={!!editing} onClose={onClose} label={existing ? 'Edit service' : 'Add service'} width="max-w-[720px]">
      {editing && <ServiceForm key={existing?.id ?? 'new'} existing={existing} category={editing.category} onClose={onClose} />}
    </Shell>
  )
}

function ServiceForm({ existing, category, onClose }: { existing: Service | null; category: string; onClose: () => void }) {
  const { categories, saveService } = useCatalogStore()
  const [f, setF] = useState({
    name: existing?.name ?? '',
    category,
    price: String(existing?.price ?? ''),
    minutes: String(existing?.minutes ?? 45),
    description: existing?.description ?? '',
    products: existing?.products.join(', ') ?? '',
    addOn: !!existing?.addOn,
  })
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    saveService({ id: existing?.id ?? newId('s'), name: f.name.trim(), category: f.category, price: Number(f.price), minutes: Number(f.minutes), description: f.description.trim(), products: list(f.products), addOn: f.addOn })
    toast({ title: existing ? 'Service updated' : 'Service added', body: f.name.trim(), tone: 'gold' })
    onClose()
  }

  return (
    <form onSubmit={submit}>
      <Title text={existing ? 'Edit this' : 'Add a'} accent="service" />
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <F label="Service name" className="sm:col-span-2">
          <input className="lux-input" required pattern={NOT_BLANK} maxLength={60} value={f.name} onChange={set('name')} />
        </F>
        <F label="Category" className="sm:col-span-2">
          <select className="lux-input" value={f.category} onChange={set('category')}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        </F>
        <F label="Price ($)">
          <input className="lux-input" type="number" required min={0} max={2000} step="0.01" value={f.price} onChange={set('price')} />
        </F>
        <F label="Duration (minutes)">
          <input className="lux-input" type="number" required min={5} max={480} value={f.minutes} onChange={set('minutes')} />
        </F>
        <F label="Description" className="sm:col-span-2">
          <textarea className="lux-input min-h-24 resize-none" maxLength={240} value={f.description} onChange={set('description')} />
        </F>
        <F label="Product callouts (comma separated)" className="sm:col-span-2">
          <input className="lux-input" placeholder="HEMA-Free Gel, Vegan Cuticle Oil" value={f.products} onChange={set('products')} />
        </F>
        <label className="flex items-center gap-2 text-sm text-stone sm:col-span-2">
          <input type="checkbox" checked={f.addOn} onChange={(e) => setF({ ...f, addOn: e.target.checked })} className="accent-[#C5A059]" /> This is an add-on (price shows with a +)
        </label>
        <SaveButton label={existing ? 'Save changes' : 'Add to menu'} />
      </div>
    </form>
  )
}

/* ---------------- categories ---------------- */

export function CategoryEditor({ editing, onClose, onSaved }: { editing: ServiceCategory | 'new' | null; onClose: () => void; onSaved: (id: string) => void }) {
  const existing = editing && editing !== 'new' ? editing : null
  return (
    <Shell open={!!editing} onClose={onClose} label={existing ? 'Edit category' : 'Add category'} width="max-w-[920px]">
      {editing && <CategoryForm key={existing?.id ?? 'new'} existing={existing} onClose={onClose} onSaved={onSaved} />}
    </Shell>
  )
}

function CategoryForm({ existing, onClose, onSaved }: { existing: ServiceCategory | null; onClose: () => void; onSaved: (id: string) => void }) {
  const saveCategory = useCatalogStore((s) => s.saveCategory)
  const [f, setF] = useState({ label: existing?.label ?? '', blurb: existing?.blurb ?? '', photo: existing?.photo ?? '' })
  const [studio, setStudio] = useState<string | null>(null)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!f.photo) return toast({ title: 'Add a picture for this category' })
    const id = existing?.id ?? newId('c')
    saveCategory({ id, label: f.label.trim(), blurb: f.blurb.trim(), photo: f.photo })
    toast({ title: existing ? 'Category updated' : 'Category added', body: f.label.trim(), tone: 'gold' })
    onSaved(id)
    onClose()
  }

  return (
    <>
      {studio && <PhotoStudio src={studio} aspect={3 / 4} onCancel={() => setStudio(null)} onApply={(photo) => { setF((x) => ({ ...x, photo })); setStudio(null) }} />}
      <form onSubmit={submit} className={studio ? 'hidden' : ''}>
        <Title text={existing ? 'Edit this' : 'Add a'} accent="category" />
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <F label="Category name" className="sm:col-span-2">
            <input className="lux-input" required pattern={NOT_BLANK} maxLength={40} value={f.label} onChange={(e) => setF({ ...f, label: e.target.value })} />
          </F>
          <F label="Short line under the picture" className="sm:col-span-2">
            <input className="lux-input" maxLength={120} value={f.blurb} onChange={(e) => setF({ ...f, blurb: e.target.value })} />
          </F>
          <div className="sm:col-span-2">
            <PhotoField value={f.photo} onStudio={setStudio} />
          </div>
          <SaveButton label={existing ? 'Save changes' : 'Add category'} />
        </div>
      </form>
    </>
  )
}

/* ---------------- lookbook ---------------- */

export function LookEditor({ editing, onClose }: { editing: Look | 'new' | null; onClose: () => void }) {
  const existing = editing && editing !== 'new' ? editing : null
  return (
    <Shell open={!!editing} onClose={onClose} label={existing ? 'Edit photo' : 'Add photo'} width="max-w-[920px]">
      {editing && <LookForm key={existing?.id ?? 'new'} existing={existing} onClose={onClose} />}
    </Shell>
  )
}

function LookForm({ existing, onClose }: { existing: Look | null; onClose: () => void }) {
  const { services, artists, saveLook } = useCatalogStore()
  const [f, setF] = useState({
    title: existing?.title ?? '',
    category: existing?.category ?? ('Minimalist' as Look['category']),
    artistId: existing?.artistId ?? artists[0]?.id ?? '',
    shades: existing?.shades.join(', ') ?? '',
    minutes: String(existing?.minutes ?? 60),
    price: String(existing?.price ?? ''),
    tier: existing?.tier ?? 'Signature',
    tall: !!existing?.tall,
    serviceIds: existing?.serviceIds ?? [],
  })
  // the saved picture: an Unsplash id keeps its crop until the owner re-styles or replaces it
  const [photo, setPhoto] = useState({ photo: existing?.photo ?? '', crop: existing?.crop })
  const [studio, setStudio] = useState<string | null>(null)
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })
  const shown = photo.photo && photo.crop ? lookImg({ ...photo } as Look, 1600) : photo.photo

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!photo.photo) return toast({ title: 'Add a picture first' })
    saveLook({
      id: existing?.id ?? newId('l'),
      title: f.title.trim(),
      category: f.category,
      photo: photo.photo,
      crop: photo.crop,
      artistId: f.artistId,
      shades: list(f.shades),
      minutes: Number(f.minutes),
      price: Number(f.price),
      tier: f.tier.trim(),
      tall: f.tall,
      serviceIds: f.serviceIds.filter((id) => services.some((s) => s.id === id)),
    })
    toast({ title: existing ? 'Lookbook updated' : 'Added to the lookbook', body: f.title.trim(), tone: 'gold' })
    onClose()
  }

  return (
    <>
      {studio && <PhotoStudio src={studio} aspect={f.tall ? 3 / 4.4 : 4 / 4.6} onCancel={() => setStudio(null)} onApply={(p) => { setPhoto({ photo: p, crop: undefined }); setStudio(null) }} />}
      <form onSubmit={submit} className={studio ? 'hidden' : ''}>
        <Title text={existing ? 'Edit this' : 'Add to your'} accent={existing ? 'design' : 'lookbook'} />
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <PhotoField value={shown} onStudio={setStudio} />
            <label className="mt-3 flex items-center gap-2 text-sm text-stone">
              <input type="checkbox" checked={f.tall} onChange={(e) => setF({ ...f, tall: e.target.checked })} className="accent-[#C5A059]" /> Tall frame (choose before cropping)
            </label>
          </div>
          <F label="Design name">
            <input className="lux-input" required pattern={NOT_BLANK} maxLength={40} value={f.title} onChange={set('title')} />
          </F>
          <F label="Filter">
            <select className="lux-input" value={f.category} onChange={set('category')}>
              {LOOK_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </F>
          <F label="Artist">
            <select className="lux-input" value={f.artistId} onChange={set('artistId')}>
              <option value="">No artist</option>
              {artists.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          </F>
          <F label="Shades used (comma separated)">
            <input className="lux-input" value={f.shades} onChange={set('shades')} />
          </F>
          <F label="Duration (minutes)">
            <input className="lux-input" type="number" required min={5} max={480} value={f.minutes} onChange={set('minutes')} />
          </F>
          <F label="Price from ($)">
            <input className="lux-input" type="number" required min={0} max={2000} step="0.01" value={f.price} onChange={set('price')} />
          </F>
          <F label="Price tier" className="sm:col-span-2">
            <input className="lux-input" required pattern={NOT_BLANK} maxLength={30} value={f.tier} onChange={set('tier')} />
          </F>
          <fieldset className="sm:col-span-2">
            <legend className="eyebrow text-stone">“Book This Exact Design” adds these services</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {services.map((s) => {
                const on = f.serviceIds.includes(s.id)
                return (
                  <button type="button" key={s.id} aria-pressed={on} onClick={() => setF({ ...f, serviceIds: on ? f.serviceIds.filter((x) => x !== s.id) : [...f.serviceIds, s.id] })} className={cn('rounded-full border px-3 py-1.5 text-xs transition', on ? 'border-espresso bg-espresso text-alabaster' : 'border-hairline hover:border-ink')}>
                    {s.name}
                  </button>
                )
              })}
            </div>
          </fieldset>
          <SaveButton label={existing ? 'Save changes' : 'Add to lookbook'} />
        </div>
      </form>
    </>
  )
}

/* ---------------- artists ---------------- */

export function ArtistEditor({ editing, onClose }: { editing: Artist | 'new' | null; onClose: () => void }) {
  const existing = editing && editing !== 'new' ? editing : null
  return (
    <Shell open={!!editing} onClose={onClose} label={existing ? 'Edit artist' : 'Add artist'} width="max-w-[920px]">
      {editing && <ArtistForm key={existing?.id ?? 'new'} existing={existing} onClose={onClose} />}
    </Shell>
  )
}

function ArtistForm({ existing, onClose }: { existing: Artist | null; onClose: () => void }) {
  const saveArtist = useCatalogStore((s) => s.saveArtist)
  const [f, setF] = useState({
    name: existing?.name ?? '',
    title: existing?.title ?? '',
    years: String(existing?.years ?? 1),
    specialties: existing?.specialties.join(', ') ?? '',
    bio: existing?.bio ?? '',
  })
  const [photo, setPhoto] = useState(existing?.photo ?? '')
  const [work, setWork] = useState(() => [0, 1, 2].map((i) => existing?.portfolio[i] ?? ''))
  // which picture the studio is working on: the portrait, or a portfolio slot
  const [studio, setStudio] = useState<{ src: string; slot: number | 'portrait' } | null>(null)
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })
  const putWork = (slot: number, v: string) => setWork((w) => w.map((x, i) => (i === slot ? v : x)))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!photo) return toast({ title: 'Add a portrait first' })
    saveArtist({ id: existing?.id ?? newId('r'), name: f.name.trim(), title: f.title.trim(), years: Number(f.years), specialties: list(f.specialties), bio: f.bio.trim(), photo, portfolio: work.filter(Boolean) })
    toast({ title: existing ? 'Artist updated' : 'Artist added', body: f.name.trim(), tone: 'gold' })
    onClose()
  }

  return (
    <>
      {studio && (
        <PhotoStudio
          src={studio.src}
          aspect={studio.slot === 'portrait' ? 4 / 5 : 1}
          onCancel={() => setStudio(null)}
          onApply={(p) => {
            if (studio.slot === 'portrait') setPhoto(p)
            else putWork(studio.slot, p)
            setStudio(null)
          }}
        />
      )}
      <form onSubmit={submit} className={studio ? 'hidden' : ''}>
        <Title text={existing ? 'Edit this' : 'Add an'} accent="artist" />
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <PhotoField label="Portrait" value={photo} onStudio={(src) => setStudio({ src, slot: 'portrait' })} />
          </div>
          <F label="Name">
            <input className="lux-input" required pattern={NOT_BLANK} maxLength={40} value={f.name} onChange={set('name')} />
          </F>
          <F label="Job title">
            <input className="lux-input" required pattern={NOT_BLANK} maxLength={50} value={f.title} onChange={set('title')} />
          </F>
          <F label="Years of experience">
            <input className="lux-input" type="number" required min={0} max={60} value={f.years} onChange={set('years')} />
          </F>
          <F label="Specialties (comma separated)">
            <input className="lux-input" value={f.specialties} onChange={set('specialties')} />
          </F>
          <F label="Short bio" className="sm:col-span-2">
            <textarea className="lux-input min-h-20 resize-none" maxLength={200} value={f.bio} onChange={set('bio')} />
          </F>
          {work.map((w, i) => (
            <div key={i} className="sm:col-span-2">
              <PhotoField label={`Work sample ${i + 1} (optional)`} value={w} onStudio={(src) => setStudio({ src, slot: i })} onRemove={() => putWork(i, '')} />
            </div>
          ))}
          <SaveButton label={existing ? 'Save changes' : 'Add artist'} />
        </div>
      </form>
    </>
  )
}

/* ---------------- journal ---------------- */

/** Body text as the owner types it: blank line between paragraphs, "## " starts a heading. */
const toText = (body: Article['body']) => body.map((b) => (b.h ? `## ${b.h}\n${b.p}` : b.p)).join('\n\n')
const toBody = (text: string): Article['body'] =>
  text
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .reduce<{ body: Article['body']; h?: string }>(
      (acc, block) => {
        const [first, ...rest] = block.split('\n')
        const heading = first.startsWith('## ') ? first.slice(3).trim() : undefined
        const p = (heading ? rest.join(' ') : block.replace(/\n/g, ' ')).trim()
        // a heading on its own line belongs to the paragraph after it
        if (!p) return { ...acc, h: heading }
        const h = heading ?? acc.h
        return { body: [...acc.body, h ? { h, p } : { p }] }
      },
      { body: [] },
    ).body

export function ArticleEditor({ editing, onClose }: { editing: Article | 'new' | null; onClose: () => void }) {
  const existing = editing && editing !== 'new' ? editing : null
  return (
    <Shell open={!!editing} onClose={onClose} label={existing ? 'Edit article' : 'Add article'} width="max-w-[920px]">
      {editing && <ArticleForm key={existing?.id ?? 'new'} existing={existing} onClose={onClose} />}
    </Shell>
  )
}

function ArticleForm({ existing, onClose }: { existing: Article | null; onClose: () => void }) {
  const { artists, saveArticle } = useCatalogStore()
  const [f, setF] = useState({
    title: existing?.title ?? '',
    dek: existing?.dek ?? '',
    category: existing?.category ?? 'The Guide',
    readMinutes: String(existing?.readMinutes ?? 3),
    author: existing?.author ?? artists[0]?.name ?? '',
    body: existing ? toText(existing.body) : '',
  })
  const [photo, setPhoto] = useState(existing?.photo ?? '')
  const [studio, setStudio] = useState<string | null>(null)
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const body = toBody(f.body)
    if (!photo) return toast({ title: 'Add a picture first' })
    if (!body.length) return toast({ title: 'Write the article text first' })
    saveArticle({ id: existing?.id ?? newId('j'), title: f.title.trim(), dek: f.dek.trim(), category: f.category.trim(), readMinutes: Number(f.readMinutes), author: f.author.trim(), photo, body })
    toast({ title: existing ? 'Article updated' : 'Article published', body: f.title.trim(), tone: 'gold' })
    onClose()
  }

  return (
    <>
      {studio && <PhotoStudio src={studio} aspect={4 / 5} onCancel={() => setStudio(null)} onApply={(p) => { setPhoto(p); setStudio(null) }} />}
      <form onSubmit={submit} className={studio ? 'hidden' : ''}>
        <Title text={existing ? 'Edit this' : 'Write an'} accent="article" />
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <PhotoField value={photo} onStudio={setStudio} />
          </div>
          <F label="Headline" className="sm:col-span-2">
            <input className="lux-input" required pattern={NOT_BLANK} maxLength={90} value={f.title} onChange={set('title')} />
          </F>
          <F label="Summary" className="sm:col-span-2">
            <input className="lux-input" required pattern={NOT_BLANK} maxLength={160} value={f.dek} onChange={set('dek')} />
          </F>
          <F label="Topic">
            <input className="lux-input" required pattern={NOT_BLANK} maxLength={30} value={f.category} onChange={set('category')} />
          </F>
          <F label="Reading time (minutes)">
            <input className="lux-input" type="number" required min={1} max={60} value={f.readMinutes} onChange={set('readMinutes')} />
          </F>
          <F label="Author" className="sm:col-span-2">
            <input className="lux-input" required pattern={NOT_BLANK} maxLength={40} list="article-authors" value={f.author} onChange={set('author')} />
            <datalist id="article-authors">
              {artists.map((a) => (
                <option key={a.id} value={a.name} />
              ))}
            </datalist>
          </F>
          <F label="Article text (blank line between paragraphs, start a heading with ##)" className="sm:col-span-2">
            <textarea className="lux-input min-h-60" required value={f.body} onChange={set('body')} />
          </F>
          <SaveButton label={existing ? 'Save changes' : 'Publish article'} />
        </div>
      </form>
    </>
  )
}

import { ArrowUpRight, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { Article } from '../../data/salonData'
import { img } from '../../lib/utils'
import { useCurrentUser } from '../../store/useAuthStore'
import { useCatalogStore } from '../../store/useCatalogStore'
import { useUIStore } from '../../store/useUIStore'
import { ArticleEditor } from '../owner/CatalogEditors'
import { Eyebrow, Reveal, SplitHeading } from '../ui/Reveal'
import { SafeImage } from '../ui/SafeImage'

export function Journal() {
  const setArticle = useUIStore((s) => s.setArticle)
  const { articles, deleteArticle, restoreJournal } = useCatalogStore()
  const isOwner = useCurrentUser()?.role === 'owner'
  const [editing, setEditing] = useState<Article | 'new' | null>(null)
  return (
    <section id="journal" className="bg-silk py-24 sm:py-32">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        <Eyebrow>The Journal</Eyebrow>
        <SplitHeading text="Notes from the atelier." italic={['atelier.']} className="display mt-6 text-[clamp(2.6rem,5.4vw,5rem)]" />
        {isOwner && (
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <span className="eyebrow mr-1 text-gold">Owner tools</span>
            <button onClick={() => setEditing('new')} className="btn-pill btn-dark">
              <Plus size={14} strokeWidth={1.25} /> Add article
            </button>
            <button onClick={() => window.confirm('Replace your whole journal with the original sample articles?') && restoreJournal()} className="btn-pill btn-outline">
              <RotateCcw size={13} strokeWidth={1.25} /> Restore sample articles
            </button>
          </div>
        )}
        {articles.length === 0 && <p className="mt-14 text-center text-sm text-stone">No articles yet.</p>}
        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {articles.map((a, i) => (
            <Reveal key={a.id} delay={i * 0.1} className={i % 3 === 1 ? 'md:mt-16' : ''}>
              <button onClick={() => setArticle(a.id)} className="group block w-full text-left">
                <div className="relative overflow-hidden rounded-[24px]">
                  <SafeImage key={a.photo.slice(-32)} src={img(a.photo, 800)} alt={a.title} className="aspect-[4/5]" imgClassName="transition-transform duration-[1.4s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105" />
                  <span className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-alabaster/85 backdrop-blur transition-all duration-500 group-hover:rotate-45 group-hover:bg-espresso group-hover:text-alabaster">
                    <ArrowUpRight size={17} strokeWidth={1.25} />
                  </span>
                </div>
                <div className="mt-5 flex items-center gap-3 text-[10.5px] uppercase tracking-[0.18em] text-stone">
                  <span className="text-gold">{a.category}</span>
                  <span className="h-px w-6 bg-hairline" />
                  <span>{a.readMinutes} min read</span>
                </div>
                <h3 className="mt-3 font-serif text-[1.85rem] leading-[1.12] transition-colors group-hover:text-gold">{a.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone">{a.dek}</p>
              </button>
              {isOwner && (
                <div className="mt-3 flex gap-2">
                  <button onClick={() => setEditing(a)} aria-label={`Edit ${a.title}`} className="btn-pill btn-outline flex-1">
                    <Pencil size={13} strokeWidth={1.25} /> Edit
                  </button>
                  <button onClick={() => window.confirm(`Delete “${a.title}”?`) && deleteArticle(a.id)} aria-label={`Delete ${a.title}`} className="btn-pill btn-outline flex-1">
                    <Trash2 size={13} strokeWidth={1.25} /> Delete
                  </button>
                </div>
              )}
            </Reveal>
          ))}
        </div>
      </div>
      {isOwner && <ArticleEditor editing={editing} onClose={() => setEditing(null)} />}
    </section>
  )
}

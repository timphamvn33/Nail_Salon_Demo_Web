import { img } from '../../lib/utils'
import { useBookingStore } from '../../store/useBookingStore'
import { useCatalogStore } from '../../store/useCatalogStore'
import { useSalon } from '../../store/useDemoStore'
import { useUIStore } from '../../store/useUIStore'
import { Modal } from '../ui/Overlay'
import { SafeImage } from '../ui/SafeImage'

export function ArticleModal() {
  const { articleId, setArticle } = useUIStore()
  const openDrawer = useBookingStore((s) => s.openDrawer)
  const salon = useSalon()
  const { articles: ARTICLES, artists: ARTISTS } = useCatalogStore()
  const a = ARTICLES.find((x) => x.id === articleId)
  const author = a ? ARTISTS.find((x) => x.name === a.author) : null
  const others = ARTICLES.filter((x) => x.id !== articleId)

  return (
    <Modal open={!!a} onClose={() => setArticle(null)} label="Journal article" className="max-w-[880px] rounded-[28px]">
      {a && (
        <article key={a.id}>
          <SafeImage src={img(a.photo, 1600)} alt={a.title} className="aspect-[16/8]" />
          <div className="mx-auto max-w-[640px] px-6 pb-14 pt-10 sm:px-0">
            <p className="eyebrow text-gold">{a.category} · {a.readMinutes} min read</p>
            <h1 className="display mt-4 text-[clamp(2.4rem,5vw,3.8rem)]">{a.title}</h1>
            <p className="mt-5 font-serif text-2xl italic leading-snug text-stone">{a.dek}</p>
            <div className="mt-7 flex items-center gap-3 border-y border-hairline py-4">
              {author && <SafeImage src={img(author.photo, 120, '&crop=faces')} alt={a.author} className="h-10 w-10 rounded-full" />}
              <p className="text-sm">
                By <span className="font-medium">{a.author}</span>
                <span className="text-stone"> · {salon.name}, {salon.cityState}</span>
              </p>
            </div>
            <div className="mt-8 space-y-6">
              {a.body.map((b, i) => (
                <div key={i}>
                  {b.h && <h2 className="mb-2 font-serif text-3xl">{b.h}</h2>}
                  <p className={`text-[16.5px] leading-[1.85] text-ink/85 ${i === 0 ? 'first-letter:float-left first-letter:mr-3 first-letter:font-serif first-letter:text-[4.6rem] first-letter:leading-[0.8] first-letter:text-gold' : ''}`}>{b.p}</p>
                </div>
              ))}
            </div>
            <div className="mt-12 rounded-[24px] bg-silk p-7 text-center">
              <p className="font-serif text-2xl">Ready for your next ritual?</p>
              <button
                onClick={() => {
                  setArticle(null)
                  openDrawer()
                }}
                className="btn-pill btn-dark mt-4"
              >
                Book at {salon.name}
              </button>
            </div>
            <div className="mt-12">
              {others.length > 0 && <p className="eyebrow text-stone">Continue reading</p>}
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {others.slice(0, 4).map((o) => (
                  <button key={o.id} onClick={() => setArticle(o.id)} className="group flex items-center gap-4 text-left">
                    <SafeImage src={img(o.photo, 240)} alt={o.title} className="h-20 w-20 shrink-0 rounded-2xl" />
                    <span className="font-serif text-lg leading-tight transition group-hover:text-gold">{o.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </article>
      )}
    </Modal>
  )
}

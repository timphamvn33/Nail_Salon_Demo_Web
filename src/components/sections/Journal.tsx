import { ArrowUpRight } from 'lucide-react'
import { ARTICLES } from '../../data/salonData'
import { img } from '../../lib/utils'
import { useUIStore } from '../../store/useUIStore'
import { Eyebrow, Reveal, SplitHeading } from '../ui/Reveal'
import { SafeImage } from '../ui/SafeImage'

export function Journal() {
  const setArticle = useUIStore((s) => s.setArticle)
  return (
    <section id="journal" className="bg-silk py-24 sm:py-32">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        <Eyebrow>The Journal</Eyebrow>
        <SplitHeading text="Notes from the atelier." italic={['atelier.']} className="display mt-6 text-[clamp(2.6rem,5.4vw,5rem)]" />
        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {ARTICLES.map((a, i) => (
            <Reveal key={a.id} delay={i * 0.1} className={i === 1 ? 'md:mt-16' : ''}>
              <button onClick={() => setArticle(a.id)} className="group block w-full text-left">
                <div className="relative overflow-hidden rounded-[24px]">
                  <SafeImage src={img(a.photo, 800)} alt={a.title} className="aspect-[4/5]" imgClassName="transition-transform duration-[1.4s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105" />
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
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

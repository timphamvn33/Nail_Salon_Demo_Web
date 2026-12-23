import { cn } from '../../lib/utils'
import { goTo, useRoute, type Page } from '../../lib/route'

const TABS: { page: Page; label: string }[] = [
  { page: 'home', label: 'Home' },
  { page: 'menu', label: 'Menu' },
  { page: 'designs', label: 'Nail Designs' },
]

export function PageTabs() {
  const { page } = useRoute()
  return (
    <nav aria-label="Pages" className="flex justify-center border-t border-hairline bg-alabaster/80 backdrop-blur-md">
      {TABS.map((t) => (
        <button key={t.page} onClick={() => goTo(t.page === 'home' ? '' : t.page)} aria-current={page === t.page ? 'page' : undefined} className={cn('relative flex-1 whitespace-nowrap px-3 py-3 text-[11px] uppercase tracking-[0.18em] transition sm:flex-none sm:px-8', page === t.page ? 'text-ink' : 'text-stone hover:text-ink')}>
          {t.label}
          {page === t.page && <span className="absolute inset-x-4 bottom-0 h-0.5 bg-gold" />}
        </button>
      ))}
    </nav>
  )
}

import { Scissors, Sparkles } from 'lucide-react'
import { cn } from '../../lib/utils'
import type { VoucherAudience, VoucherTheme } from '../../store/useAuthStore'

export const THEMES: Record<VoucherTheme, { label: string; card: string; accent: string; muted: string; swatch: string }> = {
  champagne: { label: 'Champagne', card: 'bg-gradient-to-br from-[#F6EBD0] via-[#E8D4A2] to-[#C5A059] text-espresso', accent: 'text-[#7A5C1E]', muted: 'text-espresso/60', swatch: 'bg-[#E3CFA4]' },
  blush: { label: 'Blush', card: 'bg-gradient-to-br from-[#F6E4E6] via-[#E8C6CA] to-[#D8B4B8] text-espresso', accent: 'text-[#8B4A52]', muted: 'text-espresso/60', swatch: 'bg-blush' },
  espresso: { label: 'Espresso', card: 'bg-gradient-to-br from-[#2A2725] to-[#1A1817] text-alabaster', accent: 'text-gold', muted: 'text-alabaster/55', swatch: 'bg-espresso' },
  sage: { label: 'Sage', card: 'bg-gradient-to-br from-[#E6EDDD] via-[#C9D8BC] to-[#A5BC95] text-espresso', accent: 'text-[#3F5A31]', muted: 'text-espresso/60', swatch: 'bg-[#B9CCA9]' },
}

type Props = { shopName: string; title: string; pct: number; code: string; note: string; expires: string; theme: VoucherTheme; audience?: VoucherAudience; className?: string }

/** The designed voucher: used in the owner's live preview and in the client's wallet. */
export function VoucherCard({ shopName, title, pct, code, note, expires, theme, audience, className }: Props) {
  const t = THEMES[theme]
  const date = expires ? new Date(expires + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'
  return (
    <div className={cn('relative overflow-hidden rounded-[22px] p-6 shadow-[0_24px_50px_-28px_rgba(0,0,0,.5)]', t.card, className)}>
      <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full border border-current opacity-15" />
      <div className="absolute -bottom-16 -left-10 h-44 w-44 rounded-full border border-current opacity-10" />
      <div className="relative flex items-start justify-between gap-4">
        <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">{shopName || 'Your salon'}</p>
        <Sparkles size={16} strokeWidth={1.25} className={t.accent} />
      </div>
      {audience && audience !== 'everyone' && (
        <p className="relative mt-4 inline-block rounded-full border border-current/40 px-3 py-1 text-[9.5px] uppercase tracking-[0.18em]">{audience === 'birthday' ? 'Birthday treat' : 'Members only'}</p>
      )}
      <p className="relative mt-5 font-serif text-[3.4rem] leading-none">
        {pct || 0}
        <span className="text-3xl">% </span>
        <span className={cn('text-2xl italic', t.accent)}>off</span>
      </p>
      <p className="relative mt-2 font-serif text-xl leading-tight">{title || 'Voucher title'}</p>
      {note && <p className={cn('relative mt-2 text-xs leading-relaxed', t.muted)}>{note}</p>}
      <div className="relative mt-5 flex items-center gap-2 border-t border-dashed border-current/30 pt-4">
        <Scissors size={13} strokeWidth={1.25} className="opacity-50" />
        <span className="font-mono text-sm tracking-[0.22em]">{code || 'CODE'}</span>
        <span className={cn('ml-auto text-[10px] uppercase tracking-[0.14em]', t.muted)}>Valid to {date}</span>
      </div>
    </div>
  )
}

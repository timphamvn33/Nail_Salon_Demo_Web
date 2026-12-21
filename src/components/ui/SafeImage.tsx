import { useState } from 'react'
import { cn } from '../../lib/utils'

/** Image that never breaks: shows a champagne shimmer while loading and a monogram tile on error. */
export function SafeImage({ src, alt, className, imgClassName, eager }: { src: string; alt: string; className?: string; imgClassName?: string; eager?: boolean }) {
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading')
  return (
    <div className={cn('relative overflow-hidden bg-silk', className)}>
      {state === 'loading' && <div className="absolute inset-0 shimmer" />}
      {state === 'error' ? (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-silk via-[#EFE2D6] to-blush/40">
          <svg viewBox="0 0 64 64" className="h-12 w-12 text-gold" fill="none" stroke="currentColor" strokeWidth="1.25">
            <path d="M26 20h12v7l3 4v17a4 4 0 0 1-4 4H27a4 4 0 0 1-4-4V31l3-4z" />
            <rect x="28.5" y="10" width="7" height="10" rx="1.5" />
          </svg>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setState('ok')}
          onError={() => setState('error')}
          className={cn('h-full w-full object-cover transition-opacity duration-700', state === 'ok' ? 'opacity-100' : 'opacity-0', imgClassName)}
        />
      )}
    </div>
  )
}

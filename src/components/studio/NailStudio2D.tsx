import { useEffect, useId, useRef, useState } from 'react'
import { PHOTO, type NailFinish, type NailShape } from '../../data/salonData'
import { img } from '../../lib/utils'

/**
 * 2D Nail Studio: a real hand photograph with vector nails painted over each natural nail.
 * Coordinates are in the photo's 600×600 space (Unsplash crop is fixed square, so they stay aligned).
 * `c` = cuticle centre, `t` = natural free-edge centre, `w` = nail width.
 */
const NAILS: { c: [number, number]; t: [number, number]; w: number }[] = [
  { c: [166, 238], t: [206, 292], w: 40 },
  { c: [229, 120], t: [244, 194], w: 46 },
  { c: [304, 64], t: [307, 140], w: 49 },
  { c: [395, 110], t: [369, 157], w: 45 },
  { c: [468, 261], t: [396, 259], w: 46 },
]

const HAND_PHOTO = img(PHOTO.nailPinkOnPink, 1200, '&h=1200')

/** Extension multipliers relative to the natural nail length. */
const LENGTH: Record<NailShape, number> = { squoval: 1.02, almond: 1.5, coffin: 1.6, stiletto: 1.8 }

/** Nail outline in local space: width 1 (x ∈ [-.5,.5]), cuticle at y=0, free edge at y=L. */
function nailPath(shape: NailShape, L: number) {
  const base = 'M -0.5 0.06 Q -0.5 -0.06 -0.36 -0.1 Q 0 -0.2 0.36 -0.1 Q 0.5 -0.06 0.5 0.06'
  switch (shape) {
    case 'squoval':
      return `${base} L 0.5 ${L - 0.16} Q 0.5 ${L} 0.3 ${L} L -0.3 ${L} Q -0.5 ${L} -0.5 ${L - 0.16} Z`
    case 'almond':
      return `${base} L 0.5 ${L * 0.5} C 0.5 ${L * 0.86} 0.14 ${L} 0 ${L} C -0.14 ${L} -0.5 ${L * 0.86} -0.5 ${L * 0.5} Z`
    case 'stiletto':
      return `${base} L 0.5 ${L * 0.38} C 0.48 ${L * 0.68} 0.12 ${L * 0.92} 0 ${L} C -0.12 ${L * 0.92} -0.48 ${L * 0.68} -0.5 ${L * 0.38} Z`
    case 'coffin':
      return `${base} L 0.5 ${L * 0.42} L 0.28 ${L - 0.05} Q 0.27 ${L} 0.22 ${L} L -0.22 ${L} Q -0.27 ${L} -0.28 ${L - 0.05} L -0.5 ${L * 0.42} Z`
  }
}

const shade = (hex: string, amt: number) => {
  const n = parseInt(hex.slice(1), 16)
  const mix = (c: number) => Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt))
  const r = mix((n >> 16) & 255)
  const g = mix((n >> 8) & 255)
  const b = mix(n & 255)
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`
}

export function NailStudio2D({ shape, finish, hex }: { shape: NailShape; finish: NailFinish; hex: string }) {
  const uid = useId().replace(/:/g, '')
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const [band, setBand] = useState(0.5)
  const pointer = useRef(0)

  // Animated magnetic band for the cat-eye finish (follows time + cursor).
  useEffect(() => {
    if (finish !== 'cateye') return
    let raf = 0
    const start = performance.now()
    const loop = (t: number) => {
      setBand(0.5 + Math.sin((t - start) / 900) * 0.2 + pointer.current * 0.2)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [finish])

  const fillFor = () => {
    if (finish === 'cateye') return `url(#${uid}-cat)`
    if (finish === 'aura') return `url(#${uid}-aura)`
    if (finish === 'chrome') return `url(#${uid}-chrome)`
    return `url(#${uid}-gel)`
  }

  return (
    <svg
      viewBox="0 20 600 480"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        pointer.current = ((e.clientY - r.top) / r.height - 0.5) * 2
      }}
      role="img"
      aria-label={`Hand wearing ${shape} nails in a ${finish} finish`}
    >
      <defs>
        {/* curvature shading across the nail width */}
        <linearGradient id={`${uid}-gel`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={shade(hex, -0.28)} />
          <stop offset="0.22" stopColor={hex} />
          <stop offset="0.7" stopColor={hex} />
          <stop offset="1" stopColor={shade(hex, -0.32)} />
        </linearGradient>
        <linearGradient id={`${uid}-cat`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={shade(hex, -0.55)} />
          <stop offset={Math.max(0, band - 0.2)} stopColor={shade(hex, -0.5)} />
          <stop offset={band} stopColor={shade(hex, 0.72)} />
          <stop offset={Math.min(1, band + 0.2)} stopColor={shade(hex, -0.5)} />
          <stop offset="1" stopColor={shade(hex, -0.6)} />
        </linearGradient>
        <radialGradient id={`${uid}-aura`} cx="0.5" cy="0.5" r="0.62">
          <stop offset="0" stopColor="#FFB07C" />
          <stop offset="0.35" stopColor="#F17E9C" stopOpacity="0.9" />
          <stop offset="1" stopColor={hex} />
        </radialGradient>
        <linearGradient id={`${uid}-chrome`} x1="0" x2="1" y1="0" y2="0.35">
          <stop offset="0" stopColor={shade(hex, -0.35)} />
          <stop offset="0.18" stopColor={shade(hex, 0.75)} />
          <stop offset="0.32" stopColor="#E9D9F2" />
          <stop offset="0.45" stopColor={shade(hex, 0.2)} />
          <stop offset="0.58" stopColor="#D6E8F0" />
          <stop offset="0.72" stopColor={shade(hex, 0.85)} />
          <stop offset="0.86" stopColor="#F4E2C6" />
          <stop offset="1" stopColor={shade(hex, -0.3)} />
        </linearGradient>
        {/* glossy specular streak */}
        <linearGradient id={`${uid}-spec`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.25" stopColor="#fff" stopOpacity={finish === 'cateye' ? 0.35 : 0.85} />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter id={`${uid}-shadow`} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
          <feDropShadow dx="1.5" dy="3" stdDeviation="2.5" floodColor="#5a2633" floodOpacity="0.35" />
        </filter>
      </defs>

      <image
        href={HAND_PHOTO}
        x="0"
        y="0"
        width="600"
        height="600"
        preserveAspectRatio="xMidYMid slice"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        style={{ opacity: loaded ? 1 : 0, transition: 'opacity .8s' }}
      />
      {failed && <rect x="0" y="0" width="600" height="600" fill="#E9A8B6" />}

      {NAILS.map((n, i) => {
        const dx = n.t[0] - n.c[0]
        const dy = n.t[1] - n.c[1]
        const len = Math.hypot(dx, dy)
        // pull the cuticle back slightly and widen a touch so the original polish never peeks through
        const cx = n.c[0] - (dx / len) * 4
        const cy = n.c[1] - (dy / len) * 4
        const w = n.w + 3
        const natural = (len + 4) / w
        const angle = (Math.atan2(-dx, dy) * 180) / Math.PI
        const L = natural * LENGTH[shape]
        const d = nailPath(shape, L)
        return (
          <g key={i} transform={`translate(${cx} ${cy}) rotate(${angle}) scale(${w})`} style={{ transition: 'all .5s' }}>
            <path d={d} fill={fillFor()} filter={`url(#${uid}-shadow)`} />
            {finish === 'cateye' && <path d={d} fill={shade(hex, 0.9)} opacity="0.06" />}
            {/* fine edge line for realism */}
            <path d={d} fill="none" stroke="#000" strokeOpacity="0.12" strokeWidth={0.025} />
            {/* clearcoat highlight */}
            <path
              d={`M -0.24 ${0.22} Q -0.3 ${L * 0.45} -0.2 ${Math.min(L * 0.8, L - 0.25)}`}
              stroke={`url(#${uid}-spec)`}
              strokeWidth={finish === 'chrome' ? 0.14 : 0.1}
              strokeLinecap="round"
              fill="none"
            />
            <ellipse cx="0.12" cy={0.28} rx="0.07" ry="0.04" fill="#fff" opacity={finish === 'cateye' ? 0.25 : 0.55} />
          </g>
        )
      })}
    </svg>
  )
}


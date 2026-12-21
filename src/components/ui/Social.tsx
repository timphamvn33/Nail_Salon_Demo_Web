/** Hand-drawn thin-stroke social glyphs (brand marks are not shipped by lucide). */
const base = { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.25, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

export const InstagramIcon = () => (
  <svg {...base}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" /></svg>
)
export const TikTokIcon = () => (
  <svg {...base}><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" /><path d="M14 3c.5 2.8 2.4 4.6 5 5" /></svg>
)
export const PinterestIcon = () => (
  <svg {...base}><circle cx="12" cy="12" r="9" /><path d="M11 8.5c3.5-1 5.5 1 5 3.5s-2.5 3.5-4 2.5M11.8 10.5 9.5 20" /></svg>
)
export const FacebookIcon = () => (
  <svg {...base}><path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V10H7v3h2v8h3v-8h2.5l.5-3h-3V7a1 1 0 0 1 1-1H15z" /></svg>
)

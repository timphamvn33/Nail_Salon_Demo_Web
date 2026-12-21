import { img } from '../lib/utils'

/* ------------------------------------------------------------------ */
/*  Photography (all IDs verified to resolve on images.unsplash.com)   */
/* ------------------------------------------------------------------ */
export const PHOTO = {
  nailDarkArt: '1604654894610-df63bc536371',
  nailPinkNude: '1610992015732-2449b76344bc',
  nailInProgress: '1632345031435-8727f6897d53',
  nailRedArt: '1519014816548-bf5fe059798b',
  nailGreyMinimal: '1607779097040-26e80aa78e66',
  nailPinkOnPink: '1604902396830-aca29e19b067',
  nailSoftPink: '1612887390768-fb02affea7a6',
  nailPainting: '1599206676335-193c82b13c9e',
  handsMoody: '1515377905703-c4788e51af15',
  handMassage: '1544161515-4ab6ce6db874',
  pedicure: '1519415510236-718bdfcd89c8',
  bride: '1519741497674-611481863552',
  salonInterior: '1600948836101-f9ffda59d250',
  salonInterior2: '1560066984-138dadb4c035',
  oilDropper: '1617897903246-719242758050',
  creamTube: '1620916566398-39f1143ab7be',
  creamSwirl: '1609097164673-7cfafb51b926',
  oilGuaSha: '1600428877878-1a0fd85beda8',
  botanicals: '1612817288484-6f916006741a',
  serumGold: '1576426863848-c21f53c60b19',
  pinkProducts: '1583209814683-c023dd293cc6',
  clayMask: '1626783416763-67a92e5e7266',
  portrait1: '1494790108377-be9c29b29330',
  portrait2: '1438761681033-6461ffad8d80',
  portrait3: '1544005313-94ddf0286df2',
  portrait4: '1534528741775-53994a69daeb',
  portrait5: '1508214751196-bcfd4ca60f91',
  // Salon interiors for the Hero "Inside the Atelier" carousel (bright, soft, modern)
  interiorLounge: '1633681138600-295fcd688876',
  interiorBlush: '1521590832167-7bcbfaa6381f',
  interiorFloor: '1633681926022-84c23e8cb2d6',
  spaDetails: '1540555700478-4be289fbecef',
}

/* ------------------------------------------------------------------ */
/*  Hero salon tour (replaces the 3D bottle)                           */
/* ------------------------------------------------------------------ */
export type TourSlide = { id: string; photo: string; room: string; caption: string; focus?: string }

export const SALON_TOUR: TourSlide[] = [
  { id: 'lounge', photo: PHOTO.interiorLounge, room: 'The Ivory Lounge', caption: 'Sunlit vanities, gilded mirrors and a quiet, unhurried welcome.', focus: '30% 50%' },
  { id: 'bar', photo: PHOTO.interiorBlush, room: 'The Blush Bar', caption: 'Plush rose seating at bright, spotless stations, made for lingering.' },
  { id: 'atelier', photo: PHOTO.interiorFloor, room: 'The Atelier Floor', caption: 'An airy, modern floor where every artist has a space of their own.' },
  { id: 'station', photo: PHOTO.nailInProgress, room: 'At the Station', caption: 'Precision work under soft, true-colour light. Sterilised tools for every guest.' },
  { id: 'ritual', photo: PHOTO.spaDetails, room: 'The Ritual Corner', caption: 'Warm towels, candlelight and botanical care to finish every visit.' },
]

/* ------------------------------------------------------------------ */
/*  Services                                                           */
/* ------------------------------------------------------------------ */
export type Service = {
  id: string
  category: string
  name: string
  minutes: number
  price: number
  description: string
  products: string[]
  addOn?: boolean
}

export const SERVICE_CATEGORIES = [
  { id: 'manicure', label: 'Signature Manicures', blurb: 'Precision shaping, cuticle artistry and a mirror-finish that lasts.' },
  { id: 'pedicure', label: 'Luxury Spa Pedicures', blurb: 'Warm stone, botanical soaks and unhurried massage rituals.' },
  { id: 'extensions', label: 'Gel-X & Sculpted Extensions', blurb: 'Weightless length, sculpted to your nail bed and lifestyle.' },
  { id: 'art', label: 'Bespoke Nail Art', blurb: 'Hand-painted, tiered by intricacy. Bring your inspiration.' },
  { id: 'addons', label: 'Add-Ons & Hand Treatments', blurb: 'Finishing touches that elevate any ritual.' },
] as const

export const SERVICES: Service[] = [
  // Manicures
  { id: 'm-classic', category: 'manicure', name: 'The Atelier Manicure', minutes: 45, price: 48, description: 'Dry Russian-method cuticle refinement, precision file and buff, warm oil ritual, and your choice of a 10-free lacquer.', products: ['10-Free Lacquer', 'Vegan Cuticle Oil'] },
  { id: 'm-gel', category: 'manicure', name: 'Structured Gel Manicure', minutes: 60, price: 68, description: 'A builder-gel overlay that strengthens natural nails, perfected with a 3-week high-gloss gel finish.', products: ['HEMA-Free Builder Gel', 'Low-Heat LED Cure'] },
  { id: 'm-glazed', category: 'manicure', name: 'Glazed Pearl Ritual', minutes: 75, price: 82, description: 'Our signature: sheer milky base, hand-buffed chrome glaze and a hydrating paraffin-free hand mask.', products: ['HEMA-Free Gel', 'Pearl Chrome Pigment'] },
  // Pedicures
  { id: 'p-signature', category: 'pedicure', name: 'Signature Spa Pedicure', minutes: 60, price: 72, description: 'Mineral salt soak, gentle callus refinement, sugar scrub and an extended calf massage with warm towels.', products: ['Dead Sea Salts', '10-Free Lacquer'] },
  { id: 'p-stone', category: 'pedicure', name: 'Warm Stone Pedicure', minutes: 80, price: 96, description: 'Basalt stone massage, clay mask wrap and a rose-oil finish. Our most requested hour of stillness.', products: ['Basalt Stones', 'Kaolin Clay', 'Rose Oil'] },
  { id: 'p-gel', category: 'pedicure', name: 'Gel Pedicure Deluxe', minutes: 75, price: 88, description: 'The signature pedicure finished in a chip-resistant gel colour that lasts up to five weeks.', products: ['HEMA-Free Gel'] },
  // Extensions
  { id: 'x-gelx', category: 'extensions', name: 'Gel-X Full Set', minutes: 105, price: 115, description: 'Soft-gel full-cover tips in your chosen shape and length, bonded and finished with gloss or colour.', products: ['Soft-Gel Tips', 'HEMA-Free Bond'] },
  { id: 'x-sculpt', category: 'extensions', name: 'Hand-Sculpted Builder Extensions', minutes: 120, price: 135, description: 'Forms-sculpted extensions with a natural apex, ideal for strength and a bespoke silhouette.', products: ['Builder Gel', 'Sculpting Forms'] },
  { id: 'x-fill', category: 'extensions', name: 'Extension Infill & Rebalance', minutes: 75, price: 78, description: 'Rebalance growth, refresh apex and refinish. Recommended every 3–4 weeks.', products: ['Builder Gel'] },
  // Art
  { id: 'a-1', category: 'art', name: 'Nail Art · Tier 1 (Accent)', minutes: 15, price: 15, description: 'Minimal lines, dots, French tips or single-nail accents across up to four nails.', products: ['Fine-liner Gel'] },
  { id: 'a-2', category: 'art', name: 'Nail Art · Tier 2 (Editorial)', minutes: 30, price: 35, description: 'Chrome, aura gradients, cat-eye or hand-painted motifs across all ten nails.', products: ['Chrome Pigments', 'Magnetic Gel'] },
  { id: 'a-3', category: 'art', name: 'Nail Art · Tier 3 (Couture)', minutes: 60, price: 65, description: '3D sculpted gel, encapsulation, crystals and full couture concepts from your inspiration.', products: ['3D Sculpt Gel', 'Swarovski Crystals'] },
  // Add-ons
  { id: 'o-mask', category: 'addons', name: 'Hydrating Hand Mask', minutes: 10, price: 15, description: 'Botanical cream mask under warm mitts. Silken skin in ten minutes.', products: ['Ceramide Hand Mask'], addOn: true },
  { id: 'o-removal', category: 'addons', name: 'Gentle Gel Removal', minutes: 15, price: 12, description: 'Wrap-and-soak removal with nourishing oil. No scraping, no damage.', products: ['Acetone-Free Wraps'], addOn: true },
  { id: 'o-repair', category: 'addons', name: 'Single Nail Repair', minutes: 10, price: 8, description: 'Silk-wrap or builder repair for a break or tear.', products: ['Silk Fibre'], addOn: true },
  { id: 'o-paraffin', category: 'addons', name: 'Warm Oil & Stone Massage', minutes: 15, price: 18, description: 'An extended hand or foot massage with warmed camellia oil.', products: ['Camellia Oil'], addOn: true },
]

export const serviceById = (id: string) => SERVICES.find((s) => s.id === id)

/* ------------------------------------------------------------------ */
/*  Artists                                                            */
/* ------------------------------------------------------------------ */
export type Artist = { id: string; name: string; title: string; specialties: string[]; years: number; photo: string; portfolio: string[]; bio: string }

export const ARTISTS: Artist[] = [
  { id: 'elena', name: 'Elena Marchetti', title: 'Creative Director & Master Artist', specialties: ['Structured Gel', 'Couture Art', 'Bridal'], years: 12, photo: PHOTO.portrait1, portfolio: [PHOTO.nailDarkArt, PHOTO.nailSoftPink, PHOTO.nailRedArt], bio: 'Trained in Milan and Seoul, Elena designs every seasonal collection.' },
  { id: 'naomi', name: 'Naomi Park', title: 'Senior Extension Specialist', specialties: ['Gel-X', 'Sculpted Apex', 'Chrome'], years: 8, photo: PHOTO.portrait2, portfolio: [PHOTO.nailGreyMinimal, PHOTO.nailPinkOnPink, PHOTO.nailDarkArt], bio: 'Naomi is known for impossibly thin, impossibly strong extensions.' },
  { id: 'camille', name: 'Camille Duval', title: 'Nail Artist · Hand-Painted', specialties: ['Hand-Painted', 'Aura', 'Minimalist'], years: 6, photo: PHOTO.portrait3, portfolio: [PHOTO.nailRedArt, PHOTO.nailPinkNude, PHOTO.nailSoftPink], bio: 'Former illustrator; her fine-line work reads like jewellery.' },
  { id: 'sofia', name: 'Sofia Reyes', title: 'Pedicure & Wellness Lead', specialties: ['Warm Stone', 'Medical Pedicure', 'Massage'], years: 10, photo: PHOTO.portrait4, portfolio: [PHOTO.pedicure, PHOTO.handMassage, PHOTO.nailPinkNude], bio: 'Licensed massage therapist turned pedicure ritualist.' },
  { id: 'ines', name: 'Inès Laurent', title: 'Nail Artist · Cat-Eye & Chrome', specialties: ['Cat-Eye', 'Chrome', '3D Sculpt'], years: 5, photo: PHOTO.portrait5, portfolio: [PHOTO.nailDarkArt, PHOTO.nailGreyMinimal, PHOTO.nailPinkOnPink], bio: 'Inès has an obsession with magnetic pigments and liquid metals.' },
]

/* ------------------------------------------------------------------ */
/*  Hero shade tester                                                  */
/* ------------------------------------------------------------------ */
export type Shade = { id: string; name: string; color: string; metalness: number; roughness: number; iridescence: number; sheen: number; swatch: string }

export const SHADES: Shade[] = [
  { id: 'nude', name: 'Sheer Nude Veil', color: '#E2B8A8', metalness: 0, roughness: 0.12, iridescence: 0, sheen: 0, swatch: 'linear-gradient(135deg,#F1D3C6,#D9A797)' },
  { id: 'pearl', name: 'Glazed Pearl Chrome', color: '#EDE3DE', metalness: 0.55, roughness: 0.1, iridescence: 1, sheen: 0.4, swatch: 'linear-gradient(135deg,#FFFFFF,#E8DCE6 45%,#D7E4EA 70%,#F5E9DA)' },
  { id: 'bordeaux', name: 'Bordeaux Velvet', color: '#5A0F1F', metalness: 0.08, roughness: 0.28, iridescence: 0, sheen: 1, swatch: 'linear-gradient(135deg,#7A1A2E,#3E0712)' },
  { id: 'matcha', name: 'Matcha Glass', color: '#86A06C', metalness: 0, roughness: 0.04, iridescence: 0.25, sheen: 0, swatch: 'linear-gradient(135deg,#A9C08F,#6E8B56)' },
  { id: 'gold', name: '24K Gold Foil', color: '#D4A548', metalness: 1, roughness: 0.2, iridescence: 0.15, sheen: 0, swatch: 'linear-gradient(135deg,#F3D98B,#B8862F 55%,#E9C86E)' },
]

/* ------------------------------------------------------------------ */
/*  Nail Studio (2D)                                                   */
/* ------------------------------------------------------------------ */
export const NAIL_SHAPES = [
  { id: 'almond', label: 'Almond' },
  { id: 'coffin', label: 'Coffin / Ballerina' },
  { id: 'stiletto', label: 'Stiletto' },
  { id: 'squoval', label: 'Short Squoval' },
] as const
export type NailShape = (typeof NAIL_SHAPES)[number]['id']

export const NAIL_FINISHES = [
  { id: 'gloss', label: 'High-Gloss Gel', note: 'Mirror clearcoat' },
  { id: 'cateye', label: 'Velvet Cat-Eye', note: 'Magnetic specular shift' },
  { id: 'aura', label: 'Aura Gradient', note: 'Airbrushed glow' },
  { id: 'chrome', label: 'Chrome Glaze', note: 'Iridescent metal' },
] as const
export type NailFinish = (typeof NAIL_FINISHES)[number]['id']

export const NAIL_COLORS = [
  { id: 'milk', name: 'Milk Bath', hex: '#F1E6DE' },
  { id: 'blush', name: 'Ballet Blush', hex: '#E7B9B9' },
  { id: 'rose', name: 'Dusty Rose', hex: '#C98F95' },
  { id: 'bordeaux', name: 'Bordeaux', hex: '#5E1424' },
  { id: 'onyx', name: 'Onyx', hex: '#1E1B1C' },
  { id: 'sage', name: 'Sage', hex: '#8FA07D' },
  { id: 'champagne', name: 'Champagne', hex: '#D7B77A' },
]

export const NAIL_PRESETS: { id: string; name: string; shape: NailShape; finish: NailFinish; color: string; caption: string }[] = [
  { id: 'milkbath', name: 'Milk Bath Almond', shape: 'almond', finish: 'gloss', color: 'milk', caption: 'Quiet-luxury classic' },
  { id: 'midnight', name: 'Midnight Cat-Eye', shape: 'stiletto', finish: 'cateye', color: 'onyx', caption: 'After-dark drama' },
  { id: 'sunset', name: 'Sunset Aura Coffin', shape: 'coffin', finish: 'aura', color: 'blush', caption: 'Soft-focus glow' },
  { id: 'glazed', name: 'Glazed Squoval', shape: 'squoval', finish: 'chrome', color: 'milk', caption: 'The pearl glaze' },
]

/* ------------------------------------------------------------------ */
/*  Lookbook                                                           */
/* ------------------------------------------------------------------ */
export const LOOK_CATEGORIES = ['All', 'Minimalist', 'Chrome & Aura', 'Bridal', '3D Sculpted', 'Seasonal'] as const

export type Look = { id: string; title: string; category: Exclude<(typeof LOOK_CATEGORIES)[number], 'All'>; photo: string; crop?: string; artistId: string; shades: string[]; minutes: number; tier: string; price: number; serviceIds: string[]; tall?: boolean }

const zoom = (x: number, y: number, z: number) => `&crop=focalpoint&fp-x=${x}&fp-y=${y}&fp-z=${z}`

export const LOOKS: Look[] = [
  { id: 'l1', title: 'Tortoise Noir', category: '3D Sculpted', photo: PHOTO.nailDarkArt, artistId: 'ines', shades: ['Onyx Gel', 'Amber Glass', 'Gold Leaf'], minutes: 105, tier: 'Tier 3 · Couture', price: 133, serviceIds: ['m-gel', 'a-3'], tall: true },
  { id: 'l2', title: 'Ballet Veil', category: 'Minimalist', photo: PHOTO.nailPinkNude, artistId: 'camille', shades: ['Sheer Nude Veil', 'Milk Bath'], minutes: 60, tier: 'Signature', price: 68, serviceIds: ['m-gel'] },
  { id: 'l3', title: 'Love Letter', category: 'Seasonal', photo: PHOTO.nailRedArt, artistId: 'camille', shades: ['Cherry Lacquer', 'Chalk White'], minutes: 90, tier: 'Tier 2 · Editorial', price: 103, serviceIds: ['m-gel', 'a-2'], tall: true },
  { id: 'l4', title: 'Fog & Porcelain', category: 'Minimalist', photo: PHOTO.nailGreyMinimal, artistId: 'naomi', shades: ['Fog Grey', 'Porcelain'], minutes: 75, tier: 'Tier 1 · Accent', price: 83, serviceIds: ['m-gel', 'a-1'] },
  { id: 'l5', title: 'Rose Quartz Glaze', category: 'Chrome & Aura', photo: PHOTO.nailPinkOnPink, artistId: 'ines', shades: ['Ballet Blush', 'Pearl Chrome'], minutes: 90, tier: 'Tier 2 · Editorial', price: 103, serviceIds: ['m-gel', 'a-2'] },
  { id: 'l6', title: 'The Bride', category: 'Bridal', photo: PHOTO.bride, artistId: 'elena', shades: ['Milk Bath', 'Glazed Pearl Chrome'], minutes: 120, tier: 'Bridal Couture', price: 147, serviceIds: ['m-glazed', 'a-2'], tall: true },
  { id: 'l7', title: 'Petal Soft Almond', category: 'Bridal', photo: PHOTO.nailSoftPink, artistId: 'elena', shades: ['Petal', 'Sheer Nude Veil'], minutes: 75, tier: 'Signature', price: 82, serviceIds: ['m-glazed'] },
  { id: 'l8', title: 'Studio Process', category: 'Minimalist', photo: PHOTO.nailInProgress, artistId: 'naomi', shades: ['Builder Clear', 'Milk Bath'], minutes: 105, tier: 'Extension', price: 115, serviceIds: ['x-gelx'] },
  { id: 'l9', title: 'Aura Bloom', category: 'Chrome & Aura', photo: PHOTO.nailPinkOnPink, crop: zoom(0.45, 0.45, 2), artistId: 'camille', shades: ['Rose Aura', 'Blush Glow'], minutes: 90, tier: 'Tier 2 · Editorial', price: 103, serviceIds: ['m-gel', 'a-2'], tall: true },
  { id: 'l10', title: 'Sculpted Onyx', category: '3D Sculpted', photo: PHOTO.nailDarkArt, crop: zoom(0.5, 0.4, 2.2), artistId: 'ines', shades: ['Onyx', 'Liquid Gold'], minutes: 120, tier: 'Tier 3 · Couture', price: 133, serviceIds: ['m-gel', 'a-3'] },
  { id: 'l11', title: 'Cherry Season', category: 'Seasonal', photo: PHOTO.nailRedArt, crop: zoom(0.5, 0.5, 1.8), artistId: 'elena', shades: ['Cherry Lacquer'], minutes: 60, tier: 'Signature', price: 68, serviceIds: ['m-gel'] },
  { id: 'l12', title: 'Golden Hour Pedi', category: 'Seasonal', photo: PHOTO.pedicure, artistId: 'sofia', shades: ['Coral Silk', 'Gold Shimmer'], minutes: 80, tier: 'Spa Ritual', price: 96, serviceIds: ['p-stone'] },
]

export const lookImg = (l: Look, w = 900) => img(l.photo, w, l.crop ?? '')

/* ------------------------------------------------------------------ */
/*  Promotions                                                         */
/* ------------------------------------------------------------------ */
export const PROMO_CODES: Record<string, { pct: number; label: string }> = {
  VELVET15: { pct: 15, label: 'New Client Privilege · 15% off' },
  HAPPYHOUR10: { pct: 10, label: 'Weekday Happy Hour · 10% off' },
  BRIDAL20: { pct: 20, label: 'Bridal Suite · 20% off' },
}

export const PROMOS = [
  { id: 'first', eyebrow: 'First Visit', title: '15% Off Your First Bespoke Manicure', body: 'Welcome to the atelier. Your first ritual comes with 15% off and a glass of champagne or herbal tea.', code: 'VELVET15', serviceIds: ['m-glazed'], tone: 'dark' as const },
  { id: 'bridal', eyebrow: 'Bridal Party Suite', title: 'Private Suite for the Bride & Party', body: 'Private suite for up to 6 guests, prosecco service, and a bridal trial included. 20% off group bookings.', code: 'BRIDAL20', serviceIds: ['m-glazed', 'a-2'], tone: 'blush' as const },
  { id: 'happy', eyebrow: 'Tue–Thu · 10am–2pm', title: 'Weekday Happy Hour 10% Off', body: 'Slip away mid-week. Any service booked Tuesday to Thursday between 10am and 2pm.', code: 'HAPPYHOUR10', serviceIds: ['m-gel'], tone: 'silk' as const },
]

export const MEMBERSHIPS = [
  { id: 'essential', name: 'Essential Ritual', price: 59, perks: ['One Atelier Manicure monthly', '10% off retail', 'Priority waitlist'] },
  { id: 'signature', name: 'Signature Ritual', price: 119, perks: ['Gel manicure + classic pedicure monthly', '15% off add-ons & retail', 'Complimentary nail art Tier 1', 'Birthday ritual upgrade'], featured: true },
  { id: 'couture', name: 'Couture Ritual', price: 189, perks: ['Unlimited infills (2/mo)', 'Monthly couture art', '20% off everything', 'Private suite access'] },
]

/* ------------------------------------------------------------------ */
/*  Boutique                                                           */
/* ------------------------------------------------------------------ */
export type Product = { id: string; name: string; subtitle: string; price: number; photo: string; gallery: string[]; notes: { title: string; body: string }[] }

export const PRODUCTS: Product[] = [
  { id: 'oil', name: 'Cuticle Oil Elixir', subtitle: 'Camellia · Jojoba · Vitamin E · 15 ml', price: 32, photo: PHOTO.oilDropper, gallery: [PHOTO.oilDropper, PHOTO.oilGuaSha, PHOTO.botanicals], notes: [{ title: 'Cold-pressed blend', body: 'Camellia and jojoba oils absorb in seconds — no greasy film.' }, { title: 'Glass dropper', body: 'Precise single-drop dosing for each nail fold.' }, { title: 'Brushed gold collar', body: 'Refillable, recyclable and made to be displayed.' }] },
  { id: 'presson', name: 'Luxury Press-On Set', subtitle: '24 hand-painted soft-gel tips · Almond', price: 58, photo: PHOTO.nailSoftPink, gallery: [PHOTO.nailSoftPink, PHOTO.nailPinkNude, PHOTO.nailGreyMinimal], notes: [{ title: 'Hand-painted', body: 'Each set is finished by our artists in-studio.' }, { title: 'Reusable', body: 'Wear up to three times with the included adhesive tabs.' }, { title: '12 sizes', body: 'A perfect fit for every nail bed, included.' }] },
  { id: 'serum', name: 'Hydrating Hand Serum', subtitle: 'Ceramides · Hyaluronic · Rose · 75 ml', price: 38, photo: PHOTO.serumGold, gallery: [PHOTO.serumGold, PHOTO.oilGuaSha, PHOTO.creamSwirl], notes: [{ title: 'Ceramide complex', body: 'Rebuilds the moisture barrier after sanitiser and soak.' }, { title: 'Non-greasy', body: 'Silk finish — touch your phone right after.' }, { title: 'Soft-touch tube', body: 'Fully recyclable aluminium-free packaging.' }] },
  { id: 'mask', name: 'Botanical Hand Mask', subtitle: 'Shea · Oat · Neroli · 100 ml', price: 44, photo: PHOTO.creamSwirl, gallery: [PHOTO.creamSwirl, PHOTO.clayMask, PHOTO.handMassage], notes: [{ title: 'Ten-minute ritual', body: 'Massage in, slip on cotton gloves, and let the shea and oat sink in.' }, { title: 'Neroli & oat', body: 'Calms skin that is dry from washing and sanitiser.' }, { title: 'Overnight option', body: 'Apply generously before bed for a deep-repair treatment.' }] },
]

/* ------------------------------------------------------------------ */
/*  Journal                                                            */
/* ------------------------------------------------------------------ */
export type Article = { id: string; title: string; dek: string; category: string; readMinutes: number; photo: string; author: string; body: { h?: string; p: string }[] }

export const ARTICLES: Article[] = [
  {
    id: 'builder-vs-gelx',
    title: 'Builder Gel vs. Gel-X: Which Extension Fits Your Lifestyle?',
    dek: 'Two of the most-requested services on our menu, compared honestly by the artists who do them every day.',
    category: 'The Guide',
    readMinutes: 6,
    photo: PHOTO.nailInProgress,
    author: 'Naomi Park',
    body: [
      { p: 'Every week a guest sits down and asks the same question: should I get builder gel or Gel-X? The truth is that both are beautiful, both are durable, and both can be done without damaging your natural nail. The right choice depends on how you live with your hands.' },
      { h: 'Builder gel: strength you can feel', p: 'Builder gel is a thicker, self-levelling gel that we sculpt over your natural nail (or onto a form for added length). It creates a structured apex — the subtle arch that gives a nail its strength. If your nails are thin, peel, or break at the free edge, builder gel works like a protective shell while they grow out healthy underneath.' },
      { h: 'Gel-X: instant, weightless length', p: 'Gel-X uses pre-shaped soft-gel tips that cover the entire nail and are bonded with gel. The result is dramatic length in less time, with a lightness many guests prefer. Shapes are perfectly symmetrical every time, which is wonderful for stiletto and coffin silhouettes.' },
      { h: 'Our recommendation', p: 'If you want your own nails to grow long and strong, choose builder gel and rebalance every three to four weeks. If you want length today and love changing shape often, choose Gel-X. Either way, always have them removed professionally — never pry.' },
    ],
  },
  {
    id: 'bridal-2026',
    title: '2026 Bridal Nail Trends',
    dek: 'Milky glazes, micro-French, and the return of the pearl — what our brides are asking for this season.',
    category: 'Trend Report',
    readMinutes: 4,
    photo: PHOTO.bride,
    author: 'Elena Marchetti',
    body: [
      { p: 'Bridal nails have quietly become one of the most personal details of the day. They are in every ring photo, every bouquet shot, and every candid of a hand on a shoulder. Here is what is defining 2026.' },
      { h: 'The glazed pearl', p: 'A sheer milky base, finished with a hand-buffed pearl chrome. It reads as clean in daylight and luminous under evening light — and photographs beautifully against diamonds.' },
      { h: 'Micro-French', p: 'The thinnest possible white or champagne line at the free edge. It is modern, minimal, and endlessly elegant on a short almond.' },
      { h: 'Something blue, subtly', p: 'Our favourite request: a single hand-painted forget-me-not on the ring finger, visible only when you look closely.' },
      { h: 'Book your trial', p: 'We recommend a trial six to eight weeks before the wedding, and the final set two days before. Ask about our Bridal Party Suite for group appointments.' },
    ],
  },
  {
    id: 'repair-between',
    title: 'How to Repair Nails Between Appointments',
    dek: 'A gentle at-home protocol for chips, lifts and breaks — and when to simply call us.',
    category: 'Nail Care',
    readMinutes: 5,
    photo: PHOTO.handMassage,
    author: 'Sofia Reyes',
    body: [
      { p: 'Even the most carefully applied set meets real life. A car door, a stubborn jar lid, a suitcase zip. Here is how to protect your nails until your next visit.' },
      { h: 'For a small chip', p: 'Gently smooth the edge with a fine glass file in one direction. Seal with a clear top coat to prevent further lifting. Do not peel — that removes layers of your natural nail along with the gel.' },
      { h: 'For a crack or break', p: 'A tea-bag silk patch and a drop of nail glue will hold most breaks for several days. Trim snags rather than tearing them.' },
      { h: 'Daily ritual', p: 'Oil cuticles morning and night — the single biggest factor in long-lasting manicures. Wear gloves for washing up and cleaning.' },
      { h: 'When to come in', p: 'If lifting exposes more than a quarter of the nail, or you feel any heat or tenderness, book a single nail repair. It takes ten minutes and protects your nail bed.' },
    ],
  },
]

export const TESTIMONIALS = [
  { quote: 'The most serene hour of my month. My glazed pearl set lasted almost four weeks without a single chip.', name: 'Amara J.', detail: 'Signature member' },
  { quote: 'Spotless, calm and genuinely luxurious. They sterilise every tool in front of you.', name: 'Rachel T.', detail: 'Bridal party of 5' },
  { quote: 'Naomi sculpted the most delicate almond extensions I have ever had. Weightless.', name: 'Priya K.', detail: 'Gel-X guest' },
]

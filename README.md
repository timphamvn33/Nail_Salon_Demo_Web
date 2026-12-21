# Luxury Nail Atelier — White-Label Client Demo

An interactive, editorial nail-salon website built for live sales demos. Enter a prospect's salon
details once and the whole site (including the label on the 3D polish bottle) re-brands instantly.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the production build
```

## Presenting

1. **First load** shows the *Personalize Your Salon Demo* modal. Enter Salon Name, City & State,
   Street Address and Phone, or click **Use Sample Preset**, then **Launch Custom Demo**.
2. The **Edit Demo Info** pill (bottom-left gear) reopens the modal mid-pitch. The last five salons
   you used are listed as one-tap chips.
3. **Pre-branded links.** Open the site with query parameters to skip the modal:
   - `/?demo=sample`
   - `/?salon=Maison%20Lumi%C3%A8re&city=Austin,%20TX&address=88%20Congress%20Ave,%20Austin,%20TX%2078701&phone=5125550142`

Settings, the booking draft and the cart persist in `localStorage`.

## What's inside

| Area | Highlights |
| --- | --- |
| Hero | 3D glass polish bottle with the salon name printed on its label, mouse-parallax tilt, and a Shade & Finish Tester (5 shades that morph colour, metalness, iridescence and sheen) |
| Nail Studio (2D) | Real hand photo with SVG nails painted on: 4 shapes × 4 finishes (gloss, animated cat-eye, aura, chrome) × 7 colours, editorial presets, **Book This Look** |
| Services | Tabbed menu with durations, prices and product callouts; **Select & Book** |
| Lookbook | Filterable masonry grid with a lightbox showing artist, shades, duration and tier; **Book This Exact Design** |
| Offers | Copy-code and claim-in-booking promos (VELVET15, HAPPYHOUR10, BRIDAL20) plus membership tiers |
| Boutique (2D) | Photo gallery per product with thumbnails, a "Bottled for [Salon]" chip and detail notes; bag, then simulated checkout |
| About / Artists / Journal | Parallax story, artist carousel, testimonials, three full articles |
| Contact | Map of the entered address, live open/closed status, inquiry form, newsletter |
| Booking drawer | Services, then artist, then calendar and time slots, then details with promo code; confirmation receipt and `.ics` calendar download |

## Structure

```
src/
  store/useDemoStore.ts        salon metadata (persisted) + useSalon() helper
  store/useBookingStore.ts     booking drawer state (persisted)
  store/useCartStore.ts        boutique bag (persisted)
  data/salonData.ts            services, artists, shades, looks, promos, products, articles
  components/demo/             DemoSetupModal, DemoSwitcherPill
  components/three/            HeroBottle, LazyCanvas, textures (3D is used in the hero only)
  components/studio/           NailStudio2D (photo + SVG nail overlay)
  components/booking/          BookingDrawer
  components/sections/         page sections
```

## Notes

- The 3D hero canvas mounts only when they near the viewport, pause off-screen, and fall back to photography
  on devices without WebGL. Lighting is generated locally (no HDRI download).
- All photography comes from Unsplash. Every image ID was checked, and images fall back to a
  monogram tile if one ever fails to load.
- Checkout is simulated. It collects no payment details and charges nothing.
- The full spec and the log of client-requested changes live in `.claude/skills/lexury-nail-salon-demo/SKILL.md`.
- `@react-three/postprocessing` was left out on purpose, to keep the demo smooth on laptops and phones.
